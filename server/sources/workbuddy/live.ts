// WorkBuddy 的「实时」部分：只读轮询 <config>/projects/*/*.jsonl 及其 subagents/，
// 按 Claude Code / Codex 同样的规则把真实活动、状态切换、子智能体与空闲起点写入办公室。
// 与它们一致：系统注入的消息不是真实指令；状态时刻取 transcript 的真实时间，空闲时间从
// 「上一次工作结束」算起，而不是从轮询发现时间算起。
import { open, readdir, stat } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import type { Office } from '../../model/office';
import { errMsg, log } from '../../log';
import { tr } from '../../../shared/i18n';
import { FileTail } from '../tail';
import {
  cleanQuery,
  contentText,
  createWorkBuddyState,
  isSystemNotice,
  parseWorkBuddyLine,
  pendingShellJobs,
  type WorkBuddyState,
} from './transcript';

interface AccountEntry {
  id: string;
  dir: string;
}

export interface WorkBuddyLiveOptions {
  office: Office;
  accounts: () => readonly AccountEntry[];
  pollMs?: number;
  /** 兼容旧配置：不再按时间窗口推定 working，只认 transcript 的真实执行状态。 */
  activeMs?: number;
  /** 会话/子智能体 transcript 增长或交付时通知（用于即时刷新用量统计）。 */
  onChange?: () => void;
}

interface TailState {
  /** 真实用户指令未回复完，或助手回合内有尚未结束的推理/工具调用（含等待团队成员）。 */
  working: boolean;
  /** 最近一条真实用户指令的时间戳；没有时为 0。 */
  promptAt: number;
  prompt: string;
  /** 最近一条真实活动的时间戳（不含系统注入）。 */
  lastAt: number;
}

interface SessionTracker {
  path: string;
  tail: FileTail;
  state: WorkBuddyState;
  seeded: boolean;
  lastActivityAt: number;
}

interface SubTracker {
  path: string;
  tail: FileTail;
  state: WorkBuddyState;
  seeded: boolean;
  sessionId?: string;
  role?: string;
  title?: string;
  startedAt: number;
  /** 首次扫描时因历史已完成而跳过的文件大小；只有文件再次增长才重新评估进场。 */
  skippedSize?: number;
}

const TAIL_BYTES = 256 * 1024;
const SEED_TAIL_BYTES = 32 * 1024 * 1024;
const SUB_TAIL_BYTES = 2 * 1024 * 1024;
/** 与 Codex 一致：working 长时间没有任何真实消息（回合因崩溃而死）才回 idle。 */
const WORKING_QUIET_MS = 30 * 60_000;
/** 子智能体最终回复完成后，停留片刻展示交付结果再离开（与 Office.completeSub 的宽限期一致）。 */
const SUB_IDLE_MS = 3_000;
/** 与 ClaudeWatcher（BOOT_RECENT_MS）一致：启动时只让最近 90 秒内写入过、或仍卡在工具调用中的子智能体进场。 */
const SUB_BOOT_MAX_AGE_MS = 90_000;
/** 与 Claude 的 PENDING_TOOL_TIMEOUT_MS 一致：超过该时长没有写入的工具视为已结束。 */
const SUB_PENDING_TOOL_MAX_MS = 600_000;

/** 兼容旧调用与测试：从文件尾部读取真实执行状态。 */
export async function tailState(path: string, size: number): Promise<TailState | undefined> {
  const bytes = Math.min(size, TAIL_BYTES);
  if (bytes <= 0) return undefined;
  const buf = Buffer.alloc(bytes);
  const fh = await open(path, 'r');
  try {
    await fh.read(buf, 0, bytes, size - bytes);
  } finally {
    await fh.close();
  }
  const state = createWorkBuddyState();
  let seen = false;
  for (const line of buf.toString('utf8').split('\n')) {
    const r = parseWorkBuddyLine(line, 'tail', state);
    if (r) seen = true;
  }
  if (!seen) return undefined;
  return {
    working: state.status === 'working' || state.status === 'waiting' || state.status === 'shell',
    promptAt: state.promptAt,
    prompt: state.prompt,
    lastAt: state.lastAt,
  };
}

/** 只补充子智能体文件特有的元数据；模型、统计、任务与状态统一由 parseWorkBuddyLine 维护。 */
function subStats(line: string, sub: SubTracker): void {
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return;
  }
  if (d.type === 'session-meta' && typeof d.sessionId === 'string' && d.sessionId.trim()) sub.sessionId = d.sessionId.trim();
  const pd = (d.providerData ?? {}) as Record<string, unknown>;
  if (typeof pd.agent === 'string' && pd.agent.trim() && !sub.role) sub.role = pd.agent.trim();
  if (!sub.title && d.type === 'message' && d.role === 'user') {
    const text = contentText(d.content).trim();
    if (text && !isSystemNotice(text)) sub.title = cleanQuery(text, 40);
  }
}

export class WorkBuddyLive {
  private readonly pollMs: number;
  private readonly sessions = new Map<string, SessionTracker>();
  private readonly subs = new Map<string, SubTracker>();
  private timer: ReturnType<typeof setInterval> | undefined;
  private busy = false;

  constructor(private readonly opts: WorkBuddyLiveOptions) {
    this.pollMs = opts.pollMs ?? 5000;
  }

  start(): void {
    this.timer = setInterval(() => {
      void this.tick();
    }, this.pollMs);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  async tick(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      const now = Date.now();
      for (const acc of this.opts.accounts()) {
        const projects = join(acc.dir, 'projects');
        let dirs: string[];
        try {
          dirs = (await readdir(projects, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
        } catch {
          continue;
        }
        const livePaths = new Set<string>();
        for (const dir of dirs) {
          let names: string[];
          try {
            names = await readdir(join(projects, dir));
          } catch {
            continue;
          }
          for (const name of names) {
            if (!name.endsWith('.jsonl')) continue;
            const sessionId = name.slice(0, -'.jsonl'.length);
            const agentId = `${acc.id}:${sessionId}`;
            if (!this.opts.office.has(agentId)) continue;
            const path = join(projects, dir, name);
            livePaths.add(path);
            try {
              const st = await stat(path);
              if (!st.isFile()) continue;
              await this.syncMain(agentId, path, st.size, now);
              await this.syncSubs(agentId, path, now);
            } catch (err) {
              log.warnOnce(`workbuddy-live:${errMsg(err)}`, tr('WorkBuddy 状态轮询失败（{0}）。', [errMsg(err)]));
            }
          }
        }
        for (const [id, t] of this.sessions) {
          if (id.startsWith(`${acc.id}:`) && !livePaths.has(t.path)) this.sessions.delete(id);
        }
      }
      for (const [id, t] of this.subs) {
        if (!this.opts.office.has(id.split(':sub:')[0])) this.subs.delete(id);
        else if (!t.path || t.state.status === 'idle' && now - t.state.lastWorkEndAt > SUB_IDLE_MS && this.opts.office.isSubDone(id)) this.subs.delete(id);
      }
    } finally {
      this.busy = false;
    }
  }

  /** 读取新增行、回填历史活动、按真实时间同步状态与空闲起点。 */
  private async syncMain(agentId: string, path: string, size: number, now: number): Promise<void> {
    let t = this.sessions.get(agentId);
    if (!t || t.path !== path) {
      t = { path, tail: new FileTail(path), state: createWorkBuddyState(), seeded: false, lastActivityAt: 0 };
      this.sessions.set(agentId, t);
    }
    if (!t.seeded || size < t.tail.size) {
      // 首次进场或 transcript 被截断/轮转：回填完整历史活动，不覆盖当前气泡也不发通知。
      // 这是 WorkBuddy 每次重启「活动消息全被清空」的根因（此前完全没有历史回填）。
      t.state = createWorkBuddyState();
      t.tail.seekTail(SEED_TAIL_BYTES);
      const history = await this.readLines(t);
      if (history.length) {
        // 先写当前气泡（不进 feed），再回填其余历史；反过来会被 addActivity 的历史去重挡掉。
        this.opts.office.addActivity(agentId, history[history.length - 1], true, { filler: true });
        this.opts.office.mergeHistory(agentId, history);
      }
      t.seeded = true;
    } else {
      const live = await this.readLines(t);
      if (live.length) {
        for (const a of live) this.opts.office.addActivity(agentId, a, true);
        this.opts.onChange?.();
      }
    }

    const state = t.state;
    if (state.status === 'working' && state.lastAt && now - state.lastAt > WORKING_QUIET_MS) {
      state.status = 'idle';
      state.lastWorkEndAt = state.lastAt;
      state.statusAt = state.lastAt;
      state.pendingTools.clear();
    }
    // 与 Codex applySummary / Claude applyMainSummary 一致：把真实模型、任务、统计与
    // 首尾活动时刻写进办公室详情（详情里的「模型」因此不再是「—」）。
    this.opts.office.applyTranscript(agentId, {
      tasks: state.tasks,
      stats: state.stats,
      model: state.model,
      firstAt: state.firstAt,
      lastAt: state.lastAt,
    });
    const shells = pendingShellJobs(state, now);
    const status = shells.length ? 'shell' : state.status;
    const shellsForOffice = shells.map((j) => ({
      id: j.label,
      label: j.label,
      command: j.command,
      startedAt: j.at,
      background: false,
      kind: 'shell' as const,
    }));
    this.opts.office.setShells(agentId, shellsForOffice);
    this.opts.office.setStatus(agentId, status, status === 'waiting' ? state.waitingFor : undefined, state.statusAt || state.lastAt || undefined);
    if (status === 'shell') this.opts.office.fillShellActivity(agentId);
    if (status === 'working') this.opts.office.fillWorkingActivity(agentId);
  }

  /** 逐行推进状态机，返回本次读取到的全部新活动。 */
  private async readLines(t: SessionTracker): Promise<import('../../../shared/types').Activity[]> {
    const out: import('../../../shared/types').Activity[] = [];
    for (let i = 0; i < 64; i++) {
      const r = t.tail.read();
      for (const line of r.lines) {
        const parsed = parseWorkBuddyLine(line, t.path, t.state);
        if (parsed?.activities.length) out.push(...parsed.activities);
      }
      if (!r.more) break;
    }
    t.lastActivityAt = t.state.lastAt;
    return out;
  }

  /** 与 Claude/Codex 一样，把子智能体 jsonl 变成办公室里的新同事，交付后离开。 */
  private async syncSubs(parentId: string, parentPath: string, now: number): Promise<void> {
    const subDir = join(dirname(parentPath), basename(parentPath, '.jsonl'), 'subagents');
    let names: string[];
    try {
      names = (await readdir(subDir)).filter((n) => n.startsWith('agent-') && n.endsWith('.jsonl'));
    } catch {
      return;
    }
    const accId = parentId.split(':')[0];
    for (const name of names) {
      const path = join(subDir, name);
      const id = `${accId}:sub:${basename(name, '.jsonl')}`;
      let t = this.subs.get(id);
      if (!t || t.path !== path) {
        t = { path, tail: new FileTail(path), state: createWorkBuddyState(), seeded: false, startedAt: now };
        this.subs.set(id, t);
      }
      const firstSeen = !t.seeded;
      const regrown = t.skippedSize !== undefined;
      if (t.skippedSize !== undefined && t.tail.size === t.skippedSize) continue;
      const { activities, initial } = await this.readSubLines(id, t);
      if (!t.startedAt || t.startedAt > now) t.startedAt = t.state.firstAt ?? t.state.lastAt ?? now;
      if (t.state.status === 'working' && t.state.lastAt && now - t.state.lastAt > WORKING_QUIET_MS) {
        t.state.status = 'idle';
        t.state.lastWorkEndAt = t.state.lastAt;
        t.state.statusAt = t.state.lastAt;
        t.state.pendingTools.clear();
      }
      const finished = t.state.status === 'idle' && t.state.lastWorkEndAt > 0 && now - t.state.lastWorkEndAt > SUB_IDLE_MS;
      const quietMs = now - t.tail.mtimeMs;
      const stillRunning = quietMs < SUB_PENDING_TOOL_MAX_MS && (t.state.pendingTools.size > 0 || t.state.status !== 'idle');
      // 与 Claude Code 一致：首次扫描（启动或会话恢复）时，安静超过 90 秒且未卡在工具调用中、
      // 或已经完成交付的子智能体只留在统计里，不摆成 done 小人。
      const historical = firstSeen && quietMs > SUB_BOOT_MAX_AGE_MS && !stillRunning;
      if (!this.opts.office.has(id)) {
        // 曾被跳过但文件重新增长（regrown）时按 Claude Code 的规则重新进场。
        if ((historical && !regrown) || finished) {
          t.skippedSize = t.tail.size;
          continue;
        }
        const added = this.opts.office.addSub({
          id,
          parentId,
          sessionId: t.sessionId ?? id,
          role: t.role ?? tr('子智能体'),
          title: t.title,
          background: false,
          startedAt: t.state.firstAt ?? t.startedAt,
        });
        if (!added) continue;
        t.skippedSize = undefined;
        if (activities.length) this.opts.office.addActivity(id, activities[activities.length - 1], true, { filler: true });
        this.opts.office.mergeHistory(id, activities);
      } else if (initial) {
        this.opts.office.mergeHistory(id, activities);
      } else {
        for (const a of activities) this.opts.office.addActivity(id, a, true);
      }
      if (activities.length) this.opts.onChange?.();
      this.opts.office.applyTranscript(id, {
        tasks: t.state.tasks,
        stats: t.state.stats,
        // 子智能体刚进场、自己的 jsonl 还没写出模型时，先继承父会话模型，避免详情短暂显示「—」。
        model: t.state.model || this.opts.office.get(parentId)?.model,
        firstAt: t.state.firstAt,
        lastAt: t.state.lastAt,
      });
      if (finished) {
        this.opts.office.completeSub(id);
        // 子智能体交付：把它的 token 与工作时长累加进父会话用量。
        this.opts.onChange?.();
      } else {
        // 与 Claude/Codex 一致：交付后又被写入的子智能体要先撤销删除倒计时，再同步状态。
        if (this.opts.office.isSubDone(id)) this.opts.office.reactivateSub(id);
        this.opts.office.setStatus(id, t.state.status, t.state.waitingFor, t.state.statusAt || t.state.lastAt || undefined);
        if (t.state.status === 'working') this.opts.office.fillWorkingActivity(id);
      }
    }
  }

  private async readSubLines(id: string, t: SubTracker): Promise<{ activities: import('../../../shared/types').Activity[]; initial: boolean }> {
    const initial = !t.seeded;
    if (initial) t.tail.seekTail(SUB_TAIL_BYTES);
    const activities: import('../../../shared/types').Activity[] = [];
    for (let i = 0; i < 16; i++) {
      const r = t.tail.read();
      for (const line of r.lines) {
        subStats(line, t);
        const parsed = parseWorkBuddyLine(line, id, t.state);
        if (parsed?.activities.length) activities.push(...parsed.activities);
      }
      if (!r.more) break;
    }
    t.seeded = true;
    return { activities, initial };
  }
}

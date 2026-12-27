// Claude Code 的历史会话来源（与 CodexSource 同口径）：
// 最近 30 天写过 <configDir>/projects/<encoded-cwd>/<sessionId>.jsonl 的会话都会作为主会话进场，
// 按真实 cwd 归房间、按自定义名/自动标题命名；打开中的会话由 ClaudeWatcher（注册表）负责实时状态，
// 这里只接管不在注册表中的历史会话。文件删除即离场，改名或项目移动实时同步。
// 只读：不创建、不修改任何 Claude 文件。
import { existsSync, statSync, watch, type FSWatcher } from 'node:fs';
import { join } from 'node:path';
import type { Activity, SourceInfo } from '../../../shared/types';
import { addBackfilledHistory, desktopActivitiesSync } from '../desktop-activities';
import type { AccountsService } from '../../accounts/service';
import { errMsg, log } from '../../log';
import type { Office } from '../../model/office';
import { tr } from '../../../shared/i18n';
import type { AgentSource } from '../source';
import {
  CLAUDE_HISTORY_MS,
  PROJECTS_DIR,
  SESSIONS_DIR,
  claudeDisplayName,
  claudeSessionFiles,
  invalidateClaudeMetaCache,
  liveClaudeSessionIds,
  readClaudeCustomTitle,
  readClaudeSessionMetaCached,
  type ClaudeSessionMeta,
} from './files';

const MAIN_ROLE = tr('主智能体（Claude）');
const CLOSE_AFTER_MISSING_MS = 1_500;
const CHANGE_NOTIFY_MS = 200;

export interface ClaudeHistoryOptions {
  accounts: AccountsService;
  office: Office;
  dirs: string[];
  now?: () => number;
  pollMs?: number;
  watch?: boolean;
  /** 会话文件/元数据变化时通知（触发用量统计刷新）。 */
  onChange?: () => void;
}

interface AccountState {
  id: string;
  dir: string;
  trackers: Map<string, Tracker>;
  ranks: Map<string, number>;
}

interface Tracker {
  key: string;
  acc: AccountState;
  sessionId: string;
  path: string;
  meta: ClaudeSessionMeta;
  customTitle?: string;
  inOffice: boolean;
  missingSince?: number;
}

export class ClaudeHistorySource implements AgentSource {
  readonly provider = 'claude' as const;
  private accs: AccountState[] = [];
  private dirWatchers = new Map<string, FSWatcher>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private kick: ReturnType<typeof setTimeout> | null = null;
  private changeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastPollAt = 0;
  private recentCache = new Map<string, { mtime: number; items: Activity[] }>();
  private readonly now: () => number;
  private readonly useWatch: boolean;
  private stopped = false;

  constructor(private readonly opts: ClaudeHistoryOptions) {
    this.now = opts.now ?? Date.now;
    this.useWatch = opts.watch ?? true;
    this.accs = opts.accounts.entries().map((e) => ({ id: e.id, dir: e.dir, trackers: new Map(), ranks: new Map() }));
  }

  start(): void {
    this.boot();
    for (const acc of this.accs) this.watchAccountDirs(acc);
    this.timer = setInterval(() => this.safePoll(), this.opts.pollMs ?? 1_000);
    this.timer.unref?.();
  }

  /** 立即重新读取会话集合（/api/refresh 或监听事件）。 */
  pollNow(): void {
    this.safePoll();
  }

  boot(): void {
    this.opts.office.beginBoot();
    try {
      this.poll(true);
    } finally {
      this.opts.office.endBoot();
    }
  }

  stop(): void {
    this.stopped = true;
    if (this.timer) clearInterval(this.timer);
    if (this.kick) clearTimeout(this.kick);
    if (this.changeTimer) clearTimeout(this.changeTimer);
    this.timer = null;
    this.kick = null;
    this.changeTimer = null;
    for (const w of this.dirWatchers.values()) w.close();
    this.dirWatchers.clear();
  }

  sources(): SourceInfo[] {
    return this.accs.map((acc) => {
      let sessions = 0;
      for (const t of acc.trackers.values()) if (t.inOffice) sessions++;
      return { label: acc.id, provider: 'claude', path: acc.dir, sessions, ok: true };
    });
  }

  transcriptPathOf(agentId: string): string | undefined {
    for (const acc of this.accs) {
      const t = acc.trackers.get(agentId);
      if (t?.inOffice) return t.path;
    }
    return undefined;
  }

  /** Claude 房间的固定顺序（按真实 cwd，独立于 WorkBuddy/Codex 的项目序号）。 */
  roomRanks(): Map<string, number> {
    const out = new Map<string, number>();
    for (const acc of this.accs) for (const [cwd, rank] of acc.ranks) out.set(cwd, rank);
    return out;
  }

  private safePoll(): void {
    try {
      this.poll(false);
    } catch (err) {
      log.warnOnce(`claude-history:${errMsg(err)}`, tr('Claude 历史会话读取失败：{0}', [errMsg(err)]));
    }
  }

  private schedule(): void {
    if (this.kick || this.stopped) return;
    const wait = Math.max(60, 150 - (this.now() - this.lastPollAt));
    this.kick = setTimeout(() => {
      this.kick = null;
      this.safePoll();
    }, wait);
    this.kick.unref?.();
  }

  private notifyChange(): void {
    if (!this.opts.onChange || this.stopped || this.changeTimer) return;
    this.changeTimer = setTimeout(() => {
      this.changeTimer = null;
      this.opts.onChange?.();
    }, CHANGE_NOTIFY_MS);
    this.changeTimer.unref?.();
  }

  poll(boot = false): void {
    const now = (this.lastPollAt = this.now());
    const seen = new Set<string>();
    let changed = false;

    for (const acc of this.accs) {
      const live = liveClaudeSessionIds(acc.dir);
      const files = claudeSessionFiles(acc.dir, CLAUDE_HISTORY_MS, now);
      const cwds = new Set<string>();
      for (const file of files) {
        const key = `${acc.id}:${file.sessionId}`;
        // 打开中的会话由 ClaudeWatcher 负责（状态、子智能体、shell）；这里只接管历史会话。
        if (live.has(file.sessionId)) continue;
        const meta = readClaudeSessionMetaCached(file.path);
        if (!meta) continue;
        if (meta.cwd) cwds.add(meta.cwd);
        if (!meta.cwd) continue; // 与 Codex 一致：没有项目就没有房间
        const customTitle = readClaudeCustomTitle(file.path);
        const name = claudeDisplayName(meta, customTitle);
        let t = acc.trackers.get(key);
        if (!t) {
          t = { key, acc, sessionId: file.sessionId, path: file.path, meta, customTitle, inOffice: false };
          acc.trackers.set(key, t);
        }
        try {
          this.sync(t, file.path, meta, customTitle, name, now);
        } catch (err) {
          log.warnOnce(`claude-session:${key}:${errMsg(err)}`, tr('Claude 会话 {0}：{1}', [key, errMsg(err)]));
        }
        seen.add(key);
      }
      const ranks = new Map<string, number>();
      [...cwds].sort((a, b) => a.localeCompare(b)).forEach((cwd, i) => ranks.set(cwd, 10_000 + i));
      if (JSON.stringify([...ranks]) !== JSON.stringify([...acc.ranks])) {
        acc.ranks = ranks;
        changed = true;
      }
    }

    for (const acc of this.accs) {
      for (const [key, t] of [...acc.trackers]) {
        if (seen.has(key)) {
          delete t.missingSince;
          continue;
        }
        t.missingSince ??= now;
        const deleted = !existsSync(t.path);
        if (!boot && !deleted && now - t.missingSince < CLOSE_AFTER_MISSING_MS) continue;
        if (t.inOffice) {
          this.opts.office.closeMain(key, deleted ? 0 : undefined);
          t.inOffice = false;
          changed = true;
        }
        acc.trackers.delete(key);
      }
    }
    if (changed) this.notifyChange();
  }

  private sync(
    t: Tracker,
    path: string,
    meta: ClaudeSessionMeta,
    customTitle: string | undefined,
    name: string | undefined,
    now: number,
  ): void {
    const office = this.opts.office;
    const prevPath = t.path;
    const prevMeta = t.meta;
    const prevTitle = t.customTitle;
    t.path = path;
    t.meta = meta;
    t.customTitle = customTitle;
    if (!t.inOffice) {
      office.addMain({
        id: t.key,
        provider: 'claude',
        account: t.acc.id,
        sessionId: t.sessionId,
        cwd: meta.cwd!,
        role: MAIN_ROLE,
        displayName: name,
        startedAt: meta.startedAt ?? now,
        status: 'idle',
        at: meta.lastAt ?? meta.startedAt,
      });
      t.inOffice = office.has(t.key);
      if (!t.inOffice) return;
      // 与 WorkBuddy / Codex / 四家桌面来源一致：小人详情带真实对话历史（不是空列表）。
      addBackfilledHistory(office, t.key, this.recentOf(path, t.sessionId, now));
    }
    // 改名、项目移动、模型/统计变化实时同步（与 CodexSource.syncThread 一致）。
    if (name && (prevTitle !== customTitle || prevMeta.title !== meta.title || prevMeta.customTitle !== meta.customTitle || !t.inOffice)) {
      office.updateDisplayName(t.key, name);
    }
    if (prevPath !== path || prevMeta.cwd !== meta.cwd) office.moveMain(t.key, meta.cwd!);
    if (prevPath !== path || prevMeta !== meta) {
      office.applyTranscript(t.key, {
        tasks: [],
        stats: { toolCalls: meta.toolCalls, tokensIn: meta.tokensIn, tokensOut: meta.tokensOut, subagents: meta.subagents },
        ...(meta.model ? { model: meta.model } : {}),
        ...(meta.lastAt !== undefined ? { lastAt: meta.lastAt } : {}),
      });
    }
  }

  /** 按 mtime 缓存会话尾部最近消息，避免每秒轮询重复读盘。 */
  private recentOf(path: string, sessionId: string, now: number): Activity[] {
    let mtime: number;
    try {
      mtime = statSync(path).mtimeMs;
    } catch {
      return [];
    }
    const cached = this.recentCache.get(path);
    if (cached && cached.mtime === mtime) return cached.items;
    const items = desktopActivitiesSync('claude', sessionId, path, now);
    this.recentCache.set(path, { mtime, items });
    if (this.recentCache.size > 200) this.recentCache.delete(this.recentCache.keys().next().value!);
    return items;
  }

  // ---------------------------------------------------------------- fs.watch（加速器）

  private watchAccountDirs(acc: AccountState): void {
    const projects = join(acc.dir, PROJECTS_DIR);
    this.watchPath(projects, () => this.schedule(), true);
    this.watchPath(join(acc.dir, SESSIONS_DIR), () => this.schedule());
  }

  private watchPath(dir: string, onChange: () => void, recursive = false): void {
    if (!this.useWatch || this.dirWatchers.has(dir)) return;
    try {
      const w = watch(dir, { persistent: false, recursive }, () => onChange());
      w.on('error', () => {
        w.close();
        this.dirWatchers.delete(dir);
      });
      this.dirWatchers.set(dir, w);
    } catch {
      if (recursive) this.watchPath(dir, onChange, false);
      // 无支持：由轮询覆盖
    }
  }
}

export { invalidateClaudeMetaCache };

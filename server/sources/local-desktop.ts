// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
import { addBackfilledHistory, desktopActivities, fnv } from './desktop-activities';
import { recentTraeTurns } from './trae-turns';
import { recentTraeWorkdirs } from './trae-workdirs';
import { doubaoSessions, doubaoLastWrite, type DoubaoMessage } from './doubao-sessions';
import { deepseekSessions } from './deepseek-sessions';
import { createDesktopTerminalParser, deepseekTerminalEntries, traeTerminalEntries } from './desktop-terminal';
import type { TerminalEntry } from '../../shared/types';
import type { TerminalParser } from './terminal';
import { workbuddySessionStates, workbuddyIgnoredSessions } from './workbuddy-sessions';
import { truncate } from '../../shared/activity';
import { constants, existsSync } from 'node:fs';
import { open, readdir, readlink, stat } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { AccountsService } from '../accounts/service';
import { IDLE_LEAVE_MS, OFFLINE_GRACE_MS, type Office } from '../model/office';
import type { Activity } from '../../shared/types';
import type { AgentSource } from './source';

const SESSION_FILE = /^([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})\.jsonl$/i;
/** 与 Codex / Claude / WorkBuddy 一致：最近 30 天有写入的会话都会进场（可用各家 *_DAYS 调整）。 */
const HISTORY_ENV: Record<string, string> = {
  workbuddy: 'OFFICECREW_WORKBUDDY_DAYS',
  trae: 'OFFICECREW_TRAE_DAYS',
  doubao: 'OFFICECREW_DOUBAO_DAYS',
  deepseek: 'OFFICECREW_DEEPSEEK_DAYS',
};
/** 四家工具各自的 30 天历史窗口；已进场的小人静止为 idle，新增/删除/改名/移动即时同步。 */
export function desktopHistoryMs(provider: string): number {
  return Math.max(1, Number(process.env[HISTORY_ENV[provider]]) || 30) * 24 * 3600_000;
}
/** 最近 2 分钟有写入才算「工作中」，否则「休息中」。 */
const DESKTOP_ACTIVE_MS = 2 * 60_000;
const DOUBAO_SESSION = 'doubao-work';

/** 一条来源事件：哪个员工（会话）、在哪个目录、最近一次活动、状态，以及要补进历史的对话。 */
interface LocalEvent {
  cwd: string;
  updatedAt: number;
  status: 'working' | 'idle';
  /** 办公室里显示的职责；豆包用会话标题。 */
  role?: string;
  /** 这次轮询要补进历史的条目（重复的由 Office 按 id 去重）。 */
  recent?: Activity[];
}

/** 进程存活（EPERM 也算：存在，只是不属于我们）。 */
function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** 会话里的消息 -> 办公室历史。没有逐条时间戳：按会话文件的写入时间往前一秒一条排。 */
function doubaoActivities(sessionId: string, messages: readonly DoubaoMessage[], updatedAt: number): Activity[] {
  return messages.map((m, i) => ({
    id: `${sessionId}#doubao:${fnv(m.role + m.text)}`,
    kind: m.role === 'user' ? 'prompt' : 'respond',
    icon: m.role === 'user' ? '📨' : '💬',
    text: truncate(m.text, 46),
    detail: truncate(m.text, 300),
    at: updatedAt - (messages.length - 1 - i) * 1000,
  }));
}

/** WorkBuddy 并不总是稳定地注册桌面会话。这里展示最近的 transcript 活动，不猜测工具状态。 */
export const LOCAL_ACCOUNTS = {
  workbuddy: { id: '.workbuddy', name: 'WorkBuddy', short: 'W', color: '#5cc97b' },
  trae: { id: '.trae-cn', name: 'TRAE CN', short: 'T', color: '#a77bf3' },
  doubao: { id: 'doubao', name: '豆包工作', short: 'D', color: '#f06fa0' },
  deepseek: { id: '.dsh', name: 'DeepSeek', short: 'S', color: '#4d8cff' },
};

export type DesktopAccountMeta = (typeof LOCAL_ACCOUNTS)[keyof typeof LOCAL_ACCOUNTS];

export class LocalDesktopSource implements AgentSource {
  private account: string;
  private visible = new Set<string>();
  /** 会话 id -> 对话文件（WorkBuddy / TRAE / 豆包的 JSONL）。 */
  private transcripts = new Map<string, string>();
  private nextTranscripts = new Map<string, string>();
  /** 会话 id -> 对话文件最后写入时间，用于按最近活动挑选工位。 */
  private sessionTimes = new Map<string, number>();
  /** 会话 id -> 真实会话标题（WorkBuddy 从 workbuddy.db 读），用于小人显示名。 */
  private sessionTitles = new Map<string, string>();
  /** 会话 id -> 会话文件（用于检测文件/目录消失 = 已确认删除）。 */
  private sessionPaths = new Map<string, string>();
  /** 会话 id -> 真实最近活动时间（用于 lastWorkEndAt 空闲口径）。 */
  private sessionUpdatedAt = new Map<string, number>();
  /** 会话 id -> 房间真实 cwd（用于固定房间顺序）。 */
  private currentCwds = new Map<string, string>();
  /** 会话文件 -> 最近活动的缓存（按 mtime 失效，避免每 5 秒重复解压/读尾）。 */
  private recentCache = new Map<string, { mtime: number; items: Activity[] }>();
  private timer?: ReturnType<typeof setTimeout>;
  private running?: Promise<void>;
  private stopped = false;
  private ok = true;

  constructor(
    readonly provider: keyof typeof LOCAL_ACCOUNTS,
    private root: string,
    private accounts: AccountsService,
    private office: Office,
    private workspaceStorage?: string,
    private traeEvents?: string,
    private extra?: { skipRegister?: boolean; account?: DesktopAccountMeta; onChange?: () => void },
  ) {
    this.account = extra?.account?.id ?? LOCAL_ACCOUNTS[provider].id;
  }

  private accountMeta(): DesktopAccountMeta {
    return this.extra?.account ?? LOCAL_ACCOUNTS[this.provider];
  }

  async start(): Promise<void> {
    this.stopped = false;
    if (!this.extra?.skipRegister) {
      const [entry] = this.accounts.setProviderAccounts(this.provider, [{
        dir: this.root,
        detected: { ...this.accountMeta(), configDir: this.root },
      }]);
      this.account = entry.id;
    } else if (this.extra.account) {
      this.account = this.extra.account.id;
    }
    this.office.beginBoot();
    try { await this.poll(); } finally { this.office.endBoot(); }
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
  }

  sources() {
    return [{ provider: this.provider, path: this.root, label: this.account, sessions: this.visible.size, ok: this.ok }];
  }

  /**
   * 该来源占用房间的固定顺序（与 Codex 0+ / Claude 10000+ / Cursor 20000+ 分层，互不冲突）。
   * WorkBuddy 的房间顺序由 workBuddyRoomOrder(db) 的 sort_order 权威决定，这里不覆盖它。
   */
  roomRanks(): Map<string, number> {
    const base: number | undefined = ({ trae: 30_000, doubao: 40_000, deepseek: 50_000 } as Record<string, number>)[this.provider];
    if (base === undefined) return new Map();
    const cwds = [...new Set(this.currentCwds.values())].sort((a, b) => a.localeCompare(b));
    return new Map(cwds.map((cwd, i) => [cwd, base + i]));
  }

  transcriptPathOf(agentId: string): string | undefined {
    const sessionId = this.sessionOf(agentId);
    return sessionId ? this.transcripts.get(sessionId) : undefined;
  }

  terminalParser(agentId: string): TerminalParser | undefined {
    if (this.provider === 'deepseek' || !this.sessionOf(agentId)) return undefined;
    return createDesktopTerminalParser(this.provider);
  }

  terminalEntries(agentId: string): TerminalEntry[] | undefined {
    const sessionId = this.sessionOf(agentId);
    if (!sessionId) return undefined;
    if (this.provider === 'deepseek') return deepseekTerminalEntries(this.root, sessionId);
    if (this.provider === 'trae') {
      const agentDir = this.workspaceStorage
        ? join(this.workspaceStorage, '..', '..', 'ModularData', 'ai-agent')
        : undefined;
      return traeTerminalEntries(this.root, sessionId, agentDir);
    }
    // 没有 JSONL 时仍打开空终端，避免整页报错。
    return [];
  }

  /** 与豆包/WorkBuddy/Codex/Claude 一致：小人详情历史来自会话文件里的真实消息。 */
  private async recentOf(kind: 'trae' | 'deepseek', sessionId: string, path: string, updatedAt: number): Promise<Activity[]> {
    const info = await stat(path).catch(() => undefined);
    if (!info?.isFile()) return [];
    const cached = this.recentCache.get(path);
    if (cached && cached.mtime === info.mtimeMs) return cached.items;
    const items = await desktopActivities(kind, sessionId, path, updatedAt);
    this.recentCache.set(path, { mtime: info.mtimeMs, items });
    if (this.recentCache.size > 200) this.recentCache.delete(this.recentCache.keys().next().value!);
    return items;
  }

  private sessionOf(agentId: string): string | undefined {
    const prefix = this.account + ':';
    if (!agentId.startsWith(prefix)) return undefined;
    return agentId.slice(prefix.length);
  }

  /** 立即重新同步一次（新增/删除会话时可由 API 触发，不必等下一个 5 秒周期）。 */
  async pollNow(): Promise<void> {
    if (this.stopped) return;
    if (this.running) await this.running;
    if (this.stopped) return;
    clearTimeout(this.timer);
    await this.poll();
  }

  private poll(): Promise<void> {
    if (this.running) return this.running;
    this.running = this.pollOnce().finally(() => { this.running = undefined; });
    return this.running;
  }

  private async pollOnce(): Promise<void> {
    try {
      const cutoff = Date.now() - desktopHistoryMs(this.provider);
      this.nextTranscripts = new Map();
      const next = this.provider === 'doubao' || this.provider === 'deepseek' ? new Map<string, string>()
        : this.provider === 'trae' ? await this.traeSessions(cutoff).catch(() => new Map<string, string>()) : await this.recentSessions();
      // WorkBuddy 会保留下已删除对话的 transcript：以 workbuddy.db 的 sessions 表为事实来源，
      // 新增与删除都按同一个周期（5 秒）同步到办公室。
      // 已确认删除的会话立即离场（graceMs=0），不保留 20 秒离线幽灵；
      // 其他来源的短暂消失仍走离线宽限，避免抖动。
      const confirmedDeleted = new Set<string>();
      let sidebarRooms = new Map<string, string>();
      if (this.provider === 'workbuddy') {
        const states = await workbuddySessionStates(join(this.root, 'workbuddy.db'));
        if (states.ok) {
          // 以 WorkBuddy 侧边栏可见会话为准：同一自动化的历史运行不会重复占工位，
          // 房间归属按 space_id 对应的真实空间目录，而不是 transcript 里写下的 cwd。
          sidebarRooms = states.rooms;
          this.sessionTitles = states.titles;
          // states.deleted 既含 deleted_at>0，也含 status='archived'/'deleted' 等归档态：立即离场。
          for (const sessionId of states.deleted) confirmedDeleted.add(sessionId);
          for (const sessionId of this.visible) if (!states.known.has(sessionId) || !states.sidebar.has(sessionId)) confirmedDeleted.add(sessionId);
          for (const sessionId of next.keys()) if (!states.active.has(sessionId) || !states.sidebar.has(sessionId)) next.delete(sessionId);
        } else {
          this.sessionTitles = new Map();
        }
        // 用户在办公室侧显式隐藏的会话，以及 transcript 已被删掉的会话，都不再进场。
        for (const sessionId of workbuddyIgnoredSessions()) {
          confirmedDeleted.add(sessionId);
          next.delete(sessionId);
        }
        for (const [sessionId, file] of next) if (!existsSync(file)) {
          confirmedDeleted.add(sessionId);
          next.delete(sessionId);
        }
      }
      // TRAE 把 agent 数据放在 workspaceStorage 旁边：`ModularData/ai-agent`。
      const traeAgent = this.provider === 'trae' && this.workspaceStorage
        ? join(this.workspaceStorage, '..', '..', 'ModularData', 'ai-agent')
        : undefined;
      const turns = traeAgent ? await recentTraeTurns(join(traeAgent, 'snapshot'), cutoff) : undefined;
      // 只出现在 snapshot 中的会话不说明它在哪个目录工作：它运行命令的目录就是房间。没有
      // 这一点就没有真正的房间，它会被排除（绝不用工具名造一个房间）。
      const unknown = [...(turns?.keys() ?? [])].filter((sessionId) => !next.has(sessionId));
      if (traeAgent && unknown.length) {
        const workdirs = await recentTraeWorkdirs(join(traeAgent, 'command-execution'), unknown, cutoff, traeAgent)
          .catch(() => new Map<string, string>());
        for (const [sessionId, cwd] of workdirs) next.set(sessionId, cwd);
      }
      const events = this.provider === 'doubao' ? await this.doubaoEvents(cutoff)
        : this.provider === 'deepseek' ? await this.deepseekEvents(cutoff)
        : this.provider === 'trae' ? await this.readTraeEvents(cutoff)
        : new Map<string, LocalEvent>();
      if (this.provider === 'trae' || this.provider === 'deepseek') {
        for (const [sessionId, path] of this.nextTranscripts) {
          const event = events.get(sessionId);
          if (event) event.recent = await this.recentOf(this.provider, sessionId, path, event.updatedAt);
        }
      }
      for (const [sessionId, event] of events) next.set(sessionId, event.cwd);
      if (this.stopped) return;
      const nextCwds = new Map<string, string>();
      const nextUpdatedAt = new Map<string, number>();
      for (const [sessionId, rawCwd] of next) {
        const id = this.account + ':' + sessionId;
        const cwd = sidebarRooms.get(sessionId) ?? rawCwd;
        const event = events.get(sessionId);
        const turn = turns?.get(sessionId);
        const updatedAt = Math.max(turn?.updatedAt ?? 0, event?.updatedAt ?? 0);
        const status = turn && (!event || turn.updatedAt > event.updatedAt) ? turn.status : event?.status ?? 'idle';
        const title = this.provider === 'workbuddy' ? this.sessionTitles.get(sessionId) : event?.role;
        nextCwds.set(sessionId, cwd);
        if (updatedAt) nextUpdatedAt.set(sessionId, updatedAt);
        if (this.visible.has(sessionId)) {
          // 与 Codex / Claude 一致：标题改名、项目目录迁移都即时同步到已进场的小人。
          this.office.updateDisplayName(id, title);
          this.office.moveMain(id, cwd);
          // WorkBuddy 的实时状态由 sources/workbuddy/live.ts 独占维护，避免每 5 秒被覆写为 idle。
          // 其余来源传真实事件时间，让空闲从「上次工作结束」算起（Office.setStatus 的 lastWorkEndAt）。
          if (this.provider !== 'workbuddy') this.office.setStatus(id, status, undefined, updatedAt || undefined);
        } else {
          // 名字用真实会话标题；为空时由 Office 回退到原来的随机名。
          this.office.addMain({ id, sessionId, cwd, provider: this.provider, account: this.account,
            role: event?.role || this.accountMeta().name, displayName: title,
            startedAt: turn?.updatedAt ?? updatedAt ?? Date.now(), status, at: updatedAt || undefined });
        }
        // 与 Codex / Claude / WorkBuddy 一致：working 时没有新消息也有「正在处理任务」气泡。
        if (status === 'working') this.office.fillWorkingActivity(id);
        // 对话来自会话文件：与 WorkBuddy / Codex 一致，最新一条作当前气泡、其余进历史（不进 feed）。
        addBackfilledHistory(this.office, id, event?.recent ?? []);
      }
      for (const sessionId of this.visible) {
        if (!next.has(sessionId)) {
          // 会话文件/目录消失 = 用户已删除，立即离场（graceMs=0），不留 20 秒幽灵。
          const prevPath = this.sessionPaths.get(sessionId);
          if (prevPath && !existsSync(prevPath)) confirmedDeleted.add(sessionId);
          this.office.closeMain(this.account + ':' + sessionId,
            confirmedDeleted.has(sessionId) ? 0 : OFFLINE_GRACE_MS);
        }
      }
      this.visible = new Set(next.keys());
      this.currentCwds = nextCwds;
      this.sessionUpdatedAt = nextUpdatedAt;
      this.sessionPaths = new Map(this.nextTranscripts);
      this.transcripts = this.nextTranscripts;
      this.ok = true;
      this.extra?.onChange?.();
    } catch {
      this.ok = false;
    } finally {
      if (!this.stopped) this.timer = setTimeout(() => void this.poll(), 5000);
    }
  }

  /**
   * 豆包工作把每次对话框写成一份明文会话目录（见 doubao-sessions.ts）：一个会话一个员工，名字用会话标题，
   * 最近几条消息进历史。与 Codex / Claude / WorkBuddy 一致：30 天内有写入的会话都在场；最近 2 分钟有写入是
   * "工作中"，否则"休息中"。目录被删即确认删除、立即离场。没有会话目录时退回 App 级：
   * Chromium 的 SingletonLock 带主进程 pid，app 开着就有一个员工，聊天库最近有写入算"工作中"。
   */
  private async doubaoEvents(cutoff: number) {
    const result = new Map<string, LocalEvent>();
    const now = Date.now();
    const sessions = await doubaoSessions(this.root, cutoff).catch(() => undefined);
    if (sessions?.size) {
      for (const session of sessions.values()) {
        result.set(session.id, {
          // 豆包的项目在本地没有文件夹：用 App 目录下的虚拟路径当房间，房间名就是项目名。
          cwd: session.project ? join(this.root, 'projects', session.project) : this.root,
          updatedAt: session.updatedAt,
          status: now - session.updatedAt < DESKTOP_ACTIVE_MS ? 'working' : 'idle',
          role: session.title,
          recent: doubaoActivities(session.id, session.messages, session.updatedAt),
        });
        this.nextTranscripts.set(session.id, session.path);
      }
      return result;
    }
    const lock = await readlink(join(this.root, 'SingletonLock')).catch(() => undefined);
    const pid = Number(/(\d+)$/.exec(lock ?? '')?.[1]);
    if (!pid || !alive(pid)) return result;
    const updatedAt = await doubaoLastWrite(this.root).catch(() => 0);
    result.set(DOUBAO_SESSION, {
      cwd: this.root,
      // 没有写入过时 updatedAt 是 0（会变成员工的 startedAt），那就用现在。
      updatedAt: updatedAt || now,
      status: now - updatedAt < DESKTOP_ACTIVE_MS ? 'working' : 'idle',
    });
    return result;
  }

  /**
   * DeepSeek Harness 的每个会话目录是一个员工（见 deepseek-sessions.ts）：房间用项目路径，
   * 名字用会话标题。30 天内有写入就在场；最近 2 分钟有写入是「工作中」。
   * 对话体解压与 token 统计由 desktop-usage.ts 统一完成。
   */
  private async deepseekEvents(cutoff: number) {
    const result = new Map<string, LocalEvent>();
    const now = Date.now();
    const sessions = await deepseekSessions(this.root, cutoff).catch(() => undefined);
    if (!sessions?.size) return result;
    for (const session of sessions.values()) {
      result.set(session.id, {
        cwd: session.cwd,
        updatedAt: session.updatedAt,
        status: now - session.updatedAt < DESKTOP_ACTIVE_MS ? 'working' : 'idle',
        role: session.title,
      });
      if (session.path) this.nextTranscripts.set(session.id, session.path);
    }
    return result;
  }

  private async readTraeEvents(cutoff: number) {
    const result = new Map<string, LocalEvent>();
    if (!this.traeEvents) return result;
    const root = this.traeEvents;
    const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
    for (const file of entries) {
      if (!file.isFile() || !/^[a-f0-9]{64}\.json$/.test(file.name)) continue;
      const handle = await open(join(root, file.name), constants.O_RDONLY | constants.O_NOFOLLOW).catch(() => undefined);
      if (!handle) continue;
      try {
        const stat = await handle.stat();
        if (!stat.isFile() || stat.size > 8192 || stat.mtimeMs < cutoff) continue;
        const row = JSON.parse(await handle.readFile('utf8'));
        if (typeof row.session !== 'string' || !/^[\w-]{1,128}$/.test(row.session)
          || typeof row.cwd !== 'string' || !isAbsolute(row.cwd)
          || (row.status !== 'working' && row.status !== 'idle')) continue;
        // 项目文件夹改名或删除后，旧事件仍指向老路径：不建一个已经不存在的房间。
        if (!existsSync(row.cwd)) continue;
        result.set(row.session, { cwd: row.cwd, updatedAt: stat.mtimeMs, status: row.status });
      } catch { /* 忽略无效的监控元数据。 */ }
      finally { await handle.close(); }
    }
    return result;
  }

  private async traeSessions(cutoff: number) {
    const sessions = new Map<string, string>();
    if (!this.workspaceStorage) return sessions;
    const folders = new Map<string, string>();
    for (const entry of await readdir(this.workspaceStorage, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      try {
        const { folder } = JSON.parse(await readFile(join(this.workspaceStorage, entry.name, 'workspace.json'), 'utf8'));
        const cwd = fileURLToPath(folder);
        // 与 watcher.ts 的 encodeCwd 一致：所有非字母数字字符变成 "-"。
        folders.set(cwd.replace(/[^a-zA-Z0-9]/g, '-'), cwd);
      } catch { /* 只有带明确本地文件夹的工作区条目才算。 */ }
    }
    const projects = join(this.root, 'memory', 'projects');
    for (const project of await readdir(projects, { withFileTypes: true })) {
      if (!project.isDirectory()) continue;
      const match = /^(.*)--p2-[a-f0-9]+$/i.exec(project.name);
      const cwd = match && folders.get(match[1]);
      // workspace.json 里可能留着已改名/删除的旧目录：跳过，别在办公室里造一个不存在的项目。
      if (!cwd || !existsSync(cwd)) continue;
      const dir = join(projects, project.name);
      for (const day of await readdir(dir, { withFileTypes: true })) {
        if (!day.isDirectory() || !/^\d{8}$/.test(day.name)) continue;
        const dayDir = join(dir, day.name);
        for (const file of await readdir(dayDir, { withFileTypes: true })) {
          const id = /^session_memory_([a-f0-9]+)\.jsonl$/i.exec(file.name)?.[1];
          if (!id || !file.isFile()) continue;
          const handle = await open(join(dayDir, file.name), constants.O_RDONLY | constants.O_NOFOLLOW).catch(() => undefined);
          if (!handle) continue;
          try {
            const info = await handle.stat();
            if (info.isFile() && info.size && info.mtimeMs >= cutoff) {
              sessions.set(id, cwd);
              this.nextTranscripts.set(id, join(dayDir, file.name));
            }
          } finally { await handle.close(); }
        }
      }
    }
    return sessions;
  }

  private async recentSessions() {
    const sessions = new Map<string, string>();
    const times = new Map<string, number>();
    const root = join(this.root, 'projects');
    const cutoff = Date.now() - desktopHistoryMs(this.provider);
    for (const project of await readdir(root, { withFileTypes: true })) {
      if (!project.isDirectory()) continue;
      const dir = join(root, project.name);
      for (const file of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
        const sessionId = SESSION_FILE.exec(file.name)?.[1];
        if (!sessionId || !file.isFile()) continue;
        const handle = await open(join(dir, file.name), constants.O_RDONLY | constants.O_NOFOLLOW).catch(() => undefined);
        if (!handle) continue;
        try {
          const info = await handle.stat();
          if (!info.isFile() || info.mtimeMs < cutoff) continue;
          const chunk = Buffer.alloc(64 * 1024);
          const { bytesRead } = await handle.read(chunk, 0, chunk.length, 0);
          for (const line of chunk.toString('utf8', 0, bytesRead).split('\n')) {
            try {
              const row = JSON.parse(line);
              if (row?.sessionId === sessionId && typeof row.cwd === 'string' && isAbsolute(row.cwd)) {
                sessions.set(sessionId, row.cwd);
                times.set(sessionId, info.mtimeMs);
                this.nextTranscripts.set(sessionId, join(dir, file.name));
                break;
              }
            } catch { /* 不完整的行 */ }
          }
        } finally { await handle.close(); }
      }
    }
    this.sessionTimes = times;
    return sessions;
  }
}

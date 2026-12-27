// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// 来源会读取的 Codex 目录（CODEX_HOME）中的文件：rollout（sessions/AAAA/MM/DD/ 和
// archived_sessions/）以及已加载 thread 的锁（thread-writer-locks/<thread>.lock）。只读：不创建
// 任何东西，锁只按**存在**判断（用 flock 打开会占住锁并破坏 Codex）。
// auth.json、config.toml、history.jsonl、shell_snapshots/、logs 和各 SQLite 永不打开。
import { closeSync, existsSync, openSync, readFileSync, readdirSync, readSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join } from 'node:path';
import { insideDir, pathKey } from '../../path-key';
import { cleanCodexDisplayName, CODEX_DISPLAY_NAME_MAX, createCodexState, metaFromLine, parseRolloutLine, type RolloutMeta } from './rollout';
export { CODEX_DISPLAY_NAME_MAX, cleanCodexDisplayName };

/** rollout-<AAAA-MM-DDThh-mm-ss>-<thread>[_<rollout>].jsonl[.zst]（`_<rollout>` 来自被回退的 thread）。 */
const ROLLOUT_FILE = /^rollout-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:_[0-9a-f-]{36})?\.jsonl(\.zst)?$/i;
const LOCK_FILE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.lock$/i;

export const SESSIONS_DIR = 'sessions';
export const ARCHIVED_DIR = 'archived_sessions';
export const LOCKS_DIR = 'thread-writer-locks';

/** 从文件名得到 thread 和压缩信息；undefined = 不是 rollout。 */
export function parseRolloutName(name: string): { threadId: string; compressed: boolean } | undefined {
  const m = ROLLOUT_FILE.exec(name);
  return m ? { threadId: m[1].toLowerCase(), compressed: !!m[2] } : undefined;
}

function listDir(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

/**
 * 带 rollout 的目录：sessions/AAAA/MM/DD 的各天（从新到旧：目录就是对话的**创建**日期）
 * 以及最后的 archived_sessions/。
 */
export function rolloutDirs(home: string): string[] {
  const out: string[] = [];
  const desc = (names: string[], re: RegExp) => names.filter((n) => re.test(n)).sort((a, b) => b.localeCompare(a));
  const sessions = join(home, SESSIONS_DIR);
  for (const y of desc(listDir(sessions), /^\d{4}$/)) {
    for (const m of desc(listDir(join(sessions, y)), /^\d{2}$/)) {
      for (const d of desc(listDir(join(sessions, y, m)), /^\d{2}$/)) out.push(join(sessions, y, m, d));
    }
  }
  out.push(join(home, ARCHIVED_DIR));
  return out;
}

export interface LockInfo {
  threadId: string;
  /** 锁的创建时间（Codex 从不写它：mtime 就是它被创建的时刻）。 */
  createdAt: number;
}

/**
 * 当前已加载 thread 的锁；null = 目录不存在（Codex 版本没有锁，或 Docker 中未挂载）。`.coordination.lock`
 * 及其他任何文件都不纳入。
 */
export function readLocks(home: string): Map<string, LockInfo> | null {
  const dir = join(home, LOCKS_DIR);
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return null;
  }
  const out = new Map<string, LockInfo>();
  for (const name of names) {
    const m = LOCK_FILE.exec(name);
    if (!m) continue;
    try {
      const st = statSync(join(dir, name));
      const born = st.birthtimeMs > 0 ? Math.min(st.birthtimeMs, st.mtimeMs) : st.mtimeMs;
      out.set(m[1].toLowerCase(), { threadId: m[1].toLowerCase(), createdAt: born });
    } catch {
      // 在列表和 stat 之间消失了
    }
  }
  return out;
}

interface Found {
  path: string;
  mtimeMs: number;
}

/**
 * 每个 thread 的 rollout 在哪里（按文件名中的 id 查找），带缓存。恢复的 thread 仍留在旧文件
 * 中（目录是创建时的那个），所以查找会扫描各日期目录；被回退的 thread 有多个文件，以最后
 * 修改的为准。最近几天的目录每 2 秒复查一次，完整扫描最多每 30 秒一次。
 */
export class RolloutIndex {
  private paths = new Map<string, Found>();
  /** 只有压缩后的 rollout（.jsonl.zst）的 thread：暂时还读不了。 */
  private compressedOnly = new Set<string>();
  /** rollout 已移到 archived_sessions/ 的 thread（归档 = 离场）。 */
  private archived = new Set<string>();
  private lastRecentScan = -Infinity;
  private lastFullScan = -Infinity;

  constructor(
    readonly home: string,
    private readonly now: () => number = Date.now,
  ) {}

  /** 该 thread 的 rollout 路径（未压缩）；undefined = 还不存在（或没找到）。 */
  find(threadId: string): string | undefined {
    const id = threadId.toLowerCase();
    const hit = this.paths.get(id);
    if (hit && !existsSync(hit.path)) this.paths.delete(id);
    const now = this.now();
    if (now - this.lastRecentScan >= 2_000) {
      this.lastRecentScan = now;
      this.scan(rolloutDirs(this.home).slice(0, 2));
    }
    if (now - this.lastFullScan >= 30_000) this.scanAll();
    return this.paths.get(id)?.path;
  }

  /** 该 thread 只有压缩后的 rollout（.zst）。 */
  isCompressedOnly(threadId: string): boolean {
    return this.compressedOnly.has(threadId.toLowerCase()) && !this.paths.has(threadId.toLowerCase());
  }

  /** rollout 位于 archived_sessions/ 的 thread 集合（归档/删除）。 */
  archivedThreads(): ReadonlySet<string> {
    return this.archived;
  }

  /** 告知 rollout 在哪里（例如某个 hook 的 `transcript_path`，已校验）。 */
  hint(threadId: string, path: string): void {
    try {
      this.paths.set(threadId.toLowerCase(), { path, mtimeMs: statSync(path).mtimeMs });
    } catch {
      // 还不存在
    }
  }

  /** 完整扫描（不做 stat，除非要为一个有多个文件的 thread 打破平局）。 */
  scanAll(): void {
    this.lastFullScan = this.lastRecentScan = this.now();
    this.scan(rolloutDirs(this.home));
  }

  /** 会话目录发生变化时作废缓存，让新 rollout / 移动 / 删除立刻被看见。 */
  invalidate(): void {
    this.lastFullScan = this.lastRecentScan = -Infinity;
    this.archived.clear();
  }

  private scan(dirs: string[]): void {
    const archivedDir = join(this.home, ARCHIVED_DIR);
    for (const dir of dirs) {
      const isArchivedDir = dir === archivedDir;
      for (const name of listDir(dir)) {
        const r = parseRolloutName(name);
        if (!r) continue;
        if (r.compressed) {
          this.compressedOnly.add(r.threadId);
          continue;
        }
        const path = join(dir, name);
        if (isArchivedDir) this.archived.add(r.threadId);
        else this.archived.delete(r.threadId);
        const prev = this.paths.get(r.threadId);
        if (prev?.path === path) continue;
        let mtimeMs = 0;
        try {
          mtimeMs = statSync(path).mtimeMs;
        } catch {
          continue;
        }
        if (prev) {
          try {
            prev.mtimeMs = statSync(prev.path).mtimeMs;
          } catch {
            prev.mtimeMs = -Infinity;
          }
        }
        if (!prev || mtimeMs >= prev.mtimeMs) this.paths.set(r.threadId, { path, mtimeMs });
      }
    }
  }

  /**
   * 最近 `maxAgeMs` 内修改过的 rollout（逐个 stat）：无锁模式下的存在性。顺便更新
   * 路径缓存。`includeArchived=false` 时排除 `archived_sessions/`（归档 = 离场）。
   */
  recentlyModified(maxAgeMs: number, opts: { includeArchived?: boolean } = {}): Array<{ threadId: string; path: string; mtimeMs: number }> {
    const now = this.now();
    const out = new Map<string, { threadId: string; path: string; mtimeMs: number }>();
    const dirs = rolloutDirs(this.home);
    if (opts.includeArchived === false) {
      // 仍记录归档集合（用于确认离场），但不把归档文件算作在场会话。
      this.scan([dirs.pop()!]);
    }
    for (const dir of dirs) {
      for (const name of listDir(dir)) {
        const r = parseRolloutName(name);
        if (!r || r.compressed) continue;
        const path = join(dir, name);
        let mtimeMs: number;
        try {
          mtimeMs = statSync(path).mtimeMs;
        } catch {
          continue;
        }
        const prev = this.paths.get(r.threadId);
        if (!prev || mtimeMs >= prev.mtimeMs) this.paths.set(r.threadId, { path, mtimeMs });
        if (now - mtimeMs > maxAgeMs) continue;
        const cur = out.get(r.threadId);
        if (!cur || mtimeMs > cur.mtimeMs) out.set(r.threadId, { threadId: r.threadId, path, mtimeMs });
      }
    }
    this.lastFullScan = this.lastRecentScan = now;
    return [...out.values()];
  }
}

// ------------------------------------------------------------------ rollout 开头

/** 为定位第 1 行末尾最多往回读多少（session_meta 带着基础指令：几十 KB）。 */
export const META_MAX_BYTES = 4 * 1024 * 1024;
/** session_meta 之后为找第一条指令（标题）而读取的一段。 */
export const HEAD_SCAN_BYTES = 256 * 1024;

export interface RolloutHead {
  meta?: RolloutMeta;
  /** 第一条指令（已遮掩并截断）。 */
  title?: string;
  firstAt?: number;
}

/** 从 `start` 读取 `length` 字节（同步）。 */
function readRange(fd: number, start: number, length: number): Buffer {
  const buf = Buffer.alloc(Math.max(0, length));
  const n = length > 0 ? readSync(fd, buf, 0, length, start) : 0;
  return buf.subarray(0, n);
}

/**
 * rollout 的开头：session_meta（第 1 行）和第一条指令。打开长会话时读取的末尾窗口
 * 里两者都没有。
 */
export function readRolloutHead(path: string): RolloutHead {
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch {
    return {};
  }
  try {
    const chunks: Buffer[] = [];
    let pos = 0;
    let nl = -1;
    while (pos < META_MAX_BYTES) {
      const chunk = readRange(fd, pos, 64 * 1024);
      if (!chunk.length) break;
      const i = chunk.indexOf(0x0a);
      if (i !== -1) {
        chunks.push(chunk.subarray(0, i));
        nl = pos + i;
        break;
      }
      chunks.push(chunk);
      pos += chunk.length;
    }
    const first = Buffer.concat(chunks).toString('utf8');
    const head: RolloutHead = {};
    const meta = metaFromLine(first);
    if (meta) {
      head.meta = meta;
      if (meta.startedAt !== undefined) head.firstAt = meta.startedAt;
    }
    if (nl < 0) return head;
    const rest = readRange(fd, nl + 1, HEAD_SCAN_BYTES).toString('utf8').split('\n');
    rest.pop(); // 最后一行可能已被截断
    const state = createCodexState(meta);
    const ctx = { idPrefix: '', now: 0, activities: false };
    for (const line of rest) {
      if (!line.trim()) continue;
      parseRolloutLine(state, line, ctx);
      if (state.title !== undefined) break;
    }
    if (state.title) head.title = state.title;
    if (head.firstAt === undefined && state.firstAt !== undefined) head.firstAt = state.firstAt;
    return head;
  } catch {
    return {};
  } finally {
    closeSync(fd);
  }
}

// ------------------------------------------------------------------ 会话元数据
// WorkBuddy 的会话事实来源是 workbuddy.db；Codex 对应的是 state_<N>.sqlite 的 threads 表
// （name = 用户自定义名、title = 自动标题、cwd = 当前真实目录、archived/archived_at = 归档/删除），
// 辅以 session_index.jsonl 的 thread_name 与 sqlite/codex.db 的 local_thread_catalog.display_title。
// .codex-global-state.sqlite 只有界面设置（含 manually-named-thread 标记），没有会话归档/删除表。

/** 与 state_<N>.sqlite 的 threads 行对齐的只读元数据。 */
export interface CodexThreadMeta {
  /** 用户自定义名（threads.name），相当于 WorkBuddy 的 custom_title。 */
  customTitle?: string;
  /** 自动标题 / 桌面端显示名（session_index.thread_name、catalog.display_title、threads.title）。 */
  title?: string;
  /** 房间归属目录：命中 Codex 项目根时取项目根，否则取真实工作目录。 */
  cwd?: string;
  /** 应用内归档/删除（threads.archived / archived_at）。 */
  archived: boolean;
  archivedAt?: number;
  threadSource?: string;
}

/** Codex 桌面端项目（state_<N>.sqlite 的 projects + project_roots）。 */
export interface CodexProject {
  name: string;
  position: number;
  /** project_roots.path（原样，作为房间 cwd）。 */
  root: string;
}

/** 只读读取 Codex 项目列表与根目录；按 position 排序。 */
export function readCodexProjects(home: string): CodexProject[] {
  const stateDb = listDir(home)
    .filter((n) => /^state_\d+\.sqlite$/i.test(n))
    .sort((a, b) => Number(/(\d+)\.sqlite$/i.exec(b)?.[1] ?? 0) - Number(/(\d+)\.sqlite$/i.exec(a)?.[1] ?? 0))[0];
  if (!stateDb) return [];
  const db = sqliteReadOnly(join(home, stateDb));
  if (!db) return [];
  try {
    const rows = db.prepare('SELECT p.id, p.name, p.position, r.position AS root_position, r.path FROM projects p JOIN project_roots r ON r.project_id = p.id').all();
    const out: CodexProject[] = [];
    for (const row of rows) {
      const name = text(row.name);
      const root = text(row.path);
      if (!name || !root) continue;
      const pos = Number(row.position);
      out.push({ name, root, position: Number.isFinite(pos) ? pos : Number(row.root_position) || 0 });
    }
    return out.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name));
  } catch {
    return [];
  } finally {
    db.close();
  }
}

/** 从线程的已知 cwd 候选中匹配最长的 Codex 项目根（命中即返回项目根原路径）。 */
export function codexProjectRoot(candidates: readonly (string | undefined)[], projects: readonly CodexProject[]): string | undefined {
  let best: { root: string; len: number } | undefined;
  for (const c of candidates) {
    if (!c) continue;
    for (const p of projects) {
      if (!insideDir(c, p.root)) continue;
      const len = pathKey(p.root).length;
      if (!best || len > best.len) best = { root: p.root, len };
    }
  }
  return best?.root;
}

/** Codex 项目根 → 房间显示名与项目顺序（注入 RoomAliases 默认名，与 WorkBuddy 空间名同源）。 */
export function codexRoomNames(home: string): Map<string, { name: string; position: number }> {
  const out = new Map<string, { name: string; position: number }>();
  for (const p of readCodexProjects(home)) out.set(pathKey(p.root), { name: p.name, position: p.position });
  return out;
}

function text(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

/** rollout 是否位于 archived_sessions/（归档 = 离场）。 */
export function isArchivedRolloutPath(path: string): boolean {
  return path.split(/[\\/]/).includes(ARCHIVED_DIR);
}

/** 与 WorkBuddy 的 custom_title || title 对齐：自定义名 > 桌面标题/自动标题 > rollout 标题 > 首条指令；上限 48。 */
export function codexDisplayName(meta: CodexThreadMeta | undefined, rolloutTitle?: string, promptTitle?: string): string | undefined {
  return cleanCodexDisplayName(meta?.customTitle) ?? cleanCodexDisplayName(meta?.title) ?? cleanCodexDisplayName(rolloutTitle) ?? cleanCodexDisplayName(promptTitle);
}

interface SqliteDb {
  prepare(sql: string): { all(): Record<string, unknown>[] };
  close(): void;
}

let dbCtor: (new (path: string, opts: { readOnly: boolean }) => SqliteDb) | undefined;
let dbCtorTried = false;

function sqliteReadOnly(path: string): SqliteDb | undefined {
  if (!dbCtorTried) {
    dbCtorTried = true;
    try {
      const require = createRequire(import.meta.url);
      dbCtor = (require('node:sqlite') as { DatabaseSync?: typeof dbCtor }).DatabaseSync;
    } catch {
      // 旧 Node 或没有 node:sqlite：退回 rollout / session_index
    }
  }
  if (!dbCtor) return undefined;
  try {
    return new dbCtor(path, { readOnly: true });
  } catch {
    return undefined;
  }
}

/** 只读读取一个 CODEX_HOME 的会话元数据；任何文件缺失或不可读都不会抛错。 */
export function readCodexMetadata(home: string): Map<string, CodexThreadMeta> {
  const out = new Map<string, CodexThreadMeta>();
  const entry = (id: string): CodexThreadMeta => {
    let m = out.get(id);
    if (!m) {
      m = { archived: false };
      out.set(id, m);
    }
    return m;
  };

  // 1) state_<N>.sqlite 的 threads 表：自定义名、自动标题、当前 cwd、归档态。
  const stateDb = listDir(home)
    .filter((n) => /^state_\d+\.sqlite$/i.test(n))
    .sort((a, b) => Number(/(\d+)\.sqlite$/i.exec(b)?.[1] ?? 0) - Number(/(\d+)\.sqlite$/i.exec(a)?.[1] ?? 0))[0];
  if (stateDb) {
    const db = sqliteReadOnly(join(home, stateDb));
    if (db) {
      try {
        const rows = db.prepare('SELECT id, name, title, cwd, archived, archived_at, thread_source FROM threads').all();
        for (const row of rows) {
          const id = text(row.id)?.toLowerCase();
          if (!id) continue;
          const m = entry(id);
          m.customTitle = cleanCodexDisplayName(row.name);
          m.title = cleanCodexDisplayName(row.title);
          m.cwd = text(row.cwd);
          const at = Number(row.archived_at) || 0;
          m.archivedAt = at > 0 ? (at < 1e12 ? at * 1000 : at) : undefined;
          m.archived = Number(row.archived) > 0 || !!m.archivedAt;
          m.threadSource = text(row.thread_source);
        }
      } catch {
        // 旧版本没有这些列
      } finally {
        db.close();
      }
    }
  }

  // 2) sqlite/codex.db 的 local_thread_catalog：本地会话的 display_title 与 cwd。
  // catalog.cwd 可能比 threads.cwd 更贴近项目（如「股票量化」threads.cwd 在父目录，
  // catalog.cwd 指向赚赚赚项目根），二者都作为项目根匹配的候选。
  const catalogCwd = new Map<string, string>();
  const catalog = sqliteReadOnly(join(home, 'sqlite', 'codex.db'));
  if (catalog) {
    try {
      const rows = catalog.prepare("SELECT thread_id, display_title, cwd, source_recency_at FROM local_thread_catalog WHERE source_kind <> 'chatgpt'").all();
      for (const row of rows) {
        const id = text(row.thread_id)?.toLowerCase();
        if (!id) continue;
        const m = entry(id);
        const title = cleanCodexDisplayName(row.display_title);
        if (title) m.title = title;
        const cwd = text(row.cwd);
        if (cwd) {
          catalogCwd.set(id, cwd);
          m.cwd ??= cwd;
        }
      }
    } catch {
      // 旧版本没有 catalog 表
    } finally {
      catalog.close();
    }
  }

  // 3) session_index.jsonl：thread_name 是桌面端侧边栏的短标题（同一 id 取最新一条）。
  const indexNames = new Map<string, { name: string; at: string }>();
  try {
    for (const line of readFileSync(join(home, 'session_index.jsonl'), 'utf8').split('\n')) {
      if (!line.includes('"thread_name"')) continue;
      let d: Record<string, unknown>;
      try {
        d = JSON.parse(line) as Record<string, unknown>;
      } catch {
        continue;
      }
      const id = text(d.id)?.toLowerCase();
      const name = cleanCodexDisplayName(d.thread_name);
      if (!id || !name) continue;
      const at = text(d.updated_at) ?? '';
      const prev = indexNames.get(id);
      if (!prev || at >= prev.at) indexNames.set(id, { name, at });
    }
  } catch {
    // 文件不存在
  }
  for (const [id, { name }] of indexNames) entry(id).title = name;
  // 3) 按 Codex 自己的 projects / project_roots 把会话归到对应项目根，
  //    房间显示名与顺序都来自 Codex 桌面端项目，而不是目录 basename。
  const projects = readCodexProjects(home);
  if (projects.length) {
    for (const [id, m] of out) {
      const root = codexProjectRoot([m.cwd, catalogCwd.get(id)], projects);
      if (root) m.cwd = root;
    }
  }
  return out;
}

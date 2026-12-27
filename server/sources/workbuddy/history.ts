// WorkBuddy 的终端历史（HistoryProvider 'workbuddy'，见 sources/source.ts）：
// 从 <config>/projects/<encoded-cwd>/<sessionId>.jsonl 列出最近会话，
// 标题优先取 workbuddy.db 的 sessions.custom_title/title，否则从第一条 user 消息提取。
// 对话正文由 desktop-terminal.ts 的 createDesktopTerminalParser('workbuddy') 解析。
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { open, readdir, stat } from 'node:fs/promises';
import { join, sep } from 'node:path';
import type { RecentSession } from '../../../shared/types';
import { errMsg, log } from '../../log';
import { HISTORY_LIMIT, HISTORY_MAX_AGE_MS, isSessionId } from '../history';
import type { HistoryRange } from '../history-range';
import type { HistoryProvider, HistoryResolveResult } from '../source';
import { createDesktopTerminalParser } from '../desktop-terminal';
import { tr } from '../../../shared/i18n';

const HEAD_BYTES = 64 * 1024;
const TAIL_BYTES = 64 * 1024;
const TITLE_MAX = 90;

interface AccountEntry {
  id: string;
  dir: string;
}

export interface WorkBuddyHistoryOptions {
  accounts: () => readonly AccountEntry[];
  openAgentOf: (account: string, sessionId: string) => string | undefined;
  now?: () => number;
  maxAgeMs?: number;
  limit?: number;
}

interface Candidate {
  account: string;
  sessionId: string;
  projectDir: string;
  path: string;
  mtimeMs: number;
  size: number;
}

interface SessionMeta {
  project?: string;
  title?: string;
  firstAt?: number;
  lastAt?: number;
}

function cleanQuery(raw: string): string {
  const q = raw.match(/<user_query>([\s\S]*?)<\/user_query>/);
  const text = (q ? q[1] : raw).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.slice(0, TITLE_MAX);
}

function parseLine(line: string): Record<string, unknown> | undefined {
  try {
    const row: unknown = JSON.parse(line);
    if (row && typeof row === 'object' && !Array.isArray(row)) return row as Record<string, unknown>;
  } catch {
    // 半行或损坏行：跳过
  }
  return undefined;
}

function contentText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!Array.isArray(value)) return '';
  const parts: string[] = [];
  for (const item of value) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const obj = item as Record<string, unknown>;
      const text = obj.text ?? obj.content;
      if (typeof text === 'string') parts.push(text);
    }
  }
  return parts.join(' ');
}

function tsOf(row: Record<string, unknown>): number | undefined {
  const v = row.timestamp;
  if (typeof v === 'number' && Number.isFinite(v)) return v < 1e12 ? v * 1000 : v;
  return undefined;
}

async function readSessionMeta(path: string, size: number): Promise<SessionMeta> {
  const headSize = Math.min(size, HEAD_BYTES);
  const tailSize = Math.min(size, TAIL_BYTES);
  const chunks: string[] = [];
  const fh = await open(path, 'r');
  try {
    if (headSize > 0) {
      const head = Buffer.alloc(headSize);
      await fh.read(head, 0, headSize, 0);
      chunks.push(head.toString('utf8'));
    }
    if (tailSize > 0 && size > headSize) {
      const tail = Buffer.alloc(tailSize);
      await fh.read(tail, 0, tailSize, size - tailSize);
      chunks.push(tail.toString('utf8'));
    }
  } finally {
    await fh.close();
  }
  let project: string | undefined;
  let title: string | undefined;
  let firstAt: number | undefined;
  let lastAt: number | undefined;
  for (const chunk of chunks) {
    for (const line of chunk.split('\n')) {
      const row = parseLine(line);
      if (!row) continue;
      if (!project && typeof row.cwd === 'string' && row.cwd.trim()) project = row.cwd.trim();
      const ts = tsOf(row);
      if (ts !== undefined) {
        if (firstAt === undefined || ts < firstAt) firstAt = ts;
        if (lastAt === undefined || ts > lastAt) lastAt = ts;
      }
      if (!title && row.type === 'message' && row.role === 'user') {
        const text = contentText(row.content).trim();
        if (text) title = cleanQuery(text);
      }
    }
  }
  return { project, title, firstAt, lastAt };
}

async function readTitles(dbPath: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  try {
    // 动态导入以兼容未启用 node:sqlite 的环境。
    const sqlite = await import('node:sqlite');
    const db = new sqlite.DatabaseSync(dbPath, { readOnly: true });
    try {
      const rows = db.prepare('SELECT id, COALESCE(custom_title, title, "") AS title FROM sessions WHERE deleted_at IS NULL OR deleted_at < 0').all();
      for (const row of rows) if (typeof row.id === 'string' && typeof row.title === 'string' && row.title.trim()) out.set(row.id, row.title.trim());
    } finally {
      db.close();
    }
  } catch {
    // 数据库缺失或不可读时退回从 transcript 提取标题
  }
  return out;
}

export class WorkBuddyHistory implements HistoryProvider {
  readonly provider = 'workbuddy' as const;
  private cache = new Map<string, { mtimeMs: number; size: number; meta: SessionMeta }>();
  private readonly now: () => number;
  private readonly maxAgeMs: number;
  private readonly limit: number;

  constructor(private readonly opts: WorkBuddyHistoryOptions) {
    this.now = opts.now ?? Date.now;
    this.maxAgeMs = opts.maxAgeMs ?? HISTORY_MAX_AGE_MS;
    this.limit = opts.limit ?? HISTORY_LIMIT;
  }

  hasAccount(account: string): boolean {
    return this.opts.accounts().some((a) => a.id === account);
  }

  async list(range?: HistoryRange): Promise<RecentSession[]> {
    const now = this.now();
    const window = range ?? { since: now - this.maxAgeMs, until: now + 24 * 3600_000, days: 7 };
    const all: Candidate[] = [];
    for (const acc of this.opts.accounts()) all.push(...(await this.candidates(acc, window.since, window.until)));
    all.sort((a, b) => b.mtimeMs - a.mtimeMs);
    const picked = all.slice(0, this.limit);
    const metas = await Promise.all(picked.map((c) => this.metaOf(c)));
    const keep = new Set(picked.map((c) => c.path));
    for (const path of this.cache.keys()) if (!keep.has(path)) this.cache.delete(path);

    const titles = new Map<string, string>();
    for (const acc of this.opts.accounts()) {
      for (const [id, title] of await readTitles(join(acc.dir, 'workbuddy.db'))) titles.set(id, title);
    }

    const out: RecentSession[] = [];
    picked.forEach((c, i) => {
      const meta = metas[i];
      const agentId = this.opts.openAgentOf(c.account, c.sessionId);
      if (!agentId && meta.firstAt === undefined && meta.lastAt === undefined) return;
      const s: RecentSession = {
        account: c.account,
        provider: 'workbuddy',
        sessionId: c.sessionId,
        projectDir: c.projectDir,
        lastAt: meta.lastAt ?? c.mtimeMs,
        size: c.size,
        open: !!agentId,
      };
      const title = titles.get(c.sessionId) ?? meta.title;
      if (title) s.title = title;
      if (meta.project) s.project = meta.project;
      if (meta.firstAt !== undefined) s.firstAt = meta.firstAt;
      if (agentId) s.agentId = agentId;
      out.push(s);
    });
    return out.sort((a, b) => b.lastAt - a.lastAt);
  }

  resolve(account: string, sessionId: string): HistoryResolveResult {
    if (!isSessionId(sessionId)) return { status: 400, error: tr('会话 ID 无效') };
    const acc = this.opts.accounts().find((a) => a.id === account);
    if (!acc) return { status: 404, error: tr('未知账号｜conta desconhecida') };
    const projects = join(acc.dir, 'projects');
    const notFound: HistoryResolveResult = { status: 404, error: tr('未找到会话') };
    let root: string;
    let dirs: string[];
    try {
      root = realpathSync(projects);
      dirs = readdirSync(projects);
    } catch {
      return notFound;
    }
    const name = `${sessionId}.jsonl`;
    for (const d of dirs) {
      const candidate = join(projects, d, name);
      if (!existsSync(candidate)) continue;
      try {
        const real = realpathSync(candidate);
        if (!real.startsWith(root + sep) || !statSync(real).isFile()) continue;
        return { path: real, createParser: () => createDesktopTerminalParser('workbuddy') };
      } catch {
        // 列表与读取之间文件消失
      }
    }
    return notFound;
  }

  private async candidates(acc: AccountEntry, since: number, until: number): Promise<Candidate[]> {
    const projects = join(acc.dir, 'projects');
    const out: Candidate[] = [];
    let dirs: string[];
    try {
      dirs = (await readdir(projects, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      return out;
    }
    for (const projectDir of dirs) {
      let names: string[];
      try {
        names = await readdir(join(projects, projectDir));
      } catch {
        continue;
      }
      for (const name of names) {
        if (!name.endsWith('.jsonl')) continue;
        const sessionId = name.slice(0, -'.jsonl'.length);
        if (!isSessionId(sessionId)) continue;
        const path = join(projects, projectDir, name);
        try {
          const st = await stat(path);
          if (!st.isFile() || st.mtimeMs < since || st.mtimeMs > until) continue;
          out.push({ account: acc.id, sessionId, projectDir, path, mtimeMs: st.mtimeMs, size: st.size });
        } catch {
          // 文件在扫描过程中消失
        }
      }
    }
    return out;
  }

  private async metaOf(c: Candidate): Promise<SessionMeta> {
    const hit = this.cache.get(c.path);
    if (hit && hit.mtimeMs === c.mtimeMs && hit.size === c.size) return hit.meta;
    try {
      const meta = await readSessionMeta(c.path, c.size);
      this.cache.set(c.path, { mtimeMs: c.mtimeMs, size: c.size, meta });
      return meta;
    } catch (err) {
      log.warnOnce(`workbuddy-history:${errMsg(err)}`, tr('WorkBuddy 会话历史：读取失败（{0}）。', [errMsg(err)]));
      return {};
    }
  }
}

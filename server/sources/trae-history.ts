// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// TRAE CN 的终端会话历史（HistoryProvider 'trae'）：
// 原文会话库加密，本机明文只有 memory/projects/<slug>/YYYYMMDD/session_memory_<id>.jsonl、
// topics.md 的会话摘要、以及 ModularData/ai-agent/command-execution 的命令输出；
// 会话 id 是 24 位十六进制，cwd 来自 workspaceStorage 映射或 traeEvents 事件文件。
import { constants, existsSync, openSync, readFileSync, readSync, closeSync, readdirSync, statSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { isAbsolute, join } from 'node:path';
import type { RecentSession } from '../../shared/types';
import { tr } from '../../shared/i18n';
import { createDesktopTerminalParser, traeTerminalEntries } from './desktop-terminal';
import {
  desktopHistoryHasAccount,
  desktopHistoryLimit,
  desktopHistoryRow,
  desktopHistoryWindow,
  safeSessionPath,
  type DesktopHistoryOptions,
} from './desktop-history';
import { inHistoryRange, type HistoryRange } from './history-range';
import type { HistoryProvider, HistoryResolveResult } from './source';

const SESSION_ID = /^[a-f0-9]{24}$/i;
const MEMORY_FILE = /^session_memory_([a-f0-9]{24})\.jsonl$/i;
const DAY_DIR = /^\d{8}$/;
const TOPIC_HEAD = /^\[session_id:\s*([a-f0-9]{24})\s*\|\s*topic_summary_time:\s*([^\]]+)\]/i;
const EVENT_JSON = /^[a-f0-9]{64}\.json$/i;
const MAX_JSON = 8 * 1024;
const MAX_MEMORY_HEAD = 8 * 1024;

export interface TraeHistoryOptions extends DesktopHistoryOptions {
  /** VS Code 的 workspaceStorage 目录，用于把 memory 项目 slug 映射回真实 cwd。 */
  workspaceStorage?: string;
  /** TRAE 事件目录（OFFICECREW_TRAE_EVENTS），含 session / cwd / status。 */
  traeEvents?: string;
}

interface Found {
  account: string;
  sessionId: string;
  cwd?: string;
  projectDir?: string;
  title?: string;
  updatedAt: number;
  size: number;
  path?: string;
}

export class TraeHistory implements HistoryProvider {
  readonly provider = 'trae' as const;

  constructor(private readonly opts: TraeHistoryOptions) {}

  hasAccount(account: string): boolean {
    return desktopHistoryHasAccount(this.opts, account);
  }

  async list(range?: HistoryRange): Promise<RecentSession[]> {
    const window = desktopHistoryWindow(this.opts, range);
    const folders = await traeWorkspaceFolders(this.opts.workspaceStorage);
    const out: RecentSession[] = [];
    for (const acc of this.opts.accounts()) {
      const found = new Map<string, Found>();
      await scanMemory(acc, folders, window.since, found);
      await scanEvents(acc, this.opts.traeEvents, window.since, found);
      for (const f of found.values()) {
        if (!inHistoryRange(f.updatedAt, window)) continue;
        out.push(
          desktopHistoryRow(this.opts, 'trae', {
            account: f.account,
            sessionId: f.sessionId,
            project: f.cwd,
            projectDir: f.projectDir,
            title: f.title,
            lastAt: f.updatedAt,
            size: f.size,
          }),
        );
      }
    }
    return out.sort((a, b) => b.lastAt - a.lastAt).slice(0, desktopHistoryLimit(this.opts));
  }

  resolve(account: string, sessionId: string): HistoryResolveResult {
    if (!SESSION_ID.test(sessionId)) return { status: 400, error: tr('会话 ID 无效') };
    const acc = this.opts.accounts().find((a) => a.id === account);
    if (!acc) return { status: 404, error: tr('未知账号｜conta desconhecida') };
    const agentDir = this.opts.workspaceStorage
      ? join(this.opts.workspaceStorage, '..', '..', 'ModularData', 'ai-agent')
      : undefined;
    const entries = () => traeTerminalEntries(acc.dir, sessionId, agentDir);
    const createParser = () => createDesktopTerminalParser('trae');
    const path = bestMemoryPath(acc.dir, sessionId);
    if (path || entries().length) return { ...(path ? { path } : {}), createParser, entries };
    return { status: 404, error: tr('未找到会话') };
  }
}

/** workspace.json 的 folder（file URL）→ 编码后的 slug → 真实 cwd，与 local-desktop.ts 一致。 */
async function traeWorkspaceFolders(root?: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!root) return out;
  for (const entry of await readdir(root, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory()) continue;
    try {
      const { folder } = JSON.parse(await readFile(join(root, entry.name, 'workspace.json'), 'utf8'));
      const cwd = fileURLToPath(folder);
      out.set(cwd.replace(/[^a-zA-Z0-9]/g, '-'), cwd);
    } catch {
      /* 只有带明确本地文件夹的工作区条目才算 */
    }
  }
  return out;
}

function put(found: Map<string, Found>, row: Found): void {
  const prev = found.get(row.sessionId);
  if (!prev || row.updatedAt > prev.updatedAt || (row.updatedAt === prev.updatedAt && !!row.path && !prev.path)) {
    found.set(row.sessionId, { ...prev, ...row, cwd: row.cwd ?? prev?.cwd, title: row.title ?? prev?.title, path: row.path ?? prev?.path });
  }
}

/** memory/projects/<slug>/YYYYMMDD：session_memory_*.jsonl 与 topics.md 的会话摘要。 */
async function scanMemory(
  acc: { id: string; dir: string },
  folders: Map<string, string>,
  since: number,
  found: Map<string, Found>,
): Promise<void> {
  const projects = join(acc.dir, 'memory', 'projects');
  for (const project of await readdir(projects, { withFileTypes: true }).catch(() => [])) {
    if (!project.isDirectory()) continue;
    const match = /^(.*)--p2-[a-f0-9]+$/i.exec(project.name);
    const cwd = folders.get(match ? match[1] : project.name) ?? folders.get(project.name);
    const days = join(projects, project.name);
    for (const day of await readdir(days, { withFileTypes: true }).catch(() => [])) {
      if (!day.isDirectory() || !DAY_DIR.test(day.name)) continue;
      const dir = join(days, day.name);
      for (const file of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
        if (!file.isFile()) continue;
        const path = join(dir, file.name);
        const info = await stat(path).catch(() => undefined);
        if (!info?.isFile() || info.mtimeMs < since) continue;
        const memory = MEMORY_FILE.exec(file.name);
        if (memory) {
          put(found, {
            account: acc.id,
            sessionId: memory[1],
            cwd,
            projectDir: cwd ?? project.name,
            title: firstIntent(path),
            updatedAt: info.mtimeMs,
            size: info.size,
            path,
          });
        } else if (file.name === 'topics.md') {
          scanTopics(acc.id, await readFile(path, 'utf8').catch(() => ''), info.mtimeMs, info.size, cwd, project.name, found);
        }
      }
    }
  }
}

function scanTopics(
  account: string,
  text: string,
  mtimeMs: number,
  size: number,
  cwd: string | undefined,
  projectDir: string,
  found: Map<string, Found>,
): void {
  for (const part of text.split(/(?=\[session_id:)/i)) {
    const m = TOPIC_HEAD.exec(part.trim());
    if (!m) continue;
    const stamp = Date.parse(m[2].trim().replace(' ', 'T'));
    const updatedAt = Number.isNaN(stamp) ? mtimeMs : stamp;
    if (updatedAt < 1) continue;
    const body = part.slice(m[0].length).trim().split('\n').find((l) => l.trim())?.trim();
    put(found, {
      account,
      sessionId: m[1],
      cwd,
      projectDir: cwd ?? projectDir,
      title: body ? body.slice(0, 40) : undefined,
      updatedAt,
      size,
    });
  }
}

/** TRAE 事件文件里直接带真实 cwd（项目文件夹改名/删除后仍指向老路径的跳过）。 */
async function scanEvents(
  acc: { id: string; dir: string },
  eventsDir: string | undefined,
  since: number,
  found: Map<string, Found>,
): Promise<void> {
  if (!eventsDir) return;
  for (const file of await readdir(eventsDir, { withFileTypes: true }).catch(() => [])) {
    if (!file.isFile() || !EVENT_JSON.test(file.name)) continue;
    const path = join(eventsDir, file.name);
    const info = await stat(path).catch(() => undefined);
    if (!info?.isFile() || info.size > MAX_JSON || info.mtimeMs < since) continue;
    try {
      const row = JSON.parse(await readFile(path, 'utf8'));
      if (typeof row.session !== 'string' || !SESSION_ID.test(row.session)) continue;
      if (typeof row.cwd !== 'string' || !isAbsolute(row.cwd) || !existsSync(row.cwd)) continue;
      put(found, {
        account: acc.id,
        sessionId: row.session,
        cwd: row.cwd,
        updatedAt: info.mtimeMs,
        size: info.size,
      });
    } catch {
      /* 忽略无效的监控元数据 */
    }
  }
}

/** 从 session_memory JSONL 的第一条 intent 取会话标题（只读开头 8 KiB）。 */
function firstIntent(path: string): string | undefined {
  let fd: number;
  try {
    fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  } catch {
    return undefined;
  }
  try {
    const buf = Buffer.alloc(MAX_MEMORY_HEAD);
    const bytesRead = readSync(fd, buf, 0, buf.length, 0);
    for (const line of buf.toString('utf8', 0, bytesRead).split('\n')) {
      if (!line.trim()) continue;
      try {
        const row = JSON.parse(line);
        if (typeof row.intent === 'string' && row.intent.trim()) return row.intent.trim().slice(0, 40);
      } catch {
        /* 忽略半行 */
      }
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    closeSync(fd);
  }
}

/** 找该会话最新的明文 session_memory_<id>.jsonl，解析后仍须在账号目录内。 */
function bestMemoryPath(root: string, sessionId: string): string | undefined {
  const projects = join(root, 'memory', 'projects');
  let best: { path: string; mtimeMs: number } | undefined;
  for (const project of safeReadDir(projects)) {
    if (!project.isDirectory()) continue;
    const days = join(projects, project.name);
    for (const day of safeReadDir(days)) {
      if (!day.isDirectory() || !DAY_DIR.test(day.name)) continue;
      const path = join(days, day.name, `session_memory_${sessionId}.jsonl`);
      const real = safeSessionPath(root, path);
      if (!real) continue;
      try {
        const mtimeMs = statSync(real).mtimeMs;
        if (!best || mtimeMs > best.mtimeMs) best = { path: real, mtimeMs };
      } catch {
        /* 列表与读取之间消失 */
      }
    }
  }
  return best?.path;
}

function safeReadDir(path: string) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    return [];
  }
}

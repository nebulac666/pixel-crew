// Claude Code 的会话事实来源：<configDir>/projects/<encoded-cwd>/<sessionId>.jsonl
// 与 Codex 的 sessions/、WorkBuddy 的 projects/ 同口径：最近 30 天写过的会话都会进场，
// 按真实 cwd 归房间、按自定义名/自动标题命名；文件被删除即离场。
// 只读：不创建、不修改任何文件；不读取凭据或账号配置。
import { closeSync, existsSync, openSync, readFileSync, readdirSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cleanCodexDisplayName, CODEX_DISPLAY_NAME_MAX } from '../codex/rollout';

/** 与 WorkBuddy / Codex 一致：最近 30 天内修改过的会话都进场（可用 OFFICECREW_CLAUDE_DAYS 调整）。 */
export const CLAUDE_HISTORY_DAYS = Math.max(1, Number(process.env.OFFICECREW_CLAUDE_DAYS) || 30);
export const CLAUDE_HISTORY_MS = CLAUDE_HISTORY_DAYS * 24 * 3600_000;
export const PROJECTS_DIR = 'projects';
export const SESSIONS_DIR = 'sessions';

/** 每个会话头/尾各读多少字节以提取 cwd、标题、模型与统计（大文件也不阻塞）。 */
const HEAD_BYTES = 256 * 1024;
const CLAUDE_ROOM_RANK_BASE = 10_000;

export interface ClaudeSessionFile {
  sessionId: string;
  path: string;
  mtimeMs: number;
  size: number;
}

export interface ClaudeSessionMeta {
  cwd?: string;
  customTitle?: string;
  title?: string;
  model?: string;
  startedAt?: number;
  lastAt?: number;
  toolCalls: number;
  tokensIn: number;
  tokensOut: number;
  subagents: number;
  name?: string;
}

function listDir(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

/** 只取项目目录顶层 `<sessionId>.jsonl`（子智能体在 `<sessionId>/subagents/` 下，不拿来占小人）。 */
export function claudeSessionFiles(dir: string, maxAgeMs = CLAUDE_HISTORY_MS, now = Date.now()): ClaudeSessionFile[] {
  const projects = join(dir, PROJECTS_DIR);
  const out: ClaudeSessionFile[] = [];
  for (const proj of listDir(projects)) {
    const projDir = join(projects, proj);
    let names: string[];
    try {
      names = readdirSync(projDir);
    } catch {
      continue;
    }
    for (const name of names) {
      if (!name.endsWith('.jsonl')) continue;
      const path = join(projDir, name);
      try {
        const st = statSync(path);
        if (!st.isFile() || now - st.mtimeMs > maxAgeMs) continue;
        out.push({ sessionId: name.slice(0, -'.jsonl'.length), path, mtimeMs: st.mtimeMs, size: st.size });
      } catch {
        // 列表和 stat 之间消失
      }
    }
  }
  return out.sort((a, b) => b.mtimeMs - a.mtimeMs);
}

/** 当前打开中的 Claude Code 会话 id（注册表 <configDir>/sessions/<pid>.json）；历史来源让位给实时来源。 */
export function liveClaudeSessionIds(dir: string): Set<string> {
  const out = new Set<string>();
  for (const name of listDir(join(dir, SESSIONS_DIR))) {
    if (!name.endsWith('.json')) continue;
    try {
      const j = JSON.parse(readFileSync(join(dir, SESSIONS_DIR, name), 'utf8')) as Record<string, unknown>;
      const sid = str(j.sessionId);
      if (sid) out.add(sid);
    } catch {
      // 半行或正在重写
    }
  }
  return out;
}

/** `/rename` 写入的 <sessionId>/custom-title.json。 */
export function readClaudeCustomTitle(transcriptPath: string): string | undefined {
  try {
    const j = JSON.parse(readFileSync(join(transcriptPath.replace(/\.jsonl$/, ''), 'custom-title.json'), 'utf8')) as { customTitle?: unknown };
    return cleanCodexDisplayName(j.customTitle);
  } catch {
    return undefined;
  }
}

/** 与 WorkBuddy 的 custom_title || title 对齐：/rename 自定义名 > custom-title 行 > 自动标题/首条指令。 */
export function claudeDisplayName(meta: ClaudeSessionMeta | undefined, customTitleFile?: string): string | undefined {
  return cleanCodexDisplayName(customTitleFile) ?? cleanCodexDisplayName(meta?.customTitle) ?? cleanCodexDisplayName(meta?.title) ?? cleanCodexDisplayName(meta?.name);
}

function readRange(fd: number, start: number, length: number): Buffer {
  const buf = Buffer.alloc(Math.max(0, length));
  const n = length > 0 ? readSync(fd, buf, 0, length, start) : 0;
  return buf.subarray(0, n);
}

function firstUserPrompt(content: unknown): string | undefined {
  if (typeof content === 'string') return content.trim().startsWith('<') ? undefined : content;
  if (!Array.isArray(content)) return undefined;
  for (const b of content) {
    if (b && typeof b === 'object' && (b as Record<string, unknown>).type === 'text') {
      const t = str((b as Record<string, unknown>).text);
      if (t && !t.trimStart().startsWith('<')) return t;
    }
  }
  return undefined;
}

/** 只读读取一个会话文件的头尾，提取房间、标题、模型和轻量统计。 */
export function readClaudeSessionMeta(path: string): ClaudeSessionMeta {
  const meta: ClaudeSessionMeta = { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 };
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch {
    return meta;
  }
  try {
    const size = statSync(path).size;
    const chunks: string[] = [];
    const headBuf = readRange(fd, 0, Math.min(size, HEAD_BYTES));
    const headLines = headBuf.toString('utf8').split('\n');
    headLines.pop(); // 最后一行可能不完整
    chunks.push(...headLines);
    if (size > HEAD_BYTES) {
      const tailBuf = readRange(fd, size - HEAD_BYTES, HEAD_BYTES);
      const tailLines = tailBuf.toString('utf8').split('\n');
      tailLines.shift(); // 第一行可能不完整
      chunks.push(...tailLines);
    }

    const usageByMsg = new Map<string, { tin: number; tout: number }>();
    let firstPrompt: string | undefined;
    let aiTitle: string | undefined;
    let agentName: string | undefined;
    let lastPrompt: string | undefined;
    let summary: string | undefined;

    for (const line of chunks) {
      if (!line.trim()) continue;
      let d: Record<string, unknown>;
      try {
        d = JSON.parse(line) as Record<string, unknown>;
      } catch {
        continue;
      }
      if (!meta.cwd) meta.cwd = str(d.cwd);
      const ts = Date.parse(String(d.timestamp ?? ''));
      if (Number.isFinite(ts)) {
        if (meta.startedAt === undefined || ts < meta.startedAt) meta.startedAt = ts;
        if (meta.lastAt === undefined || ts > meta.lastAt) meta.lastAt = ts;
      }
      switch (d.type) {
        case 'custom-title':
          meta.customTitle = str(d.customTitle) ?? meta.customTitle;
          break;
        case 'ai-title':
          aiTitle = str(d.aiTitle) ?? aiTitle;
          break;
        case 'agent-name':
          agentName = str(d.agentName) ?? agentName;
          break;
        case 'last-prompt':
          lastPrompt = str(d.lastPrompt) ?? lastPrompt;
          break;
        case 'summary':
          summary = str(d.summary) ?? summary;
          break;
        case 'user':
          firstPrompt ??= firstUserPrompt((d.message as Record<string, unknown> | undefined)?.content);
          break;
        case 'assistant': {
          const m = (d.message ?? {}) as Record<string, unknown>;
          if (meta.model === undefined) meta.model = str(m.model);
          const u = (m.usage ?? {}) as Record<string, unknown>;
          const tin = (Number(u.input_tokens) || 0) + (Number(u.cache_read_input_tokens) || 0) + (Number(u.cache_creation_input_tokens) || 0);
          const tout = Number(u.output_tokens) || 0;
          if (tin || tout) {
            const id = str(m.id) ?? str(d.requestId) ?? str(d.uuid) ?? `x${usageByMsg.size}`;
            const prev = usageByMsg.get(id) ?? { tin: 0, tout: 0 };
            usageByMsg.set(id, { tin: Math.max(tin, prev.tin), tout: Math.max(tout, prev.tout) });
          }
          const blocks = Array.isArray(m.content) ? (m.content as Array<Record<string, unknown>>) : [];
          for (const b of blocks) {
            if (b?.type !== 'tool_use') continue;
            meta.toolCalls++;
            if (b.name === 'Agent' || b.name === 'Task') meta.subagents++;
          }
          break;
        }
        default:
          break;
      }
    }
    for (const { tin, tout } of usageByMsg.values()) {
      meta.tokensIn += tin;
      meta.tokensOut += tout;
    }
    meta.title = cleanCodexDisplayName(meta.customTitle) ?? cleanCodexDisplayName(aiTitle) ?? cleanCodexDisplayName(agentName)
      ?? cleanCodexDisplayName(summary) ?? cleanCodexDisplayName(lastPrompt) ?? cleanCodexDisplayName(firstPrompt);
    return meta;
  } catch {
    return meta;
  } finally {
    closeSync(fd);
  }
}

const metaCache = new Map<string, { size: number; mtimeMs: number; meta: ClaudeSessionMeta }>();

/** 带 stat 缓存的头尾读取：文件没变就不重复解析。 */
export function readClaudeSessionMetaCached(path: string): ClaudeSessionMeta | undefined {
  try {
    const st = statSync(path);
    const hit = metaCache.get(path);
    if (hit && hit.size === st.size && hit.mtimeMs === st.mtimeMs) return hit.meta;
    const meta = readClaudeSessionMeta(path);
    metaCache.set(path, { size: st.size, mtimeMs: st.mtimeMs, meta });
    if (metaCache.size > 512) metaCache.delete(metaCache.keys().next().value!);
    return meta;
  } catch {
    metaCache.delete(path);
    return undefined;
  }
}

/** 清空元数据缓存（测试或强制刷新）。 */
export function invalidateClaudeMetaCache(): void {
  metaCache.clear();
}

/** Claude 房间（按真实 cwd）的固定顺序：独立于 WorkBuddy/Codex 的项目序号，按路径排序，避免冲突。 */
export function claudeRoomRanks(dir: string, maxAgeMs = CLAUDE_HISTORY_MS, now = Date.now()): Map<string, number> {
  const cwds = new Set<string>();
  for (const f of claudeSessionFiles(dir, maxAgeMs, now)) {
    const cwd = readClaudeSessionMetaCached(f.path)?.cwd;
    if (cwd) cwds.add(cwd);
  }
  const out = new Map<string, number>();
  [...cwds].sort((a, b) => a.localeCompare(b)).forEach((cwd, i) => out.set(cwd, CLAUDE_ROOM_RANK_BASE + i));
  return out;
}

/** 会话文件是否已不存在（删除/归档 = 立即离场）。 */
export function claudeSessionExists(path: string): boolean {
  return existsSync(path);
}

export { CODEX_DISPLAY_NAME_MAX };

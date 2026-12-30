// TRAE CN / 豆包工作 / DeepSeek / Cursor 的统一用量扫描（与 WorkBuddy / Codex / Claude 同口径）。
// 只读本机真实落盘文件：按单次请求处理的总 token（含缓存命中）逐条求和；按本地自然日归桶；
// 工作时长按相邻真实活动间隔 <= 30 分钟累计；房间按真实 cwd 汇总该目录下**全部历史会话**
// （含已删除/归档），而不是只看当前在场的小人。
// 读不到 token 字段的工具（例如 TRAE 的会话原文在加密库里）就保持 0，绝不估算或编造。
import { constants, createReadStream, existsSync, readFileSync, statSync, watch, type FSWatcher } from 'node:fs';
import { open, readdir, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { createInterface } from 'node:readline';
import { inflateSync, zstdDecompressSync } from 'node:zlib';
import type { AgentStats } from '../../shared/types';
import { dayKey, splitDayMs, WORK_GAP_MS, type UsageScan } from './token-usage';
import { HARD_SYSTEM_MARKERS } from './workbuddy/transcript';
import { decodeCursorProjectSlug } from './cursor-sessions';
import { decodeDeepseekSlug } from './deepseek-sessions';

const POLL_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
const MAX_FILE_BYTES = 64 * 1024 * 1024;
const CHANGE_NOTIFY_MS = 200;
const CACHE_KEY = 'desktop-usage';

export type DesktopProvider = 'trae' | 'doubao' | 'deepseek' | 'cursor';

export interface DesktopUsageOptions {
  traeDir?: string;
  traeWorkspaces?: string;
  traeEvents?: string;
  doubaoDir?: string;
  deepseekDir?: string;
  cursorDir?: string;
  home?: string;
  now?: number;
}

export interface DesktopUsageDirs {
  traeDir?: string;
  traeWorkspaces?: string;
  traeEvents?: string;
  doubaoDir?: string;
  deepseekDir?: string;
  cursorDir?: string;
}

/** 四家工具的默认会话根目录（与 sources/desktop-dirs.ts、tool-paths.ts 同源）。 */
export function defaultDesktopUsageDirs(
  env: NodeJS.ProcessEnv = process.env,
  home = env.HOME || env.USERPROFILE || homedir(),
): DesktopUsageDirs {
  const support = process.platform === 'darwin'
    ? join(home, 'Library', 'Application Support')
    : process.env.XDG_CONFIG_HOME || join(home, '.config');
  return {
    traeDir: env.OFFICECREW_TRAE_DIR || join(home, '.trae-cn'),
    traeWorkspaces: env.OFFICECREW_TRAE_WORKSPACES || join(support, 'Trae CN', 'User', 'workspaceStorage'),
    traeEvents: env.OFFICECREW_TRAE_EVENTS || join(home, '.officecrew', 'trae-events'),
    doubaoDir: env.OFFICECREW_DOUBAO_DIR || join(support, 'Doubao'),
    deepseekDir: env.OFFICECREW_DEEPSEEK_DIR || join(home, '.dsh'),
    cursorDir: env.OFFICECREW_CURSOR_DIR || join(home, '.cursor'),
  };
}

interface ParsedLine {
  ts: number;
  tokens: number;
  input: number;
  output: number;
  toolCalls: number;
  subagents: number;
  cwd?: string;
  /** 会话里记录的真实模型名。 */
  model?: string;
  /** 是否真实消息/工具活动（用于工作时长，系统注入不算）。 */
  real: boolean;
}

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function rec(v: unknown): Record<string, unknown> | undefined {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined;
}

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

function timeOf(raw: unknown): number {
  if (typeof raw === 'number') return raw > 1e11 ? raw : raw > 1e9 ? raw * 1000 : 0;
  if (typeof raw === 'string') {
    if (/^\d{10,}$/.test(raw)) return timeOf(Number(raw));
    const t = Date.parse(raw);
    return Number.isFinite(t) ? t : 0;
  }
  return 0;
}

/**
 * 单次请求处理的总 token（含缓存命中，绝不重复计）。
 *
 * 两家口径不同，不能一律把缓存字段加到 input 上：
 * - DeepSeek（`prompt_tokens = prompt_cache_hit_tokens + prompt_cache_miss_tokens`，
 *   `total_tokens = prompt_tokens + completion_tokens`）与火山方舟/豆包工作
 *   （`input_tokens` 已含缓存读取，缓存字段是明细不是额外累加项）：input 已含缓存命中，
 *   直接取官方 total（或在缺 total 时取 input + output），不能再加 cacheRead。
 * - Cursor 定价条款定义「总 token 数 = 输入 + 输出 + 缓存读 + 缓存写」，
 *   分项相加；与 Claude Code 一样把缓存字段计入 input。
 */
function usageOf(raw: unknown, provider: DesktopProvider): { tokens: number; input: number; output: number } {
  const u = rec(raw);
  if (!u) return { tokens: 0, input: 0, output: 0 };
  const input = num(u.input_tokens ?? u.inputTokens ?? u.prompt_tokens ?? u.promptTokens);
  const output = num(u.output_tokens ?? u.outputTokens ?? u.completion_tokens ?? u.completionTokens);
  const cacheRead = num(u.cache_read_input_tokens ?? u.cacheReadInputTokens ?? u.cacheReadTokens ?? u.cached_tokens ?? u.cacheReadTokens);
  const cacheCreation = num(u.cache_creation_input_tokens ?? u.cacheCreationInputTokens ?? u.cacheCreationTokens);
  const total = num(u.total_tokens ?? u.totalTokens ?? u.total ?? u.tokens);
  if (provider === 'deepseek' || provider === 'doubao' || provider === 'trae') {
    return { tokens: total || input + output, input, output };
  }
  const parts = input + output + cacheRead + cacheCreation;
  return { tokens: Math.max(total, parts), input: input + cacheRead + cacheCreation, output };
}

// 与 WorkBuddy / Codex / Claude 共用同一组硬系统标记，只多兼容桌面工具常见的 <system-reminder>。
const SYSTEM_MARKERS = [...HARD_SYSTEM_MARKERS, '<system-reminder'];

/** 与 Claude / Codex 一致：识别调用子智能体的工具（Agent / Task / spawn_agent）。 */
function isSubagentTool(name: unknown): boolean {
  return name === 'Agent' || name === 'Task' || name === 'spawn_agent' || name === 'task';
}

/** 统一统计工具调用与子智能体启动次数，避免数组与块结构重复计数。 */
function toolSummary(d: Record<string, unknown>): { toolCalls: number; subagents: number } {
  let toolCalls = 0;
  let subagents = 0;
  for (const key of ['tool_calls', 'toolCalls', 'tool_uses', 'toolUses'] as const) {
    const v = d[key];
    if (Array.isArray(v)) {
      toolCalls += v.length;
      for (const item of v) {
        const o = rec(item);
        if (isSubagentTool(o?.name ?? rec(o?.function)?.name)) subagents++;
      }
    } else toolCalls += num(v);
  }
  const msg = rec(d.message);
  const blocks = Array.isArray(d.content) ? d.content : Array.isArray(msg?.content) ? msg!.content : [];
  for (const item of blocks) {
    const o = rec(item);
    if (o?.type === 'tool_use' || o?.type === 'function_call') {
      toolCalls++;
      if (isSubagentTool(o.name)) subagents++;
    }
  }
  if (!toolCalls && (d.type === 'tool_use' || d.type === 'function_call' || d.tool_call)) {
    toolCalls = 1;
    if (isSubagentTool(d.name)) subagents++;
  }
  if (d.type === 'subagent' || d.type === 'sub_agent') subagents++;
  subagents += num(d.subagents ?? d.subagentsStarted);
  return { toolCalls, subagents };
}

function parseLine(line: string, provider: DesktopProvider): ParsedLine | undefined {
  if (!line.trim()) return undefined;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const ts = timeOf(d.timestamp ?? d.ts ?? d.time ?? d.created_at ?? d.createdAt ?? d.at);
  const u = usageOf(d.usage ?? d.token_usage ?? d.tokenUsage ?? d.metrics ?? d, provider);
  const role = str(d.role) ?? str(d.type) ?? '';
  const rawText = d.message ?? d.content ?? d.text;
  const text = typeof rawText === 'string' ? rawText : JSON.stringify(rawText ?? '');
  const hasText = text.length > 2 && text !== '""' && text !== '{}' && text !== '[]';
  const system = SYSTEM_MARKERS.some((m) => text.includes(m) || line.includes(m));
  const { toolCalls, subagents } = toolSummary(d);
  const cwd = str(d.cwd);
  const model = str(d.model ?? d.model_name ?? d.modelName ?? rec(d.message)?.model);
  const real = !system && (!!u.tokens || !!toolCalls || role === 'user' || role === 'assistant' || hasText);
  return { ts, tokens: u.tokens, input: u.input, output: u.output, toolCalls, subagents, cwd: cwd && isAbsolute(cwd) ? cwd : undefined, model, real };
}

async function* filesUnder(root: string, match: (p: string, name: string) => boolean): AsyncGenerator<string> {
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop()!;
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile() && match(p, e.name)) yield p;
    }
  }
}

async function eachLine(path: string, onLine: (line: string) => void): Promise<void> {
  let stat;
  try {
    stat = await import('node:fs/promises').then((m) => m.stat(path));
    if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return;
  } catch {
    return;
  }
  if (path.endsWith('.zstd') || path.endsWith('.zst')) {
    try {
      const buf = zstdDecompressSync(readFileSync(path));
      for (const line of buf.toString('utf8').split('\n')) onLine(line);
    } catch {
      // 不是 zstd 或文件正在写：跳过，不打断其他会话。
    }
    return;
  }
  if (path.endsWith('.gz')) {
    try {
      const buf = inflateSync(readFileSync(path));
      for (const line of buf.toString('utf8').split('\n')) onLine(line);
    } catch {
      return;
    }
    return;
  }
  const rl = createInterface({ input: createReadStream(path, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const line of rl) onLine(line);
}

function emptyScan(now: number): UsageScan {
  return {
    at: now, files: 0, days: new Map(), bySession: new Map(), byCwd: new Map(),
    statsBySession: new Map(), workBySession: new Map(), workByCwd: new Map(),
    subBySession: new Map(), subWorkBySession: new Map(), modelBySession: new Map(),
  };
}

/** 读取 TRAE 的 workspaceStorage：workspace 目录 hash -> 真实 cwd（与 LocalDesktopSource.traeSessions 一致）。 */
async function traeWorkspaceFolders(workspaceStorage?: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!workspaceStorage) return out;
  for (const entry of await readdir(workspaceStorage, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory()) continue;
    try {
      const { folder } = JSON.parse(await readFile(join(workspaceStorage, entry.name, 'workspace.json'), 'utf8'));
      if (typeof folder !== 'string') continue;
      const url = new URL(folder);
      const cwd = decodeURIComponent(url.pathname);
      if (isAbsolute(cwd) && existsSync(cwd)) out.set(cwd.replace(/[^a-zA-Z0-9]/g, '-'), cwd);
    } catch { /* 只有带明确本地文件夹的工作区条目才算。 */ }
  }
  return out;
}

/** 读取 TRAE 命令执行留下的 cwd 与时间戳（会话原文加密，这是可读的真实活动证据）。 */
async function traeCommandEvents(
  root: string,
  onEvent: (ts: number, cwd: string | undefined) => void,
): Promise<number> {
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  let files = 0;
  for (const dir of entries) {
    if (!dir.isDirectory()) continue;
    const file = join(root, dir.name, 'execution.json');
    const info = await import('node:fs/promises').then((m) => m.stat(file).catch(() => undefined));
    if (!info?.isFile() || info.size > 64 * 1024) continue;
    files++;
    try {
      const row = JSON.parse(await readFile(file, 'utf8')) as { cwd?: unknown; status?: unknown };
      let cwd = typeof row.cwd === 'string' && isAbsolute(row.cwd) && existsSync(row.cwd) ? row.cwd : undefined;
      if (!cwd) {
        // 命令输出里可能带 cwd 字段，继续尝试读同目录的纪要文件（很小）。
        for (const f of await readdir(join(root, dir.name)).catch(() => [])) {
          if (!f.endsWith('.json')) continue;
          try {
            const s = str((JSON.parse(await readFile(join(root, dir.name, f), 'utf8')) as Record<string, unknown>).cwd);
            if (s && isAbsolute(s) && existsSync(s)) { cwd = s; break; }
          } catch { /* 忽略非 JSON 的纪要 */ }
        }
      }
      onEvent(info.mtimeMs, cwd);
    } catch { /* 忽略半行或无效 JSON */ }
  }
  return files;
}

/**
 * 按 5 分钟缓存扫描一家桌面工具的真实会话文件，返回与 token-usage.ts 同结构的 UsageScan。
 * 规则与 WorkBuddy / Codex / Claude 完全一致，区别只在各自文件落盘格式。
 */
export async function scanDesktopUsage(
  provider: DesktopProvider,
  opts: DesktopUsageOptions = {},
  now = opts.now ?? Date.now(),
): Promise<UsageScan> {
  const roots: Record<DesktopProvider, string | undefined> = {
    trae: opts.traeDir,
    doubao: opts.doubaoDir,
    deepseek: opts.deepseekDir,
    cursor: opts.cursorDir,
  };
  const root = roots[provider];
  if (!root || !existsSync(root)) return emptyScan(now);
  const key = `${CACHE_KEY}|${provider}|${root}|${dayKey(now)}`;
  const hit = scanCache.get(key);
  if (hit && Math.abs(now - hit.at) < POLL_MS) return hit;

  const scan = emptyScan(now);
  const { days, bySession, byCwd, workBySession, workByCwd, statsBySession, subBySession, subWorkBySession, modelBySession } = scan;
  const bump = (map: Map<string, Map<string, number>>, k: string, day: string, v: number) => {
    let perDay = map.get(k);
    if (!perDay) { perDay = new Map(); map.set(k, perDay); }
    perDay.set(day, (perDay.get(day) ?? 0) + v);
  };
  const statsOf = (sid: string): AgentStats => {
    let s = statsBySession.get(sid);
    if (!s) { s = { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 }; statsBySession.set(sid, s); }
    return s;
  };
  const add = (sid: string | undefined, cwd: string | undefined, ts: number, tokens: number, input: number, output: number, toolCalls: number, subagents: number, isSub = false) => {
    // 无时间戳的行不能归到 1970-01-01 并混进「历史总量」，与前 3 家保持一致。
    if (!ts || !Number.isFinite(ts)) return;
    const day = dayKey(ts);
    if (tokens) days.set(day, (days.get(day) ?? 0) + tokens);
    if (sid) {
      const s = statsOf(sid);
      s.toolCalls += toolCalls;
      s.subagents += subagents;
      s.tokensIn += input;
      s.tokensOut += output;
      if (tokens) {
        bump(bySession, sid, day, tokens);
        if (isSub) bump(subBySession, sid, day, tokens);
      }
    }
    if (cwd && tokens) bump(byCwd, cwd, day, tokens);
  };
  const addWork = (sid: string | undefined, cwd: string | undefined, events: number[], isSub = false) => {
    if (!sid || !cwd || events.length < 2) return;
    events.sort((a, b) => a - b);
    for (let i = 1; i < events.length; i++) {
      const gap = events[i] - events[i - 1];
      if (gap <= 0 || gap > WORK_GAP_MS) continue;
      splitDayMs(events[i - 1], events[i], (day, ms) => {
        // 与 scanUsage 一致：父会话总量含子智能体工时，subWorkBySession 单独记录子工时以供拆分。
        bump(workBySession, sid, day, ms);
        bump(workByCwd, cwd, day, ms);
        if (isSub) bump(subWorkBySession, sid, day, ms);
      });
    }
  };

  const home = opts.home ?? homedir();
  // 统一为每个会话文件建立 (sessionId, cwd, events) 收集器，逐行解析后统一归桶。
  const sessionCwd = new Map<string, string>();
  const sessionEvents = new Map<string, number[]>();
  /** 子智能体事件单独记录，用于父会话的「调用的子智能体」工时拆分。 */
  const subEvents = new Map<string, number[]>();
  const push = (map: Map<string, number[]>, sid: string, ts: number) => {
    if (!ts || !Number.isFinite(ts)) return;
    let arr = map.get(sid);
    if (!arr) { arr = []; map.set(sid, arr); }
    arr.push(ts);
  };
  const collect = async (p: string, sid: string, cwd: string | undefined, seen: Set<string>, isSub = false) => {
    if (seen.has(p)) return;
    seen.add(p);
    scan.files++;
    sessionCwd.set(sid, cwd ?? sessionCwd.get(sid) ?? '');
    const events: number[] = [];
    try {
      await eachLine(p, (line) => {
        const row = parseLine(line, provider);
        if (!row) return;
        if (!cwd && row.cwd && isAbsolute(row.cwd)) {
          cwd = row.cwd;
          sessionCwd.set(sid, cwd);
        }
        if (row.ts && row.real) events.push(row.ts);
        if (row.model) modelBySession.set(sid, row.model);
        add(sid, cwd, row.ts, row.tokens, row.input, row.output, row.toolCalls, row.subagents, isSub);
      });
    } catch { /* 单个文件读不动时跳过 */ }
    // 与 WorkBuddy / Codex / Claude 一致：父总工时 = 主文件真实活动间隔 + 子文件真实活动间隔，
    // 子工时 = 子文件真实活动间隔；只有整份主文件没有时间戳时才退回 mtime 单点，不把 mtime 混进工时间隔。
    if (isSub) {
      for (const ts of events) push(subEvents, sid, ts);
    } else if (events.length) {
      for (const ts of events) push(sessionEvents, sid, ts);
    } else {
      try {
        push(sessionEvents, sid, statSync(p).mtimeMs);
      } catch { /* 文件在读完到取 mtime 之间被删除：跳过这一个单点 */ }
    }
  };
  const seen = new Set<string>();

  if (provider === 'cursor') {
    for (const proj of await readdir(join(root, 'projects'), { withFileTypes: true }).catch(() => [])) {
      if (!proj.isDirectory()) continue;
      const cwd = decodeCursorProjectSlug(proj.name, home);
      const transcripts = join(root, 'projects', proj.name, 'agent-transcripts');
      for (const dir of await readdir(transcripts, { withFileTypes: true }).catch(() => [])) {
        if (!dir.isDirectory()) continue;
        const file = join(transcripts, dir.name, `${dir.name}.jsonl`);
        if (!existsSync(file)) continue;
        await collect(file, dir.name, cwd, seen);
      }
    }
  } else if (provider === 'deepseek') {
    const cacheDir = join(root, 'storages', 'session_projcache', 'sessions');
    const cwdOf = new Map<string, string>();
    for (const entry of await readdir(cacheDir, { withFileTypes: true }).catch(() => [])) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      try {
        const rec = JSON.parse(await readFile(join(cacheDir, entry.name), 'utf8')) as { record?: { identity?: { cwd?: unknown } } };
        const cwd = rec.record?.identity?.cwd;
        if (typeof cwd === 'string' && isAbsolute(cwd) && existsSync(cwd)) cwdOf.set(entry.name.slice(0, -5), cwd);
      } catch { /* 忽略 */ }
    }
    for (const slug of await readdir(join(root, 'sessions'), { withFileTypes: true }).catch(() => [])) {
      if (!slug.isDirectory()) continue;
      const slugCwd = decodeDeepseekSlug(slug.name);
      const slugDir = join(root, 'sessions', slug.name);
      for (const entry of await readdir(slugDir, { withFileTypes: true }).catch(() => [])) {
        if (!entry.isDirectory()) continue;
        const cwd = cwdOf.get(entry.name) ?? slugCwd;
        for (const file of await readdir(join(slugDir, entry.name)).catch(() => [])) {
          if (!/^session(?:\.v\d+)?\.jsonl(?:\.zstd)?$/i.test(file)) continue;
          await collect(join(slugDir, entry.name, file), entry.name, cwd, seen);
        }
      }
    }
  } else if (provider === 'doubao') {
    const { projects } = await doubaoProjects(root);
    const profiles = await readdir(root, { withFileTypes: true }).catch(() => []);
    for (const profile of profiles) {
      if (!profile.isDirectory() || !/^(Default|Profile \d+)$/.test(profile.name)) continue;
      const sessionsDir = join(root, profile.name, '.doubaowork', 'agent_mode', 'workspace', '.sessions');
      for (const entry of await readdir(sessionsDir, { withFileTypes: true }).catch(() => [])) {
        if (!entry.isDirectory() || !/^\d{15,20}$/.test(entry.name)) continue;
        const project = projects.get(entry.name);
        const cwd = project ? join(root, 'projects', project) : root;
        const agentsDir = join(sessionsDir, entry.name, 'agents');
        const agentDirs = (await readdir(agentsDir, { withFileTypes: true }).catch(() => []))
          .filter((a) => a.isDirectory())
          .map((a) => a.name)
          .sort();
        // 豆包一个会话目录下有主 agent 和子 agent 各自的 trajectory：主 agent 优先叫 main，
        // 否则取最早创建的那个目录；其余都按父会话启动的子智能体计入 subBySession / subWorkBySession。
        const mainDir = agentDirs.find((n) => /^main(?:[_-]|$)/i.test(n)) ?? agentDirs[0];
        for (const agent of agentDirs) {
          const file = join(agentsDir, agent, 'system', 'trajectory.jsonl');
          if (!existsSync(file)) continue;
          const isSub = agent !== mainDir;
          if (isSub) statsOf(entry.name).subagents++;
          await collect(file, entry.name, cwd, seen, isSub);
        }
      }
    }
  } else if (provider === 'trae') {
    const folders = await traeWorkspaceFolders(opts.traeWorkspaces);
    const projects = join(root, 'memory', 'projects');
    for (const proj of await readdir(projects, { withFileTypes: true }).catch(() => [])) {
      if (!proj.isDirectory()) continue;
      const m = /^(.*)--p2-[a-f0-9]+$/i.exec(proj.name);
      const cwd = m ? folders.get(m[1]) : undefined;
      if (!cwd || !existsSync(cwd)) continue;
      const projDir = join(projects, proj.name);
      for (const day of await readdir(projDir, { withFileTypes: true }).catch(() => [])) {
        if (!day.isDirectory() || !/^\d{8}$/.test(day.name)) continue;
        const dayDir = join(projDir, day.name);
        for (const file of await readdir(dayDir, { withFileTypes: true }).catch(() => [])) {
          const id = /^session_memory_([a-f0-9]+)\.jsonl$/i.exec(file.name)?.[1];
          if (id && file.isFile()) await collect(join(dayDir, file.name), id, cwd, seen);
        }
      }
    }
    // TRAE 的会话原文在加密库里：command-execution 与 hook 事件提供真实活动与 cwd。
    const agentDir = opts.traeWorkspaces ? join(opts.traeWorkspaces, '..', '..', 'ModularData', 'ai-agent') : undefined;
    if (agentDir) {
      const byCwdEvents = new Map<string, number[]>();
      await traeCommandEvents(join(agentDir, 'command-execution'), (ts, cwd) => {
        if (!cwd || ts < now - DAY_MS * 90) return;
        let arr = byCwdEvents.get(cwd);
        if (!arr) { arr = []; byCwdEvents.set(cwd, arr); }
        arr.push(ts);
      });
      // 命令输出没有 sessionId：按 cwd 记入房间工作时长，不把无主 token 加到任何小人。
      for (const [cwd, events] of byCwdEvents) {
        events.sort((a, b) => a - b);
        for (let i = 1; i < events.length; i++) {
          const gap = events[i] - events[i - 1];
          if (gap <= 0 || gap > WORK_GAP_MS) continue;
          splitDayMs(events[i - 1], events[i], (day, ms) => bump(workByCwd, cwd, day, ms));
        }
      }
    }
    if (opts.traeEvents) {
      for (const entry of await readdir(opts.traeEvents, { withFileTypes: true }).catch(() => [])) {
        if (!entry.isFile() || !/^[a-f0-9]{64}\.json$/.test(entry.name)) continue;
        const path = join(opts.traeEvents, entry.name);
        const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW).catch(() => undefined);
        if (!handle) continue;
        try {
          const info = await handle.stat();
          if (!info.isFile() || info.size > 8192) continue;
          const row = JSON.parse(await handle.readFile('utf8')) as { session?: unknown; cwd?: unknown };
          const sid = str(row.session);
          const cwd = str(row.cwd);
          if (sid && cwd && isAbsolute(cwd) && existsSync(cwd)) {
            sessionCwd.set(sid, cwd);
            push(sessionEvents, sid, info.mtimeMs);
            statsOf(sid);
          }
        } catch { /* 忽略无效事件 */ }
        finally { await handle.close(); }
      }
    }
  }

  // 主 agent 的工作事件：按 30 分钟间隔累计（与前三家按文件分别累计一致）。
  for (const [sid, events] of sessionEvents) {
    const cwd = sessionCwd.get(sid);
    if (cwd) addWork(sid, cwd, events);
  }
  // 子智能体单独的工作时长：父会话「调用的子智能体」工时 = 子智能体自身文件的真实活动间隔之和。
  for (const [sid, events] of subEvents) {
    const cwd = sessionCwd.get(sid);
    if (cwd) addWork(sid, cwd, events, true);
  }
  scanCache.set(key, scan);
  if (scanCache.size > 64) scanCache.delete(scanCache.keys().next().value!);
  return scan;
}

/** 豆包 IndexedDB WAL 里的 会话 id -> 项目名（房间与 LocalDesktopSource.doubaoEvents 一致）。 */
async function doubaoProjects(root: string): Promise<{ titles: Map<string, string>; projects: Map<string, string> }> {
  const titles = new Map<string, string>();
  const projects = new Map<string, string>();
  const idMark = Buffer.from('conversation_id"\x11', 'latin1');
  const projMark = Buffer.from('projectId"\x11', 'latin1');
  const nameMark = Buffer.from('"\x04name', 'latin1');
  const schema = Buffer.from('conversation-list-data-project-v4', 'latin1');
  const nameNear = (buf: Buffer, at: number): string | undefined => {
    const i = buf.indexOf(nameMark, at);
    if (i === -1 || i - at > 400) return undefined;
    for (let skip = 1; skip < 4; skip++) {
      const len = buf[i + nameMark.length + skip];
      if (!len || len < 2 || len > 120) continue;
      const start = i + nameMark.length + skip + 1;
      if (start + len > buf.length) continue;
      const text = len % 2 === 0 ? buf.toString('utf16le', start, start + len).trim() : '';
      if (text && !/[\u0000-\u001f\ufffd]/.test(text)) return text;
    }
    return undefined;
  };
  for (const profile of await readdir(root, { withFileTypes: true }).catch(() => [])) {
    if (!profile.isDirectory() || !/^(Default|Profile \d+)$/.test(profile.name)) continue;
    const dir = join(root, profile.name, 'IndexedDB', 'chrome_doubaowork-chat_0.indexeddb.leveldb');
    for (const name of await readdir(dir).catch(() => [])) {
      if (!name.endsWith('.log')) continue;
      const buf = await readFile(join(dir, name)).catch(() => undefined);
      if (!buf || buf.length > 16 * 1024 * 1024) continue;
      for (let at = buf.indexOf(schema); at !== -1; at = buf.indexOf(schema, at + 1)) {
        const next = buf.indexOf(schema, at + schema.length);
        const record = buf.subarray(at, next === -1 ? buf.length : next);
        const marks: Array<{ at: number; project?: string; conversation?: string }> = [];
        for (let i = record.indexOf(projMark); i !== -1; i = record.indexOf(projMark, i + 1)) marks.push({ at: i, project: nameNear(record, i + projMark.length) });
        for (let i = record.indexOf(idMark); i !== -1; i = record.indexOf(idMark, i + 1)) {
          const id = record.toString('latin1', i + idMark.length, i + idMark.length + 17);
          if (/^\d{17}$/.test(id)) marks.push({ at: i, conversation: id });
        }
        marks.sort((a, b) => a.at - b.at);
        let current: string | undefined;
        for (const mark of marks) {
          if (mark.project) current = mark.project;
          else if (mark.conversation && current) projects.set(mark.conversation, current);
        }
      }
      for (let at = buf.indexOf(idMark); at !== -1; at = buf.indexOf(idMark, at + 1)) {
        const id = buf.toString('latin1', at + idMark.length, at + idMark.length + 17);
        if (/^\d{17}$/.test(id)) {
          const title = nameNear(buf, at + idMark.length);
          if (title) titles.set(id, title);
        }
      }
    }
  }
  return { titles, projects };
}

const scanCache = new Map<string, UsageScan>();

/** 会话文件变化时作废缓存（由各来源的 fs.watch 调用）。 */
export function invalidateDesktopUsageCache(): void {
  scanCache.clear();
}

/** 监听四家的数据目录，变化后触发用量与会话同步（与 Codex/Claude 的 watch 加速器一致）。 */
export function watchDesktopUsage(opts: DesktopUsageOptions, onChange: () => void): () => void {
  const watchers: FSWatcher[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const notify = () => {
    invalidateDesktopUsageCache();
    if (timer) return;
    timer = setTimeout(() => { timer = undefined; onChange(); }, CHANGE_NOTIFY_MS);
    timer.unref?.();
  };
  const add = (dir: string | undefined, recursive = false) => {
    if (!dir || !existsSync(dir)) return;
    try {
      const w = watch(dir, { persistent: false, recursive }, notify);
      w.on('error', () => w.close());
      watchers.push(w);
    } catch {
      if (recursive) add(dir, false);
    }
  };
  add(opts.cursorDir ? join(opts.cursorDir, 'projects') : undefined, true);
  add(opts.deepseekDir ? join(opts.deepseekDir, 'sessions') : undefined, true);
  add(opts.traeDir ? join(opts.traeDir, 'memory', 'projects') : undefined, true);
  add(opts.traeEvents);
  add(opts.doubaoDir);
  return () => {
    if (timer) clearTimeout(timer);
    for (const w of watchers) w.close();
  };
}

// 从本机 WorkBuddy / Codex / Claude 的会话 JSONL 统计 token 消耗（当天 / 近 7 天 / 近 30 天）。
// 只读本地日志：WorkBuddy 取 providerData.usage.totalTokens（每次 LLM 请求一条 =
// 本轮 inputTokens + outputTokens，含缓存命中的上下文读取），Codex 取
// payload.type='token_count' 的 info.last_token_usage.total_tokens（每次请求一条），
// Claude 取 type='assistant' 的 message.usage（input + output + cache_read + cache_creation，
// 按 message.id 去重避免流式多行重复计数）。
// 三者都是「单次请求处理的总 token」，逐条求和才是历史实际处理量；按本地自然日归桶。
// 记录中的 cwd 用于按工作空间目录汇总房间用量（含已删除/归档会话）。
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import type { AccountUsage, AgentStats } from '../../shared/types';
import type { AccountsService } from '../accounts/service';
import { errMsg, log } from '../log';
import { readCodexMetadata } from './codex/files';
import { metaFromLine } from './codex/rollout';
import { defaultDesktopUsageDirs, scanDesktopUsage, type DesktopProvider } from './desktop-usage';
import { contentText, isSystemNotice } from './workbuddy/transcript';

const POLL_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
/** 相邻真实活动间隔超过这个时长视为空闲，不计入工作时长（覆盖长命令但不算跨会话发呆）。 */
export const WORK_GAP_MS = 30 * 60_000;

export interface TokenTotals {
  day: number;
  week: number;
  month: number;
}

interface AccountEntryLike {
  id: string;
  dir: string;
  provider?: string;
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function todayKey(): string {
  return dayKey(Date.now());
}

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + delta).getTime());
}

function sumWindow(days: Map<string, number>, today: string, count: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) total += days.get(shiftDay(today, -i)) ?? 0;
  return total;
}

async function* jsonlFiles(root: string): AsyncGenerator<string> {
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop()!;
    let entries;
    try {
      entries = await readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile() && e.name.endsWith('.jsonl')) yield p;
    }
  }
}

async function eachLine(path: string, onLine: (line: string) => void): Promise<void> {
  const rl = createInterface({ input: createReadStream(path, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const line of rl) onLine(line);
}

export type UsageFormat = 'workbuddy' | 'codex' | 'claude';

/** 一次只读扫描的结果（5 分钟内复用，调用方不得修改其中的 Map）。 */
export interface UsageScan {
  /** 扫描时刻（epoch ms）。 */
  at: number;
  /** 扫描到的 .jsonl 文件数。 */
  files: number;
  /** 本地自然日 -> tokens（全部会话之和）。 */
  days: Map<string, number>;
  /** sessionId（WorkBuddy sessionId / Codex thread_id）-> 本地自然日 -> tokens。 */
  bySession: Map<string, Map<string, number>>;
  /** 工作空间 cwd -> 本地自然日 -> tokens（该目录下全部会话，含已删除/归档）。 */
  byCwd: Map<string, Map<string, number>>;
  /** 会话（小人）详情统计：工具调用、输入/输出 token、子智能体数。 */
  statsBySession: Map<string, AgentStats>;
  /** 工作时长（毫秒）：sessionId -> 本地自然日 -> ms。 */
  workBySession: Map<string, Map<string, number>>;
  /** 工作时长（毫秒）：cwd -> 本地自然日 -> ms（该目录下全部历史会话）。 */
  workByCwd: Map<string, Map<string, number>>;
  /** 子智能体的 token：父 sessionId -> 本地自然日 -> tokens（本人 = bySession - subBySession）。 */
  subBySession: Map<string, Map<string, number>>;
  /** 子智能体的工作时长（毫秒）：父 sessionId -> 本地自然日 -> ms。 */
  subWorkBySession: Map<string, Map<string, number>>;
  /** 会话文件里出现的真实模型名（桌面四家来源用于详情「模型」）。 */
  modelBySession: Map<string, string>;
}

/** 把 [from, to] 的工作时长按本地自然日边界拆开归桶。 */
export function splitDayMs(from: number, to: number, add: (day: string, ms: number) => void): void {
  let cur = from;
  for (let i = 0; i < 400 && cur < to; i++) {
    const d = new Date(cur);
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    const end = Math.min(to, next);
    add(dayKey(cur), end - cur);
    cur = end;
  }
}

const ROLLOUT_ID = /^rollout-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-([0-9a-f-]{36})/i;
const scanCache = new Map<string, UsageScan>();

function fileSessionId(p: string, format: UsageFormat): string | undefined {
  const base = basename(p).replace(/\.jsonl$/, '');
  if (format === 'codex') {
    const m = ROLLOUT_ID.exec(base);
    return m ? m[1].toLowerCase() : undefined;
  }
  return base || undefined;
}

/** 子智能体文件位于 <root>/<project>/<sessionId>/subagents/agent-*.jsonl（WorkBuddy / Claude 同结构）；
 * 文件内的 sessionId 是子智能体自己的 ULID，只有目录结构指向父会话。 */
function parentSessionId(p: string): string | undefined {
  const parts = p.split(/[\\/]/);
  const i = parts.lastIndexOf('subagents');
  return i > 1 ? parts[i - 1] || undefined : undefined;
}

/** 从任意会话记录行读取真实的 cwd（工作空间目录）。 */
function parseCwd(line: string): string | undefined {
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const cwd = typeof d.cwd === 'string' && d.cwd.trim() ? d.cwd.trim() : undefined;
  if (cwd) return cwd;
  const pl = (d.payload ?? {}) as Record<string, unknown>;
  return typeof pl.cwd === 'string' && pl.cwd.trim() ? pl.cwd.trim() : undefined;
}

function parseWorkbuddyLine(line: string): { ts: number; tokens: number; input: number; output: number; sessionId?: string } | undefined {
  if (!line.includes('"totalTokens"') && !line.includes('"total_tokens"')) return undefined;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const pd = (d.providerData ?? {}) as Record<string, unknown>;
  const usage = (pd.usage ?? {}) as Record<string, unknown>;
  let tokens = Number(usage.totalTokens) || 0;
  let input = Number(usage.inputTokens) || 0;
  let output = Number(usage.outputTokens) || 0;
  if (!tokens) {
    const msg = (d.message ?? {}) as Record<string, unknown>;
    const mu = (msg.usage ?? {}) as Record<string, unknown>;
    tokens = Number(mu.total_tokens) || 0;
    input = Number(mu.input_tokens) || 0;
    output = Number(mu.output_tokens) || 0;
  }
  if (!tokens) return undefined;
  const ts = Number(d.timestamp) || 0;
  if (ts <= 1e12) return undefined;
  const sid = typeof d.sessionId === 'string' && d.sessionId.trim() ? d.sessionId.trim() : undefined;
  return { ts, tokens, input: input || tokens, output, sessionId: sid };
}

function parseCodexLine(line: string): { ts: number; tokens: number } | undefined {
  if (!line.includes('"token_count"')) return undefined;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const pl = (d.payload ?? {}) as Record<string, unknown>;
  if (pl.type !== 'token_count') return undefined;
  const info = (pl.info ?? {}) as Record<string, unknown>;
  const last = (info.last_token_usage ?? {}) as Record<string, unknown>;
  const tokens = Number(last.total_tokens) || 0;
  if (!tokens) return undefined;
  const ts = Date.parse(String(d.timestamp ?? ''));
  return Number.isFinite(ts) ? { ts, tokens } : undefined;
}

/** Claude Code：assistant 行的 message.usage（含缓存命中），按 message.id 去重。 */
function parseClaudeLine(line: string): { ts: number; tokens: number; input: number; output: number; msgId: string } | undefined {
  if (!line.includes('"input_tokens"') && !line.includes('"output_tokens"')) return undefined;
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(line) as Record<string, unknown>;
  } catch {
    return undefined;
  }
  if (d.type !== 'assistant') return undefined;
  const m = (d.message ?? {}) as Record<string, unknown>;
  const u = (m.usage ?? {}) as Record<string, unknown>;
  const input = (Number(u.input_tokens) || 0) + (Number(u.cache_read_input_tokens) || 0) + (Number(u.cache_creation_input_tokens) || 0);
  const output = Number(u.output_tokens) || 0;
  const tokens = input + output;
  if (!tokens) return undefined;
  const ts = Date.parse(String(d.timestamp ?? ''));
  if (!Number.isFinite(ts)) return undefined;
  const id = [m.id, d.requestId, d.uuid].find((v) => typeof v === 'string' && v.trim());
  return { ts, tokens, input, output, msgId: typeof id === 'string' ? id.trim() : `${ts}:${tokens}` };
}

/** 只读扫描某个根目录的 .jsonl，按 5 分钟缓存；账号级与会话级用量共用同一次全量扫描。 */
export async function scanUsage(root: string, format: UsageFormat, now = Date.now()): Promise<UsageScan> {
  const key = `${format}|${root}|${dayKey(now)}`;
  const hit = scanCache.get(key);
  if (hit && Math.abs(now - hit.at) < POLL_MS) return hit;
  const days = new Map<string, number>();
  const bySession = new Map<string, Map<string, number>>();
  const byCwd = new Map<string, Map<string, number>>();
  const workBySession = new Map<string, Map<string, number>>();
  const workByCwd = new Map<string, Map<string, number>>();
  const subBySession = new Map<string, Map<string, number>>();
  const subWorkBySession = new Map<string, Map<string, number>>();
  const statsBySession = new Map<string, AgentStats>();
  const statsOf = (sid: string): AgentStats => {
    let s = statsBySession.get(sid);
    if (!s) {
      s = { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 };
      statsBySession.set(sid, s);
    }
    return s;
  };
  const bump = (map: Map<string, Map<string, number>>, key: string, day: string, tokens: number) => {
    let perDay = map.get(key);
    if (!perDay) {
      perDay = new Map();
      map.set(key, perDay);
    }
    perDay.set(day, (perDay.get(day) ?? 0) + tokens);
  };
  const add = (sid: string | undefined, cwd: string | undefined, ts: number, tokens: number, sub = false) => {
    // 与 scanDesktopUsage 一致：没有真实 token 的行不建 0 值用量桶，避免污染历史总量与看板。
    if (!tokens) return;
    const k = dayKey(ts);
    days.set(k, (days.get(k) ?? 0) + tokens);
    if (sid) {
      bump(bySession, sid, k, tokens);
      if (sub) bump(subBySession, sid, k, tokens);
    }
    if (cwd) bump(byCwd, cwd, k, tokens);
  };
  // Codex 的项目根目录（state_<N>.sqlite 的 projects/project_roots）决定房间归属，
  // 与 CodexSource 的 cwdOf 同源；只读、异常静默。
  const codexRoomByThread = format === 'codex' ? new Map<string, string>() : undefined;
  if (codexRoomByThread) {
    for (const [id, m] of readCodexMetadata(dirname(root))) if (m.cwd) codexRoomByThread.set(id, m.cwd);
  }
  let files = 0;
  for await (const p of jsonlFiles(root)) {
    files++;
    const isSubFile = (format === 'workbuddy' || format === 'claude') && basename(p).startsWith('agent-');
    // 子智能体的 token / 工具调用归属于父会话（小人），与房间按 cwd 汇总一致。
    let sid = isSubFile ? parentSessionId(p) : fileSessionId(p, format);
    let isSub = isSubFile;
    let cwd: string | undefined;
    const workEvents: number[] = [];
    // Claude 同一 assistant 消息可能因流式写入多行，按 message.id 取最大值去重。
    const claudeUsage = format === 'claude' ? new Map<string, { ts: number; tokens: number; input: number; output: number }>() : undefined;
    try {
      await eachLine(p, (line) => {
        // cwd 出现在 file-history-snapshot / ai-title / Codex session_meta / Claude 普通记录里；
        // 这是会话文件真实的工作空间目录，用来归属房间（含已删除/归档会话）。
        if (!cwd && line.includes('"cwd"')) cwd = parseCwd(line);
        if (format === 'claude') {
          if (line.includes('"timestamp"') && (line.includes('"type":"user"') || line.includes('"type":"assistant"'))) {
            try {
              const d = JSON.parse(line) as Record<string, unknown>;
              const ts = Date.parse(String(d.timestamp ?? ''));
              if (Number.isFinite(ts)) {
                const real = d.type === 'assistant' || (d.role === 'user' && !isSystemNotice(contentText((d.message as Record<string, unknown> | undefined)?.content)));
                if (real) workEvents.push(ts);
              }
            } catch { /* 忽略半行 */ }
          }
          if (line.includes('"tool_use"') && sid) {
            try {
              const d = JSON.parse(line) as Record<string, unknown>;
              const m = (d.message ?? {}) as Record<string, unknown>;
              const blocks = Array.isArray(m.content) ? (m.content as Array<Record<string, unknown>>) : [];
              for (const b of blocks) {
                if (b?.type === 'tool_use') {
                  statsOf(sid).toolCalls++;
                  if (b.name === 'Agent' || b.name === 'Task') statsOf(sid).subagents++;
                }
              }
            } catch { /* 忽略半行 */ }
          }
          const row = parseClaudeLine(line);
          if (row && claudeUsage) {
            const prev = claudeUsage.get(row.msgId);
            if (!prev || row.tokens > prev.tokens) claudeUsage.set(row.msgId, row);
          }
          return;
        }
        if (format === 'codex') {
          if (line.includes('"session_meta"')) {
            const meta = metaFromLine(line);
            // Codex 的子智能体是独立 rollout 文件：按 session_meta 的 parent_thread_id
            // 把它的 token 与工作时长累加到调用它的主会话（与 WorkBuddy 的 agent-*.jsonl 一致）。
            // days 仍按真实文件统计，账号总量不会重复计算。
            if (meta?.parentThreadId) sid = meta.parentThreadId;
            else if (meta?.threadId) sid = meta.threadId;
            isSub = !!meta?.parentThreadId;
            if (sid && codexRoomByThread?.has(sid)) cwd = codexRoomByThread.get(sid);
          }
          const row = parseCodexLine(line);
          if (row) {
            add(sid, cwd, row.ts, row.tokens, isSub);
            workEvents.push(row.ts);
          } else if (line.includes('"event_msg"') || line.includes('"response_item"')) {
            try {
              const d = JSON.parse(line) as Record<string, unknown>;
              const ts = Number(d.timestamp);
              if (ts > 1e12) workEvents.push(ts);
            } catch { /* 忽略半行 */ }
          }
          return;
        }
        // 工作时长事件：真实消息、推理、工具调用/结果、终端结束态；系统注入不算工作。
        if (line.includes('"timestamp"') && (
          line.includes('"reasoning"') || line.includes('"function_call"') || line.includes('"acp-terminal-state"') ||
          line.includes('"message"')
        )) {
          try {
            const d = JSON.parse(line) as Record<string, unknown>;
            const ts = Number(d.timestamp);
            if (ts > 1e12) {
              const t = String(d.type ?? '');
              const real = t === 'message'
                ? (d.role === 'assistant' || (d.role === 'user' && !isSystemNotice(contentText(d.content))))
                : t === 'reasoning' || t === 'function_call' || t === 'function_call_result' || t === 'acp-terminal-state';
              if (real) workEvents.push(ts);
            }
          } catch { /* 忽略半行 */ }
        }
        // WorkBuddy：真实会话统计（工具调用 / 输入 / 输出 token / 子智能体）
        if (line.includes('"function_call"')) {
          try {
            const d = JSON.parse(line) as Record<string, unknown>;
            if (d.type === 'function_call' && sid) statsOf(sid).toolCalls++;
          } catch { /* 忽略半行 */ }
        }
        const row = parseWorkbuddyLine(line);
        if (row && sid) {
          add(sid, cwd, row.ts, row.tokens, isSub);
          const s = statsOf(sid);
          s.tokensIn += row.input;
          s.tokensOut += row.output;
        }
      });
    } catch {
      // 单个文件读不动时跳过，不影响其他会话。
    }
    if (claudeUsage && sid) {
      for (const row of claudeUsage.values()) {
        add(sid, cwd, row.ts, row.tokens, isSub);
        const s = statsOf(sid);
        s.tokensIn += row.input;
        s.tokensOut += row.output;
      }
    }
    // 每个 agent-<id>.jsonl 即父会话启动过的 1 个子智能体。
    if (isSubFile && sid && format !== 'claude') statsOf(sid).subagents++;
    // 相邻真实活动间隔 <= WORK_GAP_MS 视为一段工作；按本地自然日分桶。
    const workSid = sid;
    const workCwd = cwd;
    if (workSid && workCwd && workEvents.length > 1) {
      workEvents.sort((a, b) => a - b);
      for (let i = 1; i < workEvents.length; i++) {
        const gap = workEvents[i] - workEvents[i - 1];
        if (gap <= 0 || gap > WORK_GAP_MS) continue;
        splitDayMs(workEvents[i - 1], workEvents[i], (day, ms) => {
          bump(workBySession, workSid, day, ms);
          bump(workByCwd, workCwd, day, ms);
          if (isSub) bump(subWorkBySession, workSid, day, ms);
        });
      }
    }
  }
  const scan: UsageScan = {
    at: now, files, days, bySession, byCwd, statsBySession, workBySession, workByCwd,
    subBySession, subWorkBySession, modelBySession: new Map(),
  };
  scanCache.set(key, scan);
  if (scanCache.size > 64) scanCache.delete(scanCache.keys().next().value!);
  return scan;
}

/** 会话文件发生变化时作废 5 分钟扫描缓存，让会话/房间 token 与工作时长及时重算。 */
export function invalidateUsageCache(root?: string, format?: UsageFormat): void {
  if (!root && !format) {
    scanCache.clear();
    return;
  }
  for (const key of scanCache.keys()) {
    const parts = key.split('|');
    const f = parts[0];
    const r = parts.slice(1, -1).join('|');
    if ((!format || f === format) && (!root || r === root)) scanCache.delete(key);
  }
}

/** 本机 WorkBuddy / Codex / Claude 及 TRAE CN / 豆包 / DeepSeek / Cursor 的默认会话根目录。 */
export function defaultUsageDirs() {
  return {
    workbuddyDir: join(homedir(), '.workbuddy'),
    codexDir: join(homedir(), '.codex'),
    claudeDir: join(homedir(), '.claude'),
    ...defaultDesktopUsageDirs(),
  };
}

/** 每 5 分钟从本地会话文件汇总 token 用量，合并进账号用量卡片。 */
export class TokenUsagePoller {
  private timer?: ReturnType<typeof setInterval>;
  private busy = false;
  private readonly totals = new Map<string, TokenTotals>();

  constructor(private readonly accounts: AccountsService) {}

  start(): void {
    // 稍等账号与积分探针完成首次注册，避免启动竞态把 token 字段冲掉。
    this.timer = setTimeout(() => {
      void this.refresh();
      this.timer = setInterval(() => void this.refresh(), POLL_MS);
      this.timer.unref?.();
    }, 2_000);
    this.timer.unref?.();
  }

  stop(): void {
    clearInterval(this.timer);
  }

  /** 供其他用量数据源在刷新时保留已统计的 token 数字。 */
  tokensOf(accountId: string): TokenTotals | undefined {
    return this.totals.get(accountId);
  }

  /** 立即重新扫描本机会话文件并更新账号用量；与其他数据源共用 5 分钟缓存。 */
  async refresh(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      const today = todayKey();
      const wb = this.accounts.entriesOf('workbuddy') as readonly AccountEntryLike[];
      const cx = this.accounts.entriesOf('codex') as readonly AccountEntryLike[];
      const cl = this.accounts.entriesOf('claude') as readonly AccountEntryLike[];
      for (const acc of wb) await this.scan(acc, join(acc.dir, 'projects'), 'workbuddy', today);
      for (const acc of cx) await this.scan(acc, join(acc.dir, 'sessions'), 'codex', today);
      for (const acc of cl) await this.scan(acc, join(acc.dir, 'projects'), 'claude', today);
      // 与 Codex / Claude / WorkBuddy 同一口径：TRAE CN / 豆包 / DeepSeek / Cursor
      // 也按账号级 day / week / month 汇总本地会话文件的真实 token。
      const desktopDefaults = defaultDesktopUsageDirs();
      for (const acc of this.accounts.entries()) {
        if (!isDesktopProvider(acc.provider)) continue;
        await this.scanDesktop(acc, acc.provider, desktopDefaults, today);
      }
      // 清理已不存在的账号
      const live = new Set(this.accounts.entries().map((a) => a.id));
      for (const id of this.totals.keys()) if (!live.has(id)) this.totals.delete(id);
    } catch (err) {
      log.warnOnce('token-usage', `token 用量统计暂不可用（${errMsg(err)}）。`);
    } finally {
      this.busy = false;
    }
  }

  private async scanDesktop(
    acc: AccountEntryLike,
    provider: DesktopProvider,
    defaults: ReturnType<typeof defaultDesktopUsageDirs>,
    today: string,
  ): Promise<void> {
    const key = `${provider}Dir` as const;
    const { files, days } = await scanDesktopUsage(provider, {
      ...defaults,
      [key]: acc.dir,
    });
    await this.applyTotals(acc, provider, files, days, today);
  }

  private async scan(
    acc: AccountEntryLike,
    root: string,
    format: UsageFormat,
    today: string,
  ): Promise<void> {
    const { files, days } = await scanUsage(root, format);
    const source: AccountUsage['source'] = format === 'codex' || acc.id === '.codex'
      ? 'codex'
      : format === 'claude' || acc.id === '.claude'
        ? 'claude'
        : 'workbuddy';
    await this.applyTotals(acc, source, files, days, today);
  }

  private async applyTotals(
    acc: AccountEntryLike,
    source: AccountUsage['source'],
    files: number,
    days: Map<string, number>,
    today: string,
  ): Promise<void> {
    const tokens: TokenTotals = {
      day: sumWindow(days, today, 1),
      week: sumWindow(days, today, 7),
      month: sumWindow(days, today, 30),
    };
    const prev = this.totals.get(acc.id);
    this.totals.set(acc.id, tokens);
    if (!files && !tokens.month && !prev) return;

    const cur = this.accounts.usageView(acc.id).usage;
    const refreshedAt = Date.now();
    if (cur) {
      // 所有账号统一按 5 分钟刷新：fetchedAt 与 refreshedAt 同步推进，
      // 这样所有工具的右上角时效都按 5 分钟节奏走（分钟显示，不换算成小时）。
      if (
        cur.tokens &&
        cur.tokens.day === tokens.day &&
        cur.tokens.week === tokens.week &&
        cur.tokens.month === tokens.month &&
        cur.fetchedAt &&
        cur.refreshedAt &&
        refreshedAt - cur.refreshedAt < POLL_MS / 2 &&
        refreshedAt - cur.fetchedAt < POLL_MS / 2
      )
        return;
      this.accounts.setUsage(acc.id, { ...cur, tokens, fetchedAt: refreshedAt, refreshedAt });
    } else {
      this.accounts.setUsage(acc.id, { source, tokens, fetchedAt: refreshedAt, refreshedAt });
    }
  }
}

function isDesktopProvider(p: string | undefined): p is DesktopProvider {
  return p === 'trae' || p === 'doubao' || p === 'deepseek' || p === 'cursor';
}

export { DAY_MS };

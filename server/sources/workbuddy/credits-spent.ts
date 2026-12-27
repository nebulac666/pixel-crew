// WorkBuddy 积分消耗（30天 / 7天 / 当天）：只读 ~/.workbuddy/workbuddy.db 的
// session_usage.credit_json，按每次请求的积分消耗归到本地自然日。
//
// 时间口径（已用本机真实数据核对）：
// - credit_json 的 key 是 32 位十六进制请求 ID（与 ~/.workbuddy/projects/*/*.jsonl 中
//   providerData.conversationRequestId 相同），例如 01a2b589c93771c9b7ebf11a1bec0112。
//   前 12 位十六进制（48 bit）直接就是请求创建时刻的 epoch ms，并非 Crockford Base32
//   ULID（按 Base32 解会得到 2015 年的错误时间）。对照 447 个 jsonl 样本：ID 时间与
//   同请求 jsonl 首条 timestamp 之差的中位数约 0.94 s、p90 约 3.8 s（少量重试/补记
//   可达十余分钟），方向一致；用 ID 时间归桶可正确还原跨午夜与跨日会话。
// - 不能用 session_usage.updated_at 或 sessions.created_at/last_activity_at 归桶：
//   实测同一会话的 updated_at 会在后续活动时被推到 2026-12-27，而其中 credit_json
//   的请求分散在 12-14 ~ 12-27；按 updated_at 会把 2500+ 积分错误地堆到同一天。
// - 无法解析时间的 ID（例如普通随机 UUIDv4）直接跳过，不猜测归属，也不读取任何凭据。
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export interface CreditsSpent {
  /** 当天（本地自然日）积分消耗。 */
  day: number;
  /** 最近 7 个本地自然日（含当天）积分消耗。 */
  week: number;
  /** 最近 30 个本地自然日（含当天）积分消耗。 */
  month: number;
}

const DAY_MS = 86_400_000;
/** 只接受 2020 年之后的毫秒时间戳，避免把非时间前缀的 ID 误判成时间。 */
const MIN_TIME_MS = 1_577_836_800_000;
const REQUEST_ID = /^[0-9a-fA-F]{32}$/;

/** 与 server/sources/token-usage.ts 的 dayKey 保持一致（本地自然日）。 */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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

/** 解析请求 ID 前 48 位十六进制毫秒时间戳；不符合格式或超出合理范围时返回 undefined。 */
export function requestIdTimeMs(id: string, now = Date.now()): number | undefined {
  if (!REQUEST_ID.test(id)) return undefined;
  const ms = Number.parseInt(id.slice(0, 12), 16);
  if (!Number.isFinite(ms) || ms < MIN_TIME_MS || ms > now + DAY_MS) return undefined;
  return ms;
}

/** 把若干 session_usage 行里的 credit_json 汇总成 { day, week, month }。 */
export function creditsSpentFromRows(
  rows: Iterable<{ credit_json?: string | null }>,
  now = Date.now(),
): CreditsSpent | undefined {
  const days = new Map<string, number>();
  let entries = 0;
  let matched = 0;
  for (const row of rows) {
    const raw = row.credit_json;
    if (!raw || typeof raw !== 'string') continue;
    let obj: unknown;
    try {
      obj = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) continue;
    for (const [id, value] of Object.entries(obj as Record<string, unknown>)) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) continue;
      entries++;
      const ms = requestIdTimeMs(id, now);
      if (ms === undefined) continue;
      const key = dayKey(ms);
      days.set(key, (days.get(key) ?? 0) + value);
      matched++;
    }
  }
  // DB 非空但所有积分记录都没有可解析的时间前缀：说明格式变了，宁可保留旧值也不显示 0。
  if (entries > 0 && matched === 0) return undefined;
  const today = dayKey(now);
  return {
    day: round2(sumWindow(days, today, 1)),
    week: round2(sumWindow(days, today, 7)),
    month: round2(sumWindow(days, today, 30)),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** 只读打开 workbuddy.db 汇总积分消耗；数据库不存在、被锁或 node:sqlite 不可用时静默返回 undefined。 */
export async function readCreditsSpent(
  dbPath = join(homedir(), '.workbuddy', 'workbuddy.db'),
  now = Date.now(),
): Promise<CreditsSpent | undefined> {
  try {
    if (!existsSync(dbPath)) return undefined;
    const sqlite = await import('node:sqlite');
    const db = new sqlite.DatabaseSync(dbPath, { readOnly: true });
    try {
      const rows = db.prepare('SELECT credit_json FROM session_usage').all() as Array<{ credit_json: string | null }>;
      return creditsSpentFromRows(rows, now);
    } finally {
      db.close();
    }
  } catch {
    // 数据库缺失/不可读时静默跳过，不影响积分余量与 token 统计。
    return undefined;
  }
}

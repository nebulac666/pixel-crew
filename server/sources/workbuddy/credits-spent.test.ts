import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { creditsSpentFromRows, dayKey, readCreditsSpent, requestIdTimeMs } from './credits-spent';

/** 用本地时间构造请求 ID（前 12 位十六进制 = epoch ms，后 20 位随机）。 */
function idAt(ts: number, tail = 'a'.repeat(20)): string {
  return ts.toString(16).padStart(12, '0') + tail;
}

const at = (daysAgo: number, hour: number, minute = 0) => {
  const d = new Date(2026, 11, 27, 12, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
};

const NOW = at(0, 12);

describe('requestIdTimeMs', () => {
  it('解析 32 位十六进制请求 ID 的前 48 位毫秒时间戳', () => {
    const ts = Number.parseInt('01a2b589c937', 16);
    expect(requestIdTimeMs('01a2b589c93771c9b7ebf11a1bec0112', NOW)).toBe(ts);
  });

  it('拒绝非 48 位时间前缀、随机 UUID、未来及过早的时间戳', () => {
    expect(requestIdTimeMs('01a2b589', NOW)).toBeUndefined();
    expect(requestIdTimeMs('3d625b9d709941ed98d1a2adcdf99743', NOW)).toBeUndefined();
    expect(requestIdTimeMs('zzzzzzzzzzzz71c9b7ebf11a1bec0112', NOW)).toBeUndefined();
    expect(requestIdTimeMs(idAt(NOW + 3 * 86_400_000), NOW)).toBeUndefined();
    expect(requestIdTimeMs(idAt(1_000_000_000_000), NOW)).toBeUndefined();
  });
});

describe('creditsSpentFromRows', () => {
  it('按本地自然日归桶，跨午夜与 30/7/1 天窗口边界正确', () => {
    const rows = [
      // 当天 00:15 + 11:00 -> day/week/month
      { credit_json: JSON.stringify({ [idAt(at(0, 0, 15))]: 1.5, [idAt(at(0, 11))]: 2.25 }) },
      // 昨天 23:59（跨午夜，与当天 00:15 只差 16 分钟）-> week/month，不计入 day
      { credit_json: JSON.stringify({ [idAt(at(1, 23, 59))]: 3.1 }) },
      // 6 天前 -> week/month
      { credit_json: JSON.stringify({ [idAt(at(6, 8))]: 4 }) },
      // 7 天前 -> 仅 month
      { credit_json: JSON.stringify({ [idAt(at(7, 8))]: 5 }) },
      // 29 天前 -> 仅 month
      { credit_json: JSON.stringify({ [idAt(at(29, 8))]: 6 }) },
      // 30 天前 -> 窗口外
      { credit_json: JSON.stringify({ [idAt(at(30, 8))]: 99 }) },
    ];
    expect(creditsSpentFromRows(rows, NOW)).toEqual({ day: 3.75, week: 10.85, month: 21.85 });
  });

  it('空数据、零消耗、坏 JSON、非法值与不可解析 ID 容错', () => {
    expect(creditsSpentFromRows([], NOW)).toEqual({ day: 0, week: 0, month: 0 });
    expect(creditsSpentFromRows([{ credit_json: null }, { credit_json: '{bad' }, { credit_json: '[]' }], NOW)).toEqual({
      day: 0, week: 0, month: 0,
    });
    const rows = [
      { credit_json: JSON.stringify({ [idAt(at(0, 9))]: 0, [idAt(at(0, 10))]: -2, [idAt(at(0, 11))]: '7', [idAt(at(0, 12))]: null }) },
      { credit_json: JSON.stringify({ '3d625b9d709941ed98d1a2adcdf99743': 42, [idAt(at(0, 8))]: 1.59 }) },
    ];
    expect(creditsSpentFromRows(rows, NOW)).toEqual({ day: 1.59, week: 1.59, month: 1.59 });
  });

  it('所有积分记录的时间前缀都不可解析时返回 undefined（不误报 0）', () => {
    expect(creditsSpentFromRows([{ credit_json: JSON.stringify({ '3d625b9d709941ed98d1a2adcdf99743': 1.59 }) }], NOW)).toBeUndefined();
  });

  it('dayKey 与 token 口径一致（本地自然日）', () => {
    expect(dayKey(at(0, 0, 15))).toBe(dayKey(NOW));
    expect(dayKey(at(1, 23, 59))).not.toBe(dayKey(NOW));
  });
});

describe('readCreditsSpent（本机真实数据库）', () => {
  const db = join(homedir(), '.workbuddy', 'workbuddy.db');
  it.skipIf(!existsSync(db))('只读汇总真实 session_usage.credit_json', async () => {
    const spent = await readCreditsSpent(db, Date.now());
    expect(spent).toBeDefined();
    expect(spent!.month).toBeGreaterThanOrEqual(spent!.week);
    expect(spent!.week).toBeGreaterThanOrEqual(spent!.day);
    expect(spent!.day).toBeGreaterThanOrEqual(0);
  });
});

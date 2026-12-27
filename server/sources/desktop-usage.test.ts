// TRAE CN / 豆包工作 / DeepSeek / Cursor 按 Codex / Claude / WorkBuddy 同口径统计用量。
// 只统计真实落盘的 token（含缓存命中）与活动间隔，不估算、不编造。
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { zstdCompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { tempDir, writeLines } from '../test/fixtures';
import { dayKey } from './token-usage';
import { scanDesktopUsage } from './desktop-usage';

function localAt(dayOffset: number, hour: number, minute = 0): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, minute, 0).getTime();
}

describe('四家桌面来源统一用量口径', () => {
  it('Cursor：逐请求求和含缓存命中 token，按本地自然日与真实 cwd 归桶', async () => {
    const tmp = tempDir('desktop-cursor-');
    try {
      const cwd = join(realpathSync(tmp.dir), 'proj');
      mkdirSync(cwd, { recursive: true });
      const home = join(cwd, '..');
      const slug = 'proj';
      const sid = '11111111-2222-4333-8444-555555555555';
      const t1 = localAt(0, 10, 0);
      const t2 = localAt(0, 10, 2);
      const t3 = localAt(1, 0, 3);
      const line = (ts: number, input: number, output: number, cache: number) => JSON.stringify({
        role: 'assistant',
        timestamp: new Date(ts).toISOString(),
        usage: { input_tokens: input, output_tokens: output, cache_read_input_tokens: cache },
        tool_calls: 1,
      });
      writeLines(join(tmp.dir, 'projects', slug, 'agent-transcripts', sid, `${sid}.jsonl`), [
        line(t1, 100, 20, 500),
        line(t2, 50, 10, 200),
        line(t3, 30, 5, 0),
      ]);
      const scan = await scanDesktopUsage('cursor', { cursorDir: tmp.dir, home }, t3);
      expect(scan.days.get(dayKey(t1))).toBe(880); // 620 + 260（含缓存）
      expect(scan.days.get(dayKey(t3))).toBe(35);
      expect(scan.byCwd.get(cwd)?.get(dayKey(t1))).toBe(880);
      expect(scan.byCwd.get(cwd)?.get(dayKey(t3))).toBe(35);
      expect(scan.bySession.get(sid)?.get(dayKey(t1))).toBe(880);
      expect(scan.statsBySession.get(sid)?.tokensIn).toBe(880);
      expect(scan.statsBySession.get(sid)?.tokensOut).toBe(35);
      expect(scan.statsBySession.get(sid)?.toolCalls).toBe(3);
      // 相邻真实活动间隔 <= 30 分钟才算工作时长：10:00→10:02 计 2 分钟，跨夜 14 小时不计。
      expect(scan.workByCwd.get(cwd)?.get(dayKey(t1))).toBe(120_000);
    } finally {
      tmp.cleanup();
    }
  });

  it('DeepSeek：解压 zstd 会话文件统计真实 token，并从 projcache 归房间', async () => {
    const tmp = tempDir('desktop-deepseek-');
    try {
      const sid = 'session-aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
      const cwd = realpathSync(tmp.dir);
      const ts = localAt(0, 11, 0);
      const lines = [
        JSON.stringify({ role: 'user', timestamp: ts, content: 'hi' }),
        JSON.stringify({ role: 'assistant', timestamp: ts + 5000, usage: { input_tokens: 40, output_tokens: 12, cache_read_input_tokens: 300 } }),
      ].join('\n');
      const dir = join(tmp.dir, 'sessions', '--private--', sid);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'session.v4.jsonl.zstd'), zstdCompressSync(Buffer.from(lines)));
      const cache = join(tmp.dir, 'storages', 'session_projcache', 'sessions');
      mkdirSync(cache, { recursive: true });
      writeFileSync(join(cache, `${sid}.json`), JSON.stringify({ record: { identity: { cwd } } }));
      const scan = await scanDesktopUsage('deepseek', { deepseekDir: tmp.dir }, ts);
      expect(scan.bySession.get(sid)?.get(dayKey(ts))).toBe(352);
      expect(scan.byCwd.get(cwd)?.get(dayKey(ts))).toBe(352);
      expect(scan.statsBySession.get(sid)?.tokensIn).toBe(340);
      expect(scan.statsBySession.get(sid)?.tokensOut).toBe(12);
    } finally {
      tmp.cleanup();
    }
  });

  it('豆包工作：明文 trajectory 归虚拟项目房间，无 usage 字段时不估算 token', async () => {
    const tmp = tempDir('desktop-doubao-');
    try {
      const sid = '12345678901234567';
      const ts = localAt(0, 9, 0);
      const dir = join(tmp.dir, 'Default', '.doubaowork', 'agent_mode', 'workspace', '.sessions', sid, 'agents', 'main', 'system');
      writeLines(join(dir, 'trajectory.jsonl'), [
        JSON.stringify({ role: 'user', timestamp: ts, content: '你好' }),
        JSON.stringify({ role: 'assistant', timestamp: ts + 60_000, content: '收到', usage: { input_tokens: 11, output_tokens: 3 } }),
      ]);
      const scan = await scanDesktopUsage('doubao', { doubaoDir: tmp.dir }, ts);
      expect(scan.bySession.get(sid)?.get(dayKey(ts))).toBe(14);
      expect(scan.byCwd.get(tmp.dir)?.get(dayKey(ts))).toBe(14);
      expect(scan.workBySession.get(sid)?.get(dayKey(ts))).toBe(60_000);
    } finally {
      tmp.cleanup();
    }
  });

  it('TRAE CN：无 token 字段时保持 0，不编造数字', async () => {
    const tmp = tempDir('desktop-trae-');
    try {
      const sid = 'abcdef0123456789abcdef01';
      const cwd = realpathSync(tmp.dir);
      const ts = localAt(0, 8, 0);
      writeLines(join(tmp.dir, 'memory', 'projects', 'proj--p2-abc123', '20261227', `session_memory_${sid}.jsonl`), [
        JSON.stringify({ timestamp: ts, cwd, text: 'summary only' }),
      ]);
      const scan = await scanDesktopUsage('trae', { traeDir: tmp.dir }, ts);
      expect(scan.days.size).toBe(0);
      expect(scan.bySession.size).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });
});

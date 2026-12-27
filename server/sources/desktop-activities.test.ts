// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// 四家桌面来源的小人详情历史：与 WorkBuddy / Codex / Claude 一样从真实会话文件提取最近消息。
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { zstdCompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { tempDir, writeLines } from '../test/fixtures';
import { desktopActivities } from './desktop-activities';

describe('桌面来源小人详情历史', () => {
  it('Cursor：从 JSONL 提取用户指令与助手回复，id 稳定且按时间升序', async () => {
    const tmp = tempDir('desktop-act-cursor-');
    try {
      const sid = '11111111-2222-4333-8444-555555555555';
      const p = join(tmp.dir, `${sid}.jsonl`);
      const now = Date.now();
      writeLines(p, [
        JSON.stringify({ role: 'user', timestamp: now - 120_000, message: { content: [{ type: 'text', text: '帮我看看订单接口' }] } }),
        JSON.stringify({ role: 'assistant', timestamp: now - 60_000, message: { content: [{ type: 'text', text: '接口在这里' }] } }),
      ]);
      const a = await desktopActivities('cursor', sid, p, now);
      const b = await desktopActivities('cursor', sid, p, now);
      expect(a.map((x) => x.kind)).toEqual(['prompt', 'respond']);
      expect(a[0].text).toContain('订单接口');
      expect(a[1].at).toBe(now - 60_000);
      expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));
    } finally {
      tmp.cleanup();
    }
  });

  it('DeepSeek：解压 zstd 会话文件提取最近消息', async () => {
    const tmp = tempDir('desktop-act-deepseek-');
    try {
      const p = join(tmp.dir, 'session.v4.jsonl.zstd');
      const now = Date.now();
      const lines = [
        JSON.stringify({ role: 'user', timestamp: now - 60_000, content: '跑一下测试' }),
        JSON.stringify({ role: 'assistant', timestamp: now, content: '测试通过' }),
      ].join('\n');
      writeFileSync(p, zstdCompressSync(Buffer.from(lines)));
      const a = await desktopActivities('deepseek', 'session-1', p, now);
      expect(a.map((x) => x.kind)).toEqual(['prompt', 'respond']);
      expect(a[1].text).toContain('测试通过');
    } finally {
      tmp.cleanup();
    }
  });

  it('TRAE CN：从 session_memory 的 intent / outcome 提取历史', async () => {
    const tmp = tempDir('desktop-act-trae-');
    try {
      const sid = 'abcdef0123456789abcdef01';
      const p = join(tmp.dir, `session_memory_${sid}.jsonl`);
      mkdirSync(tmp.dir, { recursive: true });
      writeLines(p, [
        JSON.stringify({ intent: '整理需求', outcome: '已整理', timestamp: Date.now() - 60_000 }),
      ]);
      const a = await desktopActivities('trae', sid, p, Date.now());
      expect(a.map((x) => x.kind)).toEqual(['prompt', 'respond']);
      expect(a[0].text).toContain('整理需求');
    } finally {
      tmp.cleanup();
    }
  });
});

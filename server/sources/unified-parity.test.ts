// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// 七端函数级一致性回归：首次进场的空闲起点、房间顺序权威、0 token 归桶、Claude 历史详情。
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NameStore } from '../model/names';
import { Office } from '../model/office';
import { tempDir, writeLines } from '../test/fixtures';
import { addBackfilledHistory, desktopActivitiesSync } from './desktop-activities';
import { LocalDesktopSource } from './local-desktop';
import { dayKey, scanUsage } from './token-usage';

describe('七端函数级口径一致性', () => {
  it('Office.addMain 首次进场用真实活动时刻回填空闲起点，与后续 setStatus 一致', () => {
    const now = Date.parse('2026-12-27T20:00:00Z');
    const lastWorkEndAt = now - 45 * 60_000;
    const office = new Office({
      names: new NameStore(null),
      version: 't',
      startedAt: now,
      now: () => now,
      accounts: () => [],
      sources: () => [],
      accountName: () => undefined,
    });
    office.addMain({
      id: '.cursor:s1',
      account: '.cursor',
      sessionId: 's1',
      cwd: '/tmp/proj',
      role: 'Cursor',
      startedAt: lastWorkEndAt - 60_000,
      status: 'idle',
      at: lastWorkEndAt,
    });
    const agent = office.get('.cursor:s1')!;
    expect(agent.status).toBe('idle');
    expect(agent.lastWorkEndAt).toBe(lastWorkEndAt);
    expect(agent.statusSince).toBe(lastWorkEndAt);
  });

  it('LocalDesktopSource.roomRanks 不覆盖 WorkBuddy 的 sort_order，其他来源按固定分层', () => {
    const office = { beginBoot: () => {}, endBoot: () => {} } as never;
    const accounts = { setProviderAccounts: () => [] } as never;
    const wb = new LocalDesktopSource('workbuddy', '/tmp/wb', accounts, office);
    expect(wb.roomRanks().size).toBe(0);
    const trae = new LocalDesktopSource('trae', '/tmp/trae', accounts, office);
    (trae as unknown as { currentCwds: Map<string, string> }).currentCwds = new Map([['/b', '/b'], ['/a', '/a']]);
    expect([...trae.roomRanks()]).toEqual([['/a', 30_000], ['/b', 30_001]]);
  });

  it('scanUsage 与 scanDesktopUsage 一致：无 token 的行不建 0 值用量桶', async () => {
    const tmp = tempDir('parity-zero-');
    try {
      const sid = '11111111-2222-4333-8444-555555555555';
      const ts = Date.parse('2026-12-27T10:00:00Z');
      writeLines(join(tmp.dir, `${sid}.jsonl`), [
        JSON.stringify({ timestamp: ts, type: 'message', role: 'user', content: '你好', sessionId: sid, cwd: tmp.dir }),
      ]);
      const scan = await scanUsage(tmp.dir, 'workbuddy', ts);
      expect(scan.bySession.size).toBe(0);
      expect(scan.byCwd.size).toBe(0);
      expect(scan.days.size).toBe(0);
      expect(scan.workBySession.get(sid)?.get(dayKey(ts)) ?? 0).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });

  it('Claude 历史会话用同一详情历史函数提取真实对话', () => {
    const tmp = tempDir('parity-claude-');
    try {
      const file = join(tmp.dir, 's.jsonl');
      const ts = Date.parse('2026-12-27T10:00:00Z');
      writeFileSync(file, [
        JSON.stringify({ type: 'user', timestamp: new Date(ts).toISOString(), message: { content: '请帮我看这段代码' }, uuid: 'u1' }),
        JSON.stringify({ type: 'assistant', timestamp: new Date(ts + 5000).toISOString(), message: { id: 'm1', content: [{ type: 'text', text: '好的，我来分析一下' }] }, uuid: 'a1' }),
      ].join('\n'));
      const items = desktopActivitiesSync('claude', 's1', file, ts + 5000);
      expect(items.length).toBe(2);
      expect(items[0].kind).toBe('prompt');
      expect(items[0].text).toContain('请帮我看这段代码');
      expect(items[1].kind).toBe('respond');
      expect(items[1].text).toContain('好的');
      expect(items[0].at).toBeLessThan(items[1].at);
    } finally {
      tmp.cleanup();
    }
  });

  it('历史回填把最新一条设为当前气泡，且不进实时 feed', () => {
    const now = Date.parse('2026-12-27T20:00:00Z');
    const office = new Office({
      names: new NameStore(null),
      version: 't',
      startedAt: now,
      now: () => now,
      accounts: () => [],
      sources: () => [],
      accountName: () => undefined,
    });
    office.addMain({ id: '.cursor:s2', account: '.cursor', sessionId: 's2', cwd: '/tmp/proj', role: 'Cursor', startedAt: now, status: 'idle' });
    addBackfilledHistory(office, '.cursor:s2', [
      { id: 'm1', at: now - 10_000, kind: 'prompt', icon: '📨', text: '旧指令' },
      { id: 'm2', at: now - 5_000, kind: 'respond', icon: '💬', text: '最新回复' },
    ]);
    expect(office.get('.cursor:s2')!.activity?.text).toBe('最新回复');
    expect(office.recentFeed(10).length).toBe(0);
  });
});

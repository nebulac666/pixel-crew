import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AgentInfo, OfficeSnapshot, RoomInfo } from '../../shared/types';
import { tempDir, writeLines } from '../test/fixtures';
import { applyUsageToSnapshot, collectUsage, collectUsageBySession } from './usage-aggregate';

/** 构造本地自然日的时刻，避免受时区与 UTC 日期边界影响。 */
function localAt(dayOffset: number, hour: number): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, 0, 0).getTime();
}

const wbLine = (sessionId: string, ts: number, tokens: number, cwd?: string, inputTokens = tokens, outputTokens = 0) =>
  JSON.stringify({
    sessionId,
    timestamp: ts,
    ...(cwd ? { cwd } : {}),
    providerData: { conversationRequestId: 'req-1', usage: { inputTokens, outputTokens, totalTokens: tokens } },
  });

const wbFallbackLine = (sessionId: string, ts: number, tokens: number, cwd?: string) =>
  JSON.stringify({ sessionId, timestamp: ts, ...(cwd ? { cwd } : {}), message: { usage: { total_tokens: tokens } } });

const codexMetaLine = (threadId: string, ts: number, cwd?: string) =>
  JSON.stringify({
    timestamp: new Date(ts).toISOString(),
    type: 'session_meta',
    payload: { id: threadId, cwd: cwd ?? '/tmp/demo' },
  });

const codexCountLine = (ts: number, tokens: number) =>
  JSON.stringify({
    timestamp: new Date(ts).toISOString(),
    type: 'token_count',
    payload: { type: 'token_count', info: { last_token_usage: { total_tokens: tokens } } },
  });

function agent(id: string, sessionId: string, roomId: string): AgentInfo {
  return {
    id,
    sessionId,
    roomId,
    kind: 'main',
    name: id,
    look: 'm',
    role: 'Agente principal',
    account: '.workbuddy',
    status: 'idle',
    recent: [],
    tasks: [],
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
    startedAt: 0,
    lastEventAt: 0,
    statusSince: 0,
    seed: 1,
  };
}

function room(id: string): RoomInfo {
  return { id, name: id, path: `/tmp/${id}`, slot: 0, seed: 1, createdAt: 0 };
}

function snap(agents: AgentInfo[], rooms: RoomInfo[]): OfficeSnapshot {
  return { rev: 1, serverTime: 0, rooms, agents, accounts: [], meta: { demo: false, sources: [], startedAt: 0, version: 'test' } };
}

describe('collectUsage / collectUsageBySession', () => {
  it('逐请求求和（含缓存命中）并按会话与本地自然日归桶，支持 fallback 字段', async () => {
    const tmp = tempDir('usage-agg-');
    try {
      const wb = join(tmp.dir, 'workbuddy');
      const cx = join(tmp.dir, 'codex');
      const today = localAt(0, 12);
      const yesterday = localAt(-1, 20);
      const fileA = join(wb, 'projects', 'proj-a', 'wb-1.jsonl');
      const fileB = join(wb, 'projects', 'proj-b', 'wb-2.jsonl');
      writeLines(fileA, [
        wbLine('wb-1', yesterday, 100, '/tmp/r1'),
        wbLine('wb-1', yesterday, 200, '/tmp/r1'),
        wbLine('wb-1', today, 30, '/tmp/r1'),
        wbLine('wb-1', today, 40, '/tmp/r1'),
      ]);
      writeLines(fileB, [wbFallbackLine('wb-2', today, 55, '/tmp/r1')]);

      const usage = await collectUsageBySession({ workbuddyDir: wb, codexDir: cx, now: today });
      expect(usage.get('wb-1')).toEqual({ total: 370, day: 70, workTotal: 0, workDay: 0 });
      expect(usage.get('wb-2')).toEqual({ total: 55, day: 55, workTotal: 0, workDay: 0 });
      expect(usage.size).toBe(2);

      // 房间按工作空间 cwd 汇总该目录下全部会话（含不在场会话）
      const all = await collectUsage({ workbuddyDir: wb, codexDir: cx, now: today });
      expect(all.rooms.get('/tmp/r1')).toEqual({ total: 425, day: 125, workTotal: 0, workDay: 0 });
    } finally {
      tmp.cleanup();
    }
  });

  it('解析 Codex token_count 并按 session_meta / 文件名的 thread_id 归组', async () => {
    const tmp = tempDir('usage-agg-');
    try {
      const wb = join(tmp.dir, 'workbuddy');
      const cx = join(tmp.dir, 'codex');
      const today = localAt(0, 12);
      const yesterday = localAt(-1, 9);
      const thread1 = '01a28e35-ab6d-79b2-812c-e73ea94807b4';
      const thread2 = '02b39f46-ab6d-79b2-812c-e73ea94807b5';
      const rollout = join(cx, 'sessions', '2026', '12', '19', `rollout-2026-12-19T09-00-00-${thread1}.jsonl`);
      writeLines(rollout, [
        codexMetaLine(thread1, yesterday, '/tmp/codex-room'),
        codexCountLine(yesterday, 500),
        codexCountLine(today, 80),
        codexCountLine(today, 20),
      ]);
      const rollout2 = join(cx, 'sessions', '2026', '12', '19', `rollout-2026-12-19T10-00-00-${thread2}.jsonl`);
      writeLines(rollout2, [codexMetaLine(thread2, today, '/tmp/codex-room'), codexCountLine(today, 12)]);

      const all = await collectUsage({ workbuddyDir: wb, codexDir: cx, now: today });
      expect(all.sessions.get(thread1)).toEqual({ total: 600, day: 100, workTotal: 0, workDay: 0 });
      expect(all.sessions.get(thread2)).toEqual({ total: 12, day: 12, workTotal: 0, workDay: 0 });
      expect(all.rooms.get('/tmp/codex-room')).toEqual({ total: 612, day: 112, workTotal: 0, workDay: 0 });
    } finally {
      tmp.cleanup();
    }
  });

  it('按 Codex token_count 的真实活动间隔累计会话与房间工作时长', async () => {
    const tmp = tempDir('usage-agg-');
    try {
      const wb = join(tmp.dir, 'workbuddy');
      const cx = join(tmp.dir, 'codex');
      const today = localAt(0, 12);
      const thread = '01a28e35-ab6d-79b2-812c-e73ea94807b4';
      const rollout = join(cx, 'sessions', '2026', '12', '19', `rollout-2026-12-19T09-00-00-${thread}.jsonl`);
      writeLines(rollout, [
        codexMetaLine(thread, today, '/tmp/codex-work'),
        codexCountLine(today, 100),
        codexCountLine(today + 5 * 60_000, 40),
      ]);
      const all = await collectUsage({ workbuddyDir: wb, codexDir: cx, now: today + 5 * 60_000 });
      expect(all.sessions.get(thread)).toEqual({ total: 140, day: 140, workTotal: 5, workDay: 5 });
      expect(all.rooms.get('/tmp/codex-work')).toEqual({ total: 140, day: 140, workTotal: 5, workDay: 5 });
    } finally {
      tmp.cleanup();
    }
  });

  it('调用过子智能体时给出「本人 / 子智能体」用量与工作时长拆分', async () => {
    const tmp = tempDir('usage-split-');
    try {
      const wb = join(tmp.dir, 'workbuddy');
      const cx = join(tmp.dir, 'codex');
      const today = localAt(0, 12);
      const t1 = today + 5 * 60_000;
      const parent = 'wb-parent';
      const cwd = '/tmp/split-room';
      const workLine = (sessionId: string, ts: number, tokens: number) => JSON.stringify({
        sessionId,
        timestamp: ts,
        cwd,
        type: 'function_call',
        name: 'Read',
        providerData: { usage: { inputTokens: tokens, outputTokens: 0, totalTokens: tokens } },
      });
      writeLines(join(wb, 'projects', 'p', `${parent}.jsonl`), [workLine(parent, today, 100), workLine(parent, t1, 200)]);
      writeLines(join(wb, 'projects', 'p', parent, 'subagents', 'agent-sub1.jsonl'), [
        workLine('sub-ulid', today, 300),
        workLine('sub-ulid', t1, 400),
      ]);

      const all = await collectUsage({ workbuddyDir: wb, codexDir: cx, now: t1 });
      expect(all.sessions.get(parent)).toEqual({ total: 1000, day: 1000, workTotal: 10, workDay: 10 });
      expect(all.subSessions.get(parent)).toEqual({ total: 700, day: 700, workTotal: 5, workDay: 5 });

      const next = applyUsageToSnapshot(
        snap([agent('a1', parent, 'r1')], [room('r1')]),
        all.sessions,
        all.rooms,
        undefined,
        all.subSessions,
      );
      expect(next.agents[0].usage).toEqual({
        total: 1000,
        day: 1000,
        workTotal: 10,
        workDay: 10,
        self: { total: 300, day: 300, workTotal: 5, workDay: 5 },
        sub: { total: 700, day: 700, workTotal: 5, workDay: 5 },
      });
    } finally {
      tmp.cleanup();
    }
  });

  it('5 分钟内复用缓存，超过 5 分钟重新扫描', async () => {
    const tmp = tempDir('usage-agg-');
    try {
      const wb = join(tmp.dir, 'workbuddy');
      const cx = join(tmp.dir, 'codex');
      const now = localAt(0, 12);
      const file = join(wb, 'projects', 'p', 'wb-cache.jsonl');
      writeLines(file, [wbLine('wb-cache', now, 100)]);

      const first = await collectUsageBySession({ workbuddyDir: wb, codexDir: cx, now });
      expect(first.get('wb-cache')).toEqual({ total: 100, day: 100, workTotal: 0, workDay: 0 });

      appendFileSync(file, `${wbLine('wb-cache', now, 50)}\n`);
      const cached = await collectUsageBySession({ workbuddyDir: wb, codexDir: cx, now: now + 60_000 });
      expect(cached.get('wb-cache')).toEqual({ total: 100, day: 100, workTotal: 0, workDay: 0 });

      const refreshed = await collectUsageBySession({ workbuddyDir: wb, codexDir: cx, now: now + 5 * 60_000 });
      expect(refreshed.get('wb-cache')).toEqual({ total: 150, day: 150, workTotal: 0, workDay: 0 });
    } finally {
      tmp.cleanup();
    }
  });
});

describe('applyUsageToSnapshot', () => {
  it('给 agent 写会话用量、给房间写全部历史用量，且不修改原快照', () => {
    const a1 = agent('a1', 's1', 'r1');
    const a2 = agent('a2', 's2', 'r1');
    const a3 = agent('a3', 's3', 'r2');
    const r1 = room('r1');
    const r2 = room('r2');
    const original = snap([a1, a2, a3], [r1, r2]);
    const sessions = new Map([
      ['s1', { total: 300, day: 30 }],
      ['s2', { total: 200, day: 20 }],
      ['s3', { total: 50, day: 5 }],
    ]);
    const rooms = new Map([
      ['/tmp/r1', { total: 9_999, day: 999 }],
      ['/tmp/r2', { total: 50, day: 5 }],
    ]);

    const next = applyUsageToSnapshot(original, sessions, rooms);
    expect(next).not.toBe(original);
    expect(original.agents[0].usage).toBeUndefined();
    expect(original.rooms[0].usage).toBeUndefined();

    expect(next.agents.map((a) => a.usage)).toEqual([
      { total: 300, day: 30, workTotal: 0, workDay: 0 },
      { total: 200, day: 20, workTotal: 0, workDay: 0 },
      { total: 50, day: 5, workTotal: 0, workDay: 0 },
    ]);
    // 房间用全历史目录统计，不受当前在场小人限制
    expect(next.rooms[0].usage).toEqual({ total: 9_999, day: 999, workTotal: 0, workDay: 0 });
    expect(next.rooms[1].usage).toEqual({ total: 50, day: 5, workTotal: 0, workDay: 0 });
  });

  it('没有 rooms 参数时回退为房间内当前 agent 求和', () => {
    const original = snap([agent('a1', 's1', 'r1'), agent('a2', 's2', 'r1')], [room('r1'), room('r2')]);
    const sessions = new Map([
      ['s1', { total: 300, day: 30 }],
      ['s2', { total: 200, day: 20 }],
    ]);
    const next = applyUsageToSnapshot(original, sessions);
    expect(next.rooms[0].usage).toEqual({ total: 500, day: 50, workTotal: 0, workDay: 0 });
    expect(next.rooms[1].usage).toEqual({ total: 0, day: 0, workTotal: 0, workDay: 0 });
  });

  it('给 WorkBuddy agent 注入真实详情统计，不覆盖 Codex 已有的 stats', () => {
    const wb = agent('a1', 's1', 'r1');
    const cx = agent('a2', 't1', 'r1');
    cx.provider = 'codex';
    cx.account = '.codex';
    const codexStats = { toolCalls: 42, tokensIn: 1000, tokensOut: 200, subagents: 2 };
    cx.stats = codexStats;
    const original = snap([wb, cx], [room('r1')]);
    const stats = new Map([['s1', { toolCalls: 7, tokensIn: 3500, tokensOut: 120, subagents: 3 }]]);

    const next = applyUsageToSnapshot(original, new Map(), undefined, stats);
    expect(next.agents[0].stats).toEqual({ toolCalls: 7, tokensIn: 3500, tokensOut: 120, subagents: 3 });
    expect(original.agents[0].stats).toEqual({ toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 });
    expect(next.agents[1].stats).toEqual(codexStats);
  });

  it('没有匹配数据的 agent 与房间优雅处理', () => {
    const original = snap([agent('a1', 's-missing', 'r1')], [room('r1'), room('r2')]);
    const next = applyUsageToSnapshot(original, new Map());
    expect(next.agents[0].usage).toBeUndefined();
    expect(next.rooms[0].usage).toEqual({ total: 0, day: 0, workTotal: 0, workDay: 0 });
    expect(next.rooms[1].usage).toEqual({ total: 0, day: 0, workTotal: 0, workDay: 0 });
  });
});

describe('Claude 用量聚合', () => {
  it('扫描 Claude projects 并按会话、房间和本人/子智能体拆分注入快照', async () => {
    const tmp = tempDir('usage-claude-');
    try {
      const root = join(tmp.dir, 'projects', 'p');
      const sid = 'claude-s1';
      const cwd = '/tmp/claude-room';
      const now = localAt(0, 12);
      const line = (id: string, input: number, output: number) => JSON.stringify({
        type: 'assistant',
        timestamp: new Date(now).toISOString(),
        cwd,
        message: { id, usage: { input_tokens: input, output_tokens: output, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } },
      });
      writeLines(join(root, `${sid}.jsonl`), [line('m1', 100, 20), line('m2', 50, 10)]);
      writeLines(join(root, sid, 'subagents', 'agent-sub1.jsonl'), [line('s1', 30, 10)]);

      const all = await collectUsage({ workbuddyDir: tmp.dir, codexDir: tmp.dir, claudeDir: tmp.dir, now });
      expect(all.sessions.get(sid)).toEqual({ total: 220, day: 220, workTotal: 0, workDay: 0 });
      expect(all.rooms.get(cwd)).toEqual({ total: 220, day: 220, workTotal: 0, workDay: 0 });
      expect(all.subSessions.get(sid)).toEqual({ total: 40, day: 40, workTotal: 0, workDay: 0 });
      expect(all.stats.get(sid)).toEqual({ toolCalls: 0, tokensIn: 180, tokensOut: 40, subagents: 0 });

      const a = agent('c1', sid, cwd);
      a.provider = 'claude';
      a.account = '.claude';
      const next = applyUsageToSnapshot(snap([a], [room(cwd)]), all.sessions, all.rooms, all.stats, all.subSessions);
      expect(next.agents[0].usage).toEqual({
        total: 220, day: 220, workTotal: 0, workDay: 0,
        self: { total: 180, day: 180, workTotal: 0, workDay: 0 },
        sub: { total: 40, day: 40, workTotal: 0, workDay: 0 },
      });
      expect(next.agents[0].stats).toEqual({ toolCalls: 0, tokensIn: 180, tokensOut: 40, subagents: 0 });
    } finally {
      tmp.cleanup();
    }
  });
});

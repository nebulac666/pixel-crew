import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir, writeLines } from '../test/fixtures';
import { dayKey, invalidateUsageCache, scanUsage } from './token-usage';

function localAt(dayOffset: number, hour: number, minute = 0): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, minute, 0).getTime();
}

describe('token 自然日归桶与 cwd 归属', () => {
  it('23:55 仍属于当天，只有跨过本地午夜才进入次日', () => {
    const late = localAt(0, 23, 55);
    const after = localAt(1, 0, 1);
    expect(dayKey(late)).toBe(dayKey(Date.now()));
    expect(dayKey(after)).not.toBe(dayKey(late));
  });

  it('逐条求和含缓存命中的处理 token，并按 cwd 与本地自然日归桶', async () => {
    const tmp = tempDir('token-day-');
    try {
      const root = join(tmp.dir, 'projects', 'p');
      const sid = 's-1';
      const cwd = '/tmp/my-room';
      const tLate = localAt(0, 23, 55);
      const tNext = localAt(1, 0, 2);
      const line = (ts: number, total: number) => JSON.stringify({
        sessionId: sid,
        timestamp: ts,
        cwd,
        providerData: { usage: { inputTokens: total, outputTokens: 0, totalTokens: total } },
      });
      writeLines(join(root, `${sid}.jsonl`), [line(tLate, 1000), line(tLate, 200), line(tNext, 500)]);
      const scan = await scanUsage(root, 'workbuddy', tNext);
      expect(scan.days.get(dayKey(tLate))).toBe(1200);
      expect(scan.days.get(dayKey(tNext))).toBe(500);
      expect(scan.byCwd.get(cwd)?.get(dayKey(tLate))).toBe(1200);
      expect(scan.byCwd.get(cwd)?.get(dayKey(tNext))).toBe(500);
    } finally {
      tmp.cleanup();
    }
  });

  it('解析 WorkBuddy 工具调用、输入/输出 token 与子智能体，并归属到父会话', async () => {
    const tmp = tempDir('token-stats-');
    try {
      const root = join(tmp.dir, 'projects', 'p');
      const sid = 'wb-parent';
      const cwd = '/tmp/wb-room';
      const ts = localAt(0, 10);
      const usageLine = (tokens: number, input: number, output: number) => JSON.stringify({
        sessionId: sid,
        timestamp: ts,
        cwd,
        type: 'message',
        providerData: { usage: { inputTokens: input, outputTokens: output, totalTokens: tokens } },
      });
      const callLine = () => JSON.stringify({ sessionId: sid, timestamp: ts, type: 'function_call', name: 'Read' });
      writeLines(join(root, `${sid}.jsonl`), [
        usageLine(1000, 900, 100),
        usageLine(500, 400, 100),
        callLine(),
        callLine(),
      ]);
      // 子智能体文件里的 sessionId 是子智能体自己的 ULID，不能当父会话 ID
      writeLines(join(root, sid, 'subagents', 'agent-sub1.jsonl'), [
        JSON.stringify({ sessionId: '01a27385-af0b-7175-9603-6b422e7807dc', timestamp: ts, cwd, type: 'function_call', name: 'Bash' }),
        JSON.stringify({
          sessionId: '01a27385-af0b-7175-9603-6b422e7807dc',
          timestamp: ts,
          cwd,
          type: 'message',
          providerData: { usage: { inputTokens: 300, outputTokens: 50, totalTokens: 350 } },
        }),
      ]);

      const scan = await scanUsage(root, 'workbuddy', ts);
      expect(scan.statsBySession.get(sid)).toEqual({ toolCalls: 3, tokensIn: 1600, tokensOut: 250, subagents: 1 });
      expect(scan.statsBySession.has('01a27385-af0b-7175-9603-6b422e7807dc')).toBe(false);
      expect([...scan.bySession.keys()]).toEqual([sid]);
      expect(scan.bySession.get(sid)?.get(dayKey(ts))).toBe(1850);
      expect(scan.subBySession.get(sid)?.get(dayKey(ts))).toBe(350);
      expect(scan.byCwd.get(cwd)?.get(dayKey(ts))).toBe(1850);
    } finally {
      tmp.cleanup();
    }
  });

  it('按真实活动间隔累计工作时长，超过 30 分钟视为空闲，并跨本地自然日拆分', async () => {
    const tmp = tempDir('token-work-');
    try {
      const root = join(tmp.dir, 'projects', 'p');
      const sid = 'wb-work';
      const cwd = '/tmp/work-room';
      const at = (dayOffset: number, hour: number, minute: number) => localAt(dayOffset, hour, minute);
      const line = (ts: number) => JSON.stringify({
        sessionId: sid,
        timestamp: ts,
        cwd,
        type: 'function_call',
        name: 'Read',
        providerData: { usage: { inputTokens: 100, outputTokens: 10, totalTokens: 110 } },
      });
      // 10:00~10:05（5 分钟）、隔 2 小时空闲、12:05~12:10（5 分钟）、
      // 昨天 23:55 ~ 今天 00:05（跨午夜各 5 分钟）。
      writeLines(join(root, `${sid}.jsonl`), [
        line(at(-1, 23, 55)),
        line(at(0, 0, 5)),
        line(at(0, 10, 0)),
        line(at(0, 10, 5)),
        line(at(0, 12, 5)),
        line(at(0, 12, 10)),
      ]);
      const scan = await scanUsage(root, 'workbuddy', at(0, 12, 10));
      const today = dayKey(at(0, 12, 10));
      const yesterday = dayKey(at(-1, 23, 55));
      expect(scan.workBySession.get(sid)?.get(today)).toBe(15 * 60_000);
      expect(scan.workBySession.get(sid)?.get(yesterday)).toBe(5 * 60_000);
      expect(scan.workByCwd.get(cwd)?.get(today)).toBe(15 * 60_000);
    } finally {
      tmp.cleanup();
    }
  });

  it('Codex 子智能体 rollout 的 token 与工作时长累加到调用它的主会话', async () => {
    const tmp = tempDir('token-codex-sub-');
    try {
      const root = join(tmp.dir, 'sessions', '2026', '12', '27');
      const parent = '019ec0a0-439d-7bf2-89e7-ee52d5a5a6cc';
      const child = '01a2637e-e440-78f2-8c83-9974afdfe17f';
      const parentCwd = '/tmp/parent-room';
      const childCwd = '/tmp/parent-room/sub';
      const t0 = localAt(0, 10);
      const t1 = localAt(0, 10, 5);
      const iso = (ts: number) => new Date(ts).toISOString();
      const token = (ts: number, n: number) => JSON.stringify({
        timestamp: iso(ts),
        type: 'event_msg',
        payload: { type: 'token_count', info: { last_token_usage: { total_tokens: n } } },
      });
      writeLines(join(root, `rollout-2026-12-27T09-00-00-${parent}.jsonl`), [
        JSON.stringify({ timestamp: iso(t0), type: 'session_meta', payload: { id: parent, cwd: parentCwd, source: 'vscode' } }),
        token(t0, 1000),
        token(t1, 500),
      ]);
      writeLines(join(root, `rollout-2026-12-27T09-01-00-${child}.jsonl`), [
        JSON.stringify({
          timestamp: iso(t0),
          type: 'session_meta',
          payload: {
            id: child,
            cwd: childCwd,
            thread_source: 'subagent',
            source: { subagent: { thread_spawn: { parent_thread_id: parent } } },
          },
        }),
        token(t0, 300),
        token(t1, 200),
      ]);
      const scan = await scanUsage(root, 'codex', t1);
      expect([...scan.bySession.keys()]).toEqual([parent]);
      expect(scan.bySession.get(parent)?.get(dayKey(t1))).toBe(2000);
      expect(scan.days.get(dayKey(t1))).toBe(2000);
      expect(scan.byCwd.get(parentCwd)?.get(dayKey(t1))).toBe(1500);
      expect(scan.byCwd.get(childCwd)?.get(dayKey(t1))).toBe(500);
      // 主会话 5 分钟 + 子智能体 5 分钟 = 10 分钟
      expect(scan.workBySession.get(parent)?.get(dayKey(t1))).toBe(10 * 60_000);
      expect(scan.subBySession.get(parent)?.get(dayKey(t1))).toBe(500);
      expect(scan.subWorkBySession.get(parent)?.get(dayKey(t1))).toBe(5 * 60_000);
      expect(scan.workByCwd.get(parentCwd)?.get(dayKey(t1))).toBe(5 * 60_000);
      expect(scan.workByCwd.get(childCwd)?.get(dayKey(t1))).toBe(5 * 60_000);
    } finally {
      tmp.cleanup();
    }
  });
});

describe('invalidateUsageCache', () => {
  it('Codex rollout 新增 token_count 后，作废缓存即可在同一天立即重算', async () => {
    const tmp = tempDir('token-invalidate-');
    try {
      const root = join(tmp.dir, 'sessions');
      const thread = '0199b0c0-0000-7000-8000-000000000001';
      const file = join(root, '2026', '12', '27', `rollout-2026-12-27T09-00-00-${thread}.jsonl`);
      const now = localAt(0, 12);
      const line = (tokens: number) => JSON.stringify({
        timestamp: new Date(now).toISOString(),
        type: 'event_msg',
        payload: { type: 'token_count', info: { last_token_usage: { total_tokens: tokens } } },
      });
      writeLines(file, [line(100)]);
      expect((await scanUsage(root, 'codex', now)).days.get(dayKey(now))).toBe(100);
      appendFileSync(file, `${line(50)}\n`);
      expect((await scanUsage(root, 'codex', now + 60_000)).days.get(dayKey(now))).toBe(100);
      invalidateUsageCache(root, 'codex');
      expect((await scanUsage(root, 'codex', now + 60_000)).days.get(dayKey(now))).toBe(150);
    } finally {
      tmp.cleanup();
    }
  });
});

describe('Claude 会话用量', () => {
  it('含缓存命中逐请求求和，按 message.id 去重，子智能体归父会话并统计工作时长', async () => {
    const tmp = tempDir('token-claude-');
    try {
      const root = join(tmp.dir, 'projects', 'p');
      const sid = 'claude-parent';
      const cwd = '/tmp/claude-room';
      const t1 = localAt(0, 10);
      const t2 = localAt(0, 10, 5);
      const line = (id: string, ts: number, input: number, output: number, cacheRead = 0, cacheCreation = 0) => JSON.stringify({
        type: 'assistant',
        timestamp: new Date(ts).toISOString(),
        sessionId: sid,
        cwd,
        message: {
          id,
          model: 'claude-sonnet-4',
          usage: { input_tokens: input, output_tokens: output, cache_read_input_tokens: cacheRead, cache_creation_input_tokens: cacheCreation },
        },
      });
      writeLines(join(root, `${sid}.jsonl`), [
        line('m1', t1, 100, 20, 300, 50), // 470
        line('m1', t1, 100, 20, 300, 50), // 同一消息重复行：去重
        line('m2', t2, 80, 10),           // 90
        JSON.stringify({
          type: 'assistant', timestamp: new Date(t1).toISOString(), cwd,
          message: { id: 'mtool', content: [{ type: 'tool_use', name: 'Agent', input: {} }] },
        }),
      ]);
      writeLines(join(root, sid, 'subagents', 'agent-sub1.jsonl'), [line('s1', t1, 50, 10)]); // 60

      const scan = await scanUsage(root, 'claude', t2);
      expect(scan.days.get(dayKey(t1))).toBe(620);
      expect(scan.bySession.get(sid)?.get(dayKey(t1))).toBe(620);
      expect(scan.subBySession.get(sid)?.get(dayKey(t1))).toBe(60);
      expect(scan.byCwd.get(cwd)?.get(dayKey(t1))).toBe(620);
      expect(scan.workBySession.get(sid)?.get(dayKey(t1))).toBe(5 * 60_000);
      expect(scan.statsBySession.get(sid)).toEqual({ toolCalls: 1, tokensIn: 580, tokensOut: 40, subagents: 1 });
    } finally {
      tmp.cleanup();
    }
  });
});

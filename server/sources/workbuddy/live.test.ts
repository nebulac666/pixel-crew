import { mkdir, mkdtemp, utimes, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Office } from '../../model/office';
import { NameStore } from '../../model/names';
import { setQuiet } from '../../log';
import { WorkBuddyLive, tailState } from './live';

setQuiet(true);

const T0 = 1_760_000_000_000;
const line = (obj: Record<string, unknown>) => `${JSON.stringify(obj)}\n`;

async function withJsonl(records: Record<string, unknown>[], fn: (path: string, size: number) => Promise<void>) {
  const dir = await mkdtemp(join(tmpdir(), 'wb-live-'));
  const path = join(dir, 's.jsonl');
  const text = records.map(line).join('');
  await writeFile(path, text, 'utf8');
  try {
    await fn(path, Buffer.byteLength(text));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

describe('workbuddy tailState', () => {
  it('助手最终回复完成后回到 idle', async () => {
    await withJsonl([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>继续</user_query>' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 1000, content: '好了' },
    ], async (p, size) => {
      expect((await tailState(p, size))?.working).toBe(false);
    });
  });

  it('等待团队成员时（最后一条 message 是 completed，但仍有 function_call/reasoning）保持 working', async () => {
    await withJsonl([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>并行做这些</user_query>' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 1000, content: '先启动并行任务' },
      { type: 'function_call', name: 'Agent', timestamp: T0 + 2000 },
      { type: 'function_call_result', name: 'Agent', status: 'completed', timestamp: T0 + 3000 },
      { type: 'reasoning', timestamp: T0 + 4000 },
      { type: 'function_call', name: 'TaskOutput', timestamp: T0 + 5000 },
    ], async (p, size) => {
      const st = await tailState(p, size);
      expect(st?.working).toBe(true);
      expect(st?.prompt).toBe('并行做这些');
      expect(st?.lastAt).toBe(T0 + 5000);
    });
  });

  it('系统通知/队友完成通知不会唤醒工作，也不抹掉已完成的 idle', async () => {
    await withJsonl([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>做一下</user_query>' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 1000, content: '做完了' },
      { type: 'message', role: 'user', timestamp: T0 + 2000, content: '<teammate-message>completed</teammate-message>' },
      { type: 'message', role: 'user', timestamp: T0 + 3000, content: '<task-notification><status>completed</status></task-notification>' },
    ], async (p, size) => {
      expect((await tailState(p, size))?.working).toBe(false);
    });
  });
});

describe('WorkBuddyLive 回填与状态同步', () => {
  it('回填真实活动历史、空闲起点取上一次工作结束时间，重启后不丢消息也不重复', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-live-office-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 's1';
      const agentId = `.workbuddy:${sid}`;
      const cwd = '/p/room';
      const endAt = T0 + 30_000;
      const records = [
        { type: 'message', role: 'user', timestamp: T0, content: '<user_query>第一条任务</user_query>' },
        { type: 'function_call', name: 'Read', callId: 'c1', timestamp: T0 + 1000, arguments: '{"file_path":"/p/a.ts"}' },
        { type: 'function_call_result', callId: 'c1', status: 'completed', timestamp: T0 + 2000 },
        { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 3000, content: '好了' },
        { type: 'message', role: 'user', timestamp: T0 + 10_000, content: '<system-reminder>当前时间</system-reminder>' },
        { type: 'message', role: 'user', timestamp: T0 + 20_000, content: '<user_query>第二条任务</user_query>' },
        { type: 'message', role: 'assistant', status: 'completed', timestamp: endAt, content: '完成' },
      ];
      await mkdir(projects, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), records.map(line).join(''), 'utf8');
      const office = new Office({
        names: new NameStore(null),
        version: 't',
        startedAt: T0 + 600_000,
        accounts: () => [],
        sources: () => [],
        accountName: () => '.workbuddy',
        now: () => T0 + 600_000,
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd, role: 'Agente principal', startedAt: T0, status: 'idle', provider: 'workbuddy' });
      const accounts = () => [{ id: '.workbuddy', dir }];
      const live = new WorkBuddyLive({ office, accounts });
      await live.tick();
      const a = office.get(agentId)!;
      expect(a.status).toBe('idle');
      expect(a.lastWorkEndAt).toBe(endAt);
      expect(a.statusSince).toBe(endAt);
      expect(a.recent.map((x) => x.kind)).toEqual(['prompt', 'read', 'respond', 'prompt', 'respond']);
      expect(office.detail(agentId)!.history).toHaveLength(5);
      await live.tick();
      expect(office.detail(agentId)!.history).toHaveLength(5);
      // 模拟 OfficeCrew 重启：全新实例重新回填，历史不丢也不重复
      const restarted = new WorkBuddyLive({ office, accounts });
      await restarted.tick();
      expect(office.detail(agentId)!.history).toHaveLength(5);
      expect(office.get(agentId)!.statusSince).toBe(endAt);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('历史已完成的子智能体只留在统计里，不摆成 done 小人', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-sub-old-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 'parent';
      const subDir = join(projects, sid, 'subagents');
      const agentId = `.workbuddy:${sid}`;
      const subId = '.workbuddy:sub:agent-s1';
      const now = Date.now();
      const base = now - 600_000;
      await mkdir(subDir, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), [
        { type: 'message', role: 'user', timestamp: base, content: '<user_query>并行处理</user_query>' },
        { type: 'function_call', name: 'Agent', callId: 'a1', timestamp: base + 1000, arguments: '{"description":"研究"}' },
        { type: 'message', role: 'assistant', status: 'completed', timestamp: base + 5000, content: '已派出' },
      ].map(line).join(''), 'utf8');
      const subPath = join(subDir, 'agent-s1.jsonl');
      await writeFile(subPath, [
        { type: 'session-meta', sessionId: '01a2-sub', timestamp: base + 1000 },
        { type: 'message', role: 'user', timestamp: base + 1000, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 2000, arguments: '{"command":"echo hi"}' },
        { type: 'function_call_result', callId: 'b1', status: 'completed', timestamp: base + 3000 },
        { type: 'message', role: 'assistant', status: 'completed', timestamp: base + 4000, content: '研究完成' },
      ].map(line).join(''), 'utf8');
      // 模拟历史文件：最后写入远早于启动时刻（与 Claude BOOT_RECENT_MS 对照）
      const old = new Date(now - 600_000);
      await utimes(subPath, old, old);
      const office = new Office({
        names: new NameStore(null),
        version: 't',
        startedAt: now,
        accounts: () => [],
        sources: () => [],
        accountName: () => '.workbuddy',
        now: () => Date.now(),
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd: '/p/room', role: 'Agente principal', startedAt: base, status: 'idle', provider: 'workbuddy' });
      const live = new WorkBuddyLive({ office, accounts: () => [{ id: '.workbuddy', dir }] });
      await live.tick();
      expect(office.get(subId)).toBeUndefined();
      expect(office.list().filter((a) => a.kind === 'sub')).toHaveLength(0);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('正在工作的子智能体以新同事身份进入，完成后交付离开', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-sub-office-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 'parent';
      const subDir = join(projects, sid, 'subagents');
      const agentId = `.workbuddy:${sid}`;
      const subId = '.workbuddy:sub:agent-s2';
      const base = Date.now() - 10_000;
      await mkdir(subDir, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), [
        { type: 'message', role: 'user', timestamp: base, content: '<user_query>并行处理</user_query>' },
        { type: 'function_call', name: 'Agent', callId: 'a1', timestamp: base + 1000, arguments: '{"description":"研究"}' },
      ].map(line).join(''), 'utf8');
      const subPath = join(subDir, 'agent-s2.jsonl');
      await writeFile(subPath, [
        { type: 'session-meta', sessionId: '01a2-sub2', timestamp: base + 1000 },
        { type: 'message', role: 'user', timestamp: base + 1000, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 2000, arguments: '{"command":"echo hi"}' },
      ].map(line).join(''), 'utf8');
      // 让真实文件的 mtime 落在 90 秒启动窗口内
      const t0 = new Date(base + 2000);
      await utimes(join(projects, `${sid}.jsonl`), t0, t0);
      await utimes(subPath, t0, t0);
      const office = new Office({
        names: new NameStore(null),
        version: 't',
        startedAt: Date.now(),
        accounts: () => [],
        sources: () => [],
        accountName: () => '.workbuddy',
        now: () => Date.now(),
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd: '/p/room', role: 'Agente principal', startedAt: base, status: 'idle', provider: 'workbuddy' });
      const live = new WorkBuddyLive({ office, accounts: () => [{ id: '.workbuddy', dir }] });
      await live.tick();
      const sub = office.get(subId)!;
      expect(sub.kind).toBe('sub');
      expect(sub.parentId).toBe(agentId);
      expect(sub.status).toBe('working');
      expect(sub.stats.toolCalls).toBe(1);
      // 子智能体交付后离开
      await writeFile(subPath, [
        { type: 'session-meta', sessionId: '01a2-sub2', timestamp: base + 1000 },
        { type: 'message', role: 'user', timestamp: base + 1000, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 2000, arguments: '{"command":"echo hi"}' },
        { type: 'function_call_result', callId: 'b1', status: 'completed', timestamp: base + 3000 },
        { type: 'message', role: 'assistant', status: 'completed', timestamp: base + 4000, content: '研究完成' },
      ].map(line).join(''), 'utf8');
      await live.tick();
      expect(office.get(subId)?.status).toBe('done');
      expect(office.detail(subId)!.history.map((a) => a.kind)).toContain('done');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('主会话与子智能体都带上真实模型、任务与真实起止时刻', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-model-office-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 'parent';
      const subDir = join(projects, sid, 'subagents');
      const agentId = `.workbuddy:${sid}`;
      const subId = '.workbuddy:sub:agent-model';
      const base = Date.now() - 10_000;
      await mkdir(subDir, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), [
        { type: 'message', role: 'user', timestamp: base, content: '<user_query>并行处理</user_query>', providerData: { model: 'hy4.1-flash' } },
        { type: 'function_call', name: 'Agent', callId: 'a1', timestamp: base + 1000, arguments: '{"description":"研究"}', providerData: { model: 'hy4.1-flash' } },
        {
          type: 'function_call_result', name: 'TaskCreate', callId: 't1', status: 'completed', timestamp: base + 1500,
          providerData: { model: 'hy4.1-flash', toolResult: { todos: [{ id: '1', content: '研究', status: 'in_progress' }] } },
        },
      ].map(line).join(''), 'utf8');
      const subPath = join(subDir, 'agent-model.jsonl');
      await writeFile(subPath, [
        { type: 'session-meta', sessionId: '01a2-sub-model', timestamp: base + 1000 },
        { type: 'message', role: 'user', timestamp: base + 1000, content: '<system-reminder>注入</system-reminder>', providerData: { model: '<synthetic>' } },
        { type: 'message', role: 'user', timestamp: base + 1100, content: '研究任务', providerData: { model: 'deepseek-v4-pro' } },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 2000, arguments: '{"command":"echo hi"}', providerData: { model: 'deepseek-v4-pro', usage: { totalTokens: 500, inputTokens: 400, outputTokens: 100 } } },
      ].map(line).join(''), 'utf8');
      const fresh = new Date(base + 2000);
      await utimes(join(projects, `${sid}.jsonl`), fresh, fresh);
      await utimes(subPath, fresh, fresh);
      const office = new Office({
        names: new NameStore(null), version: 't', startedAt: Date.now(),
        accounts: () => [], sources: () => [], accountName: () => '.workbuddy', now: () => Date.now(),
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd: '/p/room', role: 'WorkBuddy', startedAt: base, status: 'idle', provider: 'workbuddy' });
      const live = new WorkBuddyLive({ office, accounts: () => [{ id: '.workbuddy', dir }] });
      await live.tick();

      const main = office.get(agentId)!;
      expect(main.model).toBe('hy4.1-flash');
      expect(main.tasks).toEqual([{ id: '1', title: '研究', status: 'in_progress' }]);
      expect(main.lastEventAt).toBe(base + 1500);
      expect(main.stats).toEqual({ toolCalls: 1, tokensIn: 0, tokensOut: 0, subagents: 1 });

      const sub = office.get(subId)!;
      expect(sub.kind).toBe('sub');
      expect(sub.parentId).toBe(agentId);
      expect(sub.model).toBe('deepseek-v4-pro');
      expect(sub.background).toBeFalsy();
      expect(sub.startedAt).toBe(base + 1000);
      expect(sub.status).toBe('working');
      expect(sub.stats).toEqual({ toolCalls: 1, tokensIn: 400, tokensOut: 100, subagents: 0 });
      expect(sub.title).toBe('研究任务');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('子智能体交付后再被写入会撤销离开倒计时并重新工作', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-sub-reactivate-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 'parent';
      const subDir = join(projects, sid, 'subagents');
      const agentId = `.workbuddy:${sid}`;
      const subId = '.workbuddy:sub:agent-revive';
      let clock = Date.now();
      const base = clock - 10_000;
      await mkdir(subDir, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), [], 'utf8');
      const subPath = join(subDir, 'agent-revive.jsonl');
      const rows: Record<string, unknown>[] = [
        { type: 'message', role: 'user', timestamp: base, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 1000, arguments: '{"command":"echo hi"}' },
      ];
      await writeFile(subPath, rows.map(line).join(''), 'utf8');
      const t0 = new Date(base + 1000);
      await utimes(join(projects, `${sid}.jsonl`), t0, t0);
      await utimes(subPath, t0, t0);
      const office = new Office({
        names: new NameStore(null), version: 't', startedAt: clock,
        accounts: () => [], sources: () => [], accountName: () => '.workbuddy', now: () => clock,
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd: '/p/room', role: 'WorkBuddy', startedAt: base, status: 'idle', provider: 'workbuddy' });
      const live = new WorkBuddyLive({ office, accounts: () => [{ id: '.workbuddy', dir }] });
      await live.tick();
      expect(office.get(subId)?.status).toBe('working');
      // 交付：最终回复完成后超过 3 秒宽限期，子智能体进入 done。
      rows.push({ type: 'function_call_result', callId: 'b1', status: 'completed', timestamp: base + 1500 });
      rows.push({ type: 'message', role: 'assistant', status: 'completed', timestamp: base + 2000, content: '研究完成' });
      await writeFile(subPath, rows.map(line).join(''), 'utf8');
      await utimes(subPath, t0, t0);
      await live.tick();
      expect(office.get(subId)?.status).toBe('done');

      // 超过 25 秒交付宽限期后，子智能体 jsonl 又写入了新活动。
      clock += 30_000;
      rows.push({ type: 'function_call', name: 'Bash', callId: 'b2', timestamp: clock, arguments: '{"command":"echo again"}' });
      await writeFile(subPath, rows.map(line).join(''), 'utf8');
      const t1 = new Date(clock);
      await utimes(subPath, t1, t1);
      await live.tick();
      expect(office.get(subId)?.status).toBe('working');
      clock += 60_000;
      office.commit();
      expect(office.get(subId)).toBeDefined();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('子智能体自身尚未写出模型时继承父会话模型', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wb-sub-model-'));
    try {
      const projects = join(dir, 'projects', 'p');
      const sid = 'parent';
      const subDir = join(projects, sid, 'subagents');
      const agentId = `.workbuddy:${sid}`;
      const subId = '.workbuddy:sub:agent-model';
      const base = Date.now() - 2_000;
      await mkdir(subDir, { recursive: true });
      await writeFile(join(projects, `${sid}.jsonl`), [], 'utf8');
      const subPath = join(subDir, 'agent-model.jsonl');
      await writeFile(subPath, [
        { type: 'message', role: 'user', timestamp: base, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 1000, arguments: '{"command":"echo hi"}' },
      ].map(line).join(''), 'utf8');
      const t0 = new Date(base + 1000);
      await utimes(join(projects, `${sid}.jsonl`), t0, t0);
      await utimes(subPath, t0, t0);
      const office = new Office({
        names: new NameStore(null), version: 't', startedAt: Date.now(),
        accounts: () => [], sources: () => [], accountName: () => '.workbuddy', now: () => Date.now(),
      });
      office.addMain({ id: agentId, account: '.workbuddy', sessionId: sid, cwd: '/p/room', role: 'WorkBuddy', startedAt: base, status: 'idle', provider: 'workbuddy' });
      office.applyTranscript(agentId, { tasks: [], stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 }, model: 'hy4.1-flash' });
      const live = new WorkBuddyLive({ office, accounts: () => [{ id: '.workbuddy', dir }] });
      await live.tick();
      expect(office.get(subId)?.model).toBe('hy4.1-flash');
      await writeFile(subPath, [
        { type: 'message', role: 'user', timestamp: base, content: '研究任务' },
        { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: base + 1000, arguments: '{"command":"echo hi"}' },
        { type: 'function_call_result', callId: 'b1', status: 'completed', timestamp: base + 2000, providerData: { model: 'deepseek-v4-pro' } },
      ].map(line).join(''), 'utf8');
      await utimes(subPath, t0, t0);
      await live.tick();
      expect(office.get(subId)?.model).toBe('deepseek-v4-pro');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

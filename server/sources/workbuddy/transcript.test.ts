import { describe, expect, it } from 'vitest';
import { createWorkBuddyState, extractWorkBuddyModel, isSystemNotice, parseWorkBuddyLine, pendingShellJobs, SHELL_WAIT_MS } from './transcript';

const T0 = 1_800_000_000_000;
const line = (obj: Record<string, unknown>) => JSON.stringify(obj);

function parseAll(records: Record<string, unknown>[], agentId = 'wb:s1') {
  const state = createWorkBuddyState();
  const activities = [];
  for (const r of records) {
    const out = parseWorkBuddyLine(line(r), agentId, state);
    if (out) activities.push(...out.activities);
  }
  return { state, activities };
}

describe('WorkBuddy transcript 规则（对齐 Claude/Codex）', () => {
  it('真实用户指令与工具调用生成与 Claude/Codex 一致的活动气泡', () => {
    const { state, activities } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>修复登录页</user_query>' },
      { type: 'function_call', name: 'Read', callId: 'c1', timestamp: T0 + 1000, arguments: '{"file_path":"/p/src/Login.tsx"}' },
      { type: 'function_call_result', callId: 'c1', status: 'completed', timestamp: T0 + 2000, output: { type: 'text', text: 'ok' } },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 3000, content: '已修复' },
    ]);
    expect(activities.map((a) => a.kind)).toEqual(['prompt', 'read', 'respond']);
    expect(activities[0].detail).toBe('修复登录页');
    expect(activities[1].icon).toBe('📖');
    expect(activities[1].tool).toBe('Read');
    expect(state.status).toBe('idle');
    expect(state.lastWorkEndAt).toBe(T0 + 3000);
  });

  it('AskUserQuestion 未答复 → waiting，答复后回到 working，最终 completed → idle', () => {
    const ask = { type: 'function_call', name: 'AskUserQuestion', callId: 'q1', timestamp: T0 + 1000, arguments: JSON.stringify({ questions: [{ question: '选哪种方案？' }] }) };
    const { state, activities } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>做个方案</user_query>' },
      ask,
    ]);
    expect(state.status).toBe('waiting');
    expect(state.waitingFor).toBe('选哪种方案？');
    expect(activities[1].kind).toBe('ask');
    expect(activities[1].questions?.length).toBe(1);

    parseWorkBuddyLine(line({ type: 'function_call_result', callId: 'q1', status: 'completed', timestamp: T0 + 2000 }), 'wb:s1', state);
    expect(state.status).toBe('working');
    parseWorkBuddyLine(line({ type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 5000, content: '完成' }), 'wb:s1', state);
    expect(state.status).toBe('idle');
    expect(state.lastWorkEndAt).toBe(T0 + 5000);
  });

  it('超过 10 秒未返回的 Bash 进入 shell 等待命令', () => {
    const { state } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>跑测试</user_query>' },
      { type: 'function_call', name: 'Bash', callId: 'b1', timestamp: T0 + 1000, arguments: '{"command":"npm test","description":"运行测试"}' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 2000, content: '正在跑' },
    ]);
    expect(state.status).toBe('working');
    expect(pendingShellJobs(state, T0 + 1000 + SHELL_WAIT_MS - 1)).toHaveLength(0);
    expect(pendingShellJobs(state, T0 + 1000 + SHELL_WAIT_MS + 1)).toHaveLength(1);
    parseWorkBuddyLine(line({ type: 'function_call_result', callId: 'b1', status: 'completed', timestamp: T0 + 20_000 }), 'wb:s1', state);
    expect(pendingShellJobs(state, T0 + 60_000)).toHaveLength(0);
  });

  it('系统提醒、后台任务通知与历史摘要即使引用 <user_query> 也不算真实活动', () => {
    const { state, activities } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>做一下</user_query>' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 1000, content: '做完了' },
      { type: 'message', role: 'user', timestamp: T0 + 2000, content: '<conversation_history_summary>用户曾说 <user_query>旧指令</user_query></conversation_history_summary>' },
      { type: 'message', role: 'user', timestamp: T0 + 3000, content: '<task-notification><status>completed</status></task-notification>' },
      { type: 'message', role: 'user', timestamp: T0 + 4000, content: '<system-reminder>当前时间……</system-reminder>' },
    ]);
    expect(activities).toHaveLength(2);
    expect(state.status).toBe('idle');
    expect(state.lastWorkEndAt).toBe(T0 + 1000);
  });

  it('上下文压缩后的自动续聊提示不是真实用户指令', () => {
    expect(isSystemNotice('Please continue with the conversation based on the summarized context above. Maintain the same level of detail and helpfulness as before the summarization.')).toBe(true);
    const { state, activities } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>做一下</user_query>' },
      { type: 'message', role: 'assistant', status: 'completed', timestamp: T0 + 1000, content: '做完了' },
      { type: 'message', role: 'user', timestamp: T0 + 2000, content: 'Please continue with the conversation based on the summarized context above.' },
    ]);
    expect(activities).toHaveLength(2);
    expect(state.status).toBe('idle');
    expect(state.lastWorkEndAt).toBe(T0 + 1000);
  });

  it('从 providerData 解析真实模型，过滤 <synthetic> 等占位值', () => {
    expect(extractWorkBuddyModel({ providerData: { model: 'hy4.1-flash', requestModelName: 'Hy4.1 flash' } })).toBe('hy4.1-flash');
    expect(extractWorkBuddyModel({ providerData: { model: '<synthetic>', requestModelName: 'Hy4 flash' } })).toBe('Hy4 flash');
    expect(extractWorkBuddyModel({ providerData: { model: '<synthetic>' } })).toBeUndefined();
    expect(extractWorkBuddyModel({ message: { model: 'deepseek-v4-pro' } })).toBe('deepseek-v4-pro');
    expect(extractWorkBuddyModel({ providerData: { requestModelId: 'hy4std' } })).toBe('hy4std');

    const { state } = parseAll([
      { type: 'session-meta', timestamp: T0, providerData: { model: '<synthetic>' } },
      { type: 'message', role: 'user', timestamp: T0 + 100, content: '<user_query>开始</user_query>', providerData: { model: 'hy4.1-flash' } },
      { type: 'function_call', name: 'Agent', timestamp: T0 + 200, providerData: { model: 'deepseek-v4-pro', usage: { totalTokens: 500, inputTokens: 400, outputTokens: 100 } } },
    ]);
    expect(state.model).toBe('deepseek-v4-pro');
    expect(state.firstAt).toBe(T0);
    expect(state.lastAt).toBe(T0 + 200);
    expect(state.stats).toEqual({ toolCalls: 1, tokensIn: 400, tokensOut: 100, subagents: 1 });
  });

  it('assistant incomplete（429 额度耗尽）报错并结束本轮，不会永远停在 working', () => {
    const { state, activities } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>继续</user_query>' },
      { type: 'message', role: 'assistant', status: 'incomplete', timestamp: T0 + 1000, content: '429 您的使用量已超出频率限制' },
    ]);
    expect(activities.map((a) => a.kind)).toEqual(['prompt', 'error']);
    expect(activities[1].detail).toContain('429');
    expect(state.status).toBe('idle');
    expect(state.lastWorkEndAt).toBe(T0 + 1000);
  });

  it('TaskCreate/TaskUpdate 的结果快照同步到任务列表（对齐 Codex 的任务）', () => {
    const todos = [
      { id: '1', content: '第一步', activeForm: '正在做第一步', status: 'in_progress' },
      { id: '2', content: '第二步', status: 'pending' },
    ];
    const { state } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>列个计划</user_query>' },
      {
        type: 'function_call_result', name: 'TaskUpdate', callId: 't1', status: 'completed', timestamp: T0 + 1000,
        providerData: { toolResult: { todos } },
      },
    ]);
    expect(state.tasks).toEqual([
      { id: '1', title: '第一步', status: 'in_progress', activeForm: '正在做第一步' },
      { id: '2', title: '第二步', status: 'pending' },
    ]);
  });

  it('WorkBuddy 的 TaskUpdate 空 todos 不会清空任务，rawResponse.task 增量更新', () => {
    const { state } = parseAll([
      { type: 'message', role: 'user', timestamp: T0, content: '<user_query>列个计划</user_query>' },
      {
        type: 'function_call_result', name: 'TaskCreate', callId: 't1', status: 'completed', timestamp: T0 + 1000,
        providerData: { toolResult: { rawResponse: { task: { id: '1', subject: '第一步', status: 'pending' }, todos: [{ id: '1', content: '第一步', status: 'pending' }] } } },
      },
      {
        type: 'function_call_result', name: 'TaskUpdate', callId: 't2', status: 'completed', timestamp: T0 + 2000,
        providerData: { toolResult: { rawResponse: { task: { id: '1', subject: '第一步', status: 'completed' }, todos: [] } } },
      },
    ]);
    expect(state.tasks).toEqual([{ id: '1', title: '第一步', status: 'completed' }]);
  });
});

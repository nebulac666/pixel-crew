// WorkBuddy 会话 JSONL 的规则对齐 Claude Code / Codex（见 sources/transcript.ts 与 codex/rollout.ts）：
// - 真实用户指令、助手回复、推理、工具调用生成与它们一致的活动气泡（describePrompt / describeTool / SPECIAL）；
// - 系统提醒、后台任务通知、历史摘要以 role=user 写入 jsonl，绝不是真实指令；
// - 状态按真实行时间切换：working → waiting（AskUserQuestion 未答复）/ shell（Bash 超过 10 秒未返回）/ idle（助手 completed 且无未完成工具）；
// - 空闲时间取「上一次工作结束时间」（transcript 中真实的结束时刻），而不是轮询发现的时间。
import { describePrompt, describeTool, maskSecrets, SPECIAL, truncate, type ActivityDescription } from '../../../shared/activity';
import type { Activity, AgentStats, AgentStatus, TaskItem, TaskStatus } from '../../../shared/types';
import { tr } from '../../../shared/i18n';

const PROMPT_MAX = 90;
export const SHELL_WAIT_MS = 10_000;

/** 硬系统标记优先过滤：正文里即使引用 <user_query> 也不是真实指令。 */
export const HARD_SYSTEM_MARKERS = [
  '<task-notification>',
  '<conversation_history_summary>',
  '<cb_summary>',
  '[SYSTEM NOTIFICATION - NOT USER INPUT]',
  '[Framework Auto-Notification]',
  '<teammate-message',
  '<command-name>',
  // 上下文压缩后 WorkBuddy 自动注入的续聊提示，不是用户的新指令。
  'Please continue with the conversation based on the summarized context above',
];

const TASK_STATUSES = new Set<TaskStatus>(['pending', 'in_progress', 'completed']);
/** Claude/Codex 也用 <synthetic> 标记合成回复；它不能当成真实模型名。 */
const MODEL_PLACEHOLDERS = new Set(['<synthetic>', 'synthetic', 'unknown', 'none', 'null', 'undefined', '-', 'n/a']);

export function isSystemNotice(raw: string): boolean {
  if (HARD_SYSTEM_MARKERS.some((marker) => raw.includes(marker))) return true;
  if (!raw.includes('<system-reminder')) return false;
  return !/<user_query>[\s\S]*?<\/user_query>/.test(raw);
}

function cleanModel(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const m = v.trim();
  if (!m || m.length > 80 || MODEL_PLACEHOLDERS.has(m.toLowerCase())) return undefined;
  return m;
}

/**
 * 读取 WorkBuddy jsonl 中的真实模型名（与 Codex 的 turn_context.model 对齐）：
 * providerData.model 是实际请求使用的模型 id；缺失时才退回 requestModelName /
 * requestModelId / message.model，并过滤 <synthetic> 等占位值。
 */
export function extractWorkBuddyModel(rec: Record<string, unknown>): string | undefined {
  const pd = (rec.providerData ?? {}) as Record<string, unknown>;
  const msg = (rec.message ?? {}) as Record<string, unknown>;
  return cleanModel(pd.model)
    ?? cleanModel(msg.model)
    ?? cleanModel(pd.requestModelName)
    ?? cleanModel(pd.requestModelId);
}

function toTaskItem(raw: unknown): TaskItem | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const t = raw as Record<string, unknown>;
  const title = str(t.title) ?? str(t.content) ?? str(t.subject);
  const id = str(t.id);
  const status = str(t.status);
  if (!title || !id || !status || !TASK_STATUSES.has(status as TaskStatus)) return undefined;
  const entry: TaskItem = { id, title: truncate(title, 120), status: status as TaskStatus };
  const af = str(t.activeForm);
  if (af) entry.activeForm = truncate(af, 120);
  return entry;
}

function todosToTasks(raw: unknown): TaskItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(toTaskItem).filter((x): x is TaskItem => !!x);
}

/**
 * 从任务工具的结果里同步 WorkBuddy 的待办快照（对齐 Claude/Codex 的任务列表）。
 * WorkBuddy 的 toolResult.todos 在 TaskUpdate 里经常是空数组，完整清单在 rawResponse.tasks，
 * 单项更新在 rawResponse.task，因此按 id 增量合并，不要用空 todos 覆盖已有任务。
 */
export function mergeWorkBuddyTasks(name: string, rec: Record<string, unknown>, current: TaskItem[]): TaskItem[] {
  if (name !== 'TaskCreate' && name !== 'TaskUpdate' && name !== 'TaskList') return current;
  const pd = (rec.providerData ?? {}) as Record<string, unknown>;
  const tr = (pd.toolResult ?? {}) as Record<string, unknown>;
  const raw = (tr.rawResponse ?? {}) as Record<string, unknown>;
  if (name === 'TaskList') {
    const list = todosToTasks(raw.tasks ?? tr.todos ?? raw.todos);
    return list.length ? list : current;
  }
  const byId = new Map(current.map((t) => [t.id, t]));
  for (const item of todosToTasks(tr.todos ?? raw.todos)) byId.set(item.id, item);
  const one = toTaskItem(raw.task);
  if (one) byId.set(one.id, one);
  return [...byId.values()];
}

export function cleanQuery(raw: string, max = PROMPT_MAX): string {
  const q = /<user_query>([\s\S]*?)<\/user_query>/.exec(raw);
  const text = (q ? q[1] : raw).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.slice(0, max) || tr('正在处理任务');
}

export function contentText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!Array.isArray(value)) return '';
  const parts: string[] = [];
  for (const item of value) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      const obj = item as Record<string, unknown>;
      const text = obj.text ?? obj.content;
      if (typeof text === 'string') parts.push(text);
    }
  }
  return parts.join(' ');
}

export function toMs(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v < 1e12 ? v * 1000 : v;
  return undefined;
}

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

function parseArgs(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
  if (typeof raw === 'string') {
    try {
      const d: unknown = JSON.parse(raw);
      if (d && typeof d === 'object' && !Array.isArray(d)) return d as Record<string, unknown>;
    } catch { /* 非 JSON 参数 */ }
  }
  return {};
}

export interface PendingTool {
  name: string;
  at: number;
  label: string;
  command?: string;
}

export interface WorkBuddyState {
  status: AgentStatus;
  /** 该状态由 transcript 决定的真实时刻（epoch ms）。 */
  statusAt: number;
  /** 最近一次工作结束的真实时刻，用于计算空闲时间。 */
  lastWorkEndAt: number;
  /** 最近一条真实活动时刻。 */
  lastAt: number;
  /** 第一条记录时刻（子智能体进场与详情统计的真实起点）。 */
  firstAt?: number;
  /** 本次会话使用的真实模型名（过滤 <synthetic> 等占位）。 */
  model?: string;
  /** 任务列表（来自 TaskCreate/TaskUpdate 的结果快照）。 */
  tasks: TaskItem[];
  /** 从读取窗口内统计出的工具调用、token 与子智能体数。 */
  stats: AgentStats;
  promptAt: number;
  prompt: string;
  waitingFor?: string;
  pendingTools: Map<string, PendingTool>;
}

export interface WorkBuddyParsedLine {
  at: number;
  activities: Activity[];
  state: WorkBuddyState;
}

export function createWorkBuddyState(): WorkBuddyState {
  return {
    status: 'idle', statusAt: 0, lastWorkEndAt: 0, lastAt: 0,
    tasks: [], stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
    promptAt: 0, prompt: '', pendingTools: new Map(),
  };
}

/** 解析一行 WorkBuddy jsonl，返回该行产生的活动与最新状态；系统注入不产生任何活动或状态变化。 */
export function parseWorkBuddyLine(line: string, agentId: string, state: WorkBuddyState): WorkBuddyParsedLine | undefined {
  let row: unknown;
  try {
    row = JSON.parse(line);
  } catch {
    return undefined;
  }
  if (!row || typeof row !== 'object' || Array.isArray(row)) return undefined;
  const rec = row as Record<string, unknown>;
  const at = toMs(rec.timestamp);
  if (at === undefined || at <= 0) return undefined;
  const type = str(rec.type);
  // 模型、真实起点与用量统计对每一行都生效（包括系统注入行），这样详情里的「模型」不是「—」。
  if (state.firstAt === undefined || at < state.firstAt) state.firstAt = at;
  state.model = extractWorkBuddyModel(rec) ?? state.model;
  const pd = (rec.providerData ?? {}) as Record<string, unknown>;
  const usage = (pd.usage ?? {}) as Record<string, unknown>;
  if (usage.totalTokens) {
    state.stats.tokensIn += Number(usage.inputTokens) || 0;
    state.stats.tokensOut += Number(usage.outputTokens) || 0;
  }
  const activities: Activity[] = [];
  const idOf = (key: string, fallback: string) => `${agentId}#${key}:${str(rec.id) ?? fallback}`;
  const emit = (desc: ActivityDescription, id: string, tool?: string, durationMs?: number) => {
    const activity: Activity = { id, at, ...desc };
    if (tool) activity.tool = tool;
    if (durationMs !== undefined) activity.durationMs = durationMs;
    if (desc.kind === 'error') activity.error = true;
    activities.push(activity);
  };
  const setStatus = (status: AgentStatus, waitingFor?: string) => {
    if (status === state.status && waitingFor === state.waitingFor) return;
    state.status = status;
    state.statusAt = at;
    if (status === 'idle') {
      state.lastWorkEndAt = at;
      delete state.waitingFor;
    } else if (status === 'waiting') {
      state.waitingFor = waitingFor ?? tr('在终端回答｜responder no terminal');
    } else {
      delete state.waitingFor;
    }
  };
  const hasPending = () => state.pendingTools.size > 0;
  const turnEnd = () => {
    setStatus('idle');
    state.lastWorkEndAt = at;
  };

  if (type === 'message') {
    const role = rec.role;
    const text = contentText(rec.content).trim();
    if (isSystemNotice(text)) return undefined;
    state.lastAt = Math.max(state.lastAt, at);
    if (role === 'user') {
      const prompt = cleanQuery(text);
      state.promptAt = at;
      state.prompt = prompt;
      emit(describePrompt(prompt), idOf('msg', `u-${at}`));
      setStatus('working');
    } else if (role === 'assistant') {
      if (rec.status === 'incomplete') {
        // WorkBuddy 的 429 / 额度耗尽以此行结尾（有时没有 acp-terminal-state error），
        // 与 Claude/Codex 的 API 错误一致：报错并结束本轮，而不是一直停在「工作中」。
        emit(SPECIAL.error(undefined, truncate(text, 120)), idOf('err', `a-${at}`));
        state.pendingTools.clear();
        turnEnd();
      } else {
        if (text) emit(SPECIAL.respond(text), idOf('msg', `a-${at}`));
        if (rec.status === 'completed' && !hasPending()) turnEnd();
        else setStatus('working');
      }
    }
    return { at, activities, state };
  }

  if (type === 'reasoning') {
    state.lastAt = Math.max(state.lastAt, at);
    emit(SPECIAL.think(), idOf('think', `r-${at}`));
    setStatus('working');
    return { at, activities, state };
  }

  if (type === 'function_call') {
    const name = str(rec.name) ?? 'other';
    const args = parseArgs(rec.arguments);
    const callId = str(rec.callId) ?? str(rec.id) ?? `call-${at}`;
    state.lastAt = Math.max(state.lastAt, at);
    state.stats.toolCalls++;
    if (name === 'Agent' || name === 'Task') state.stats.subagents++;
    const desc = describeTool(name, args);
    emit(desc, idOf('call', callId), name);
    const command = str(args.command) ?? str(rec.argumentsDisplayText);
    const label = str(args.description) ?? truncate(maskSecrets(command ?? name), 40);
    state.pendingTools.set(callId, { name, at, label, command: command ? maskSecrets(command) : undefined });
    if (name === 'AskUserQuestion') {
      const qs = Array.isArray(args.questions) ? (args.questions as Array<Record<string, unknown>>) : [];
      const reason = str(qs[0]?.question) ?? tr('在终端回答问题');
      setStatus('waiting', truncate(reason, 120));
    } else {
      setStatus('working');
    }
    return { at, activities, state };
  }

  if (type === 'function_call_result') {
    const callId = str(rec.callId);
    const name = callId ? state.pendingTools.get(callId)?.name : undefined;
    if (callId) state.pendingTools.delete(callId);
    state.lastAt = Math.max(state.lastAt, at);
    const out = rec.output && typeof rec.output === 'object' ? (rec.output as Record<string, unknown>) : undefined;
    const text = typeof out?.text === 'string' ? out.text : '';
    if (rec.status === 'incomplete' || /<tool_use_error>/.test(text)) {
      emit(SPECIAL.error(name, truncate(text, 120)), idOf('err', callId ?? `e-${at}`), name);
    }
    state.tasks = mergeWorkBuddyTasks(str(rec.name) ?? name ?? '', rec, state.tasks);
    // 结果返回只说明这个工具完成了；仍在助手回合内，直到 assistant completed / end_turn。
    if (state.status === 'waiting' && name === 'AskUserQuestion') setStatus('working');
    return { at, activities, state };
  }

  if (type === 'acp-terminal-state') {
    state.lastAt = Math.max(state.lastAt, at);
    const stop = str(rec.stopReason);
    if (stop === 'cancelled') {
      emit(SPECIAL.interrupted(), idOf('term', `c-${at}`));
      state.pendingTools.clear();
      turnEnd();
    } else if (stop === 'error') {
      const err = (rec.error ?? {}) as Record<string, unknown>;
      emit(SPECIAL.error(undefined, truncate(str(err.message) ?? '', 120)), idOf('term', `e-${at}`));
      state.pendingTools.clear();
      turnEnd();
    } else if (!hasPending()) {
      turnEnd();
    }
    return { at, activities, state };
  }

  return undefined;
}

/** 当前是否有超过阈值的未完成 Bash（对应帮助里的「头顶沙漏：等待命令」）。 */
export function pendingShellJobs(state: WorkBuddyState, now: number): PendingTool[] {
  return [...state.pendingTools.values()]
    .filter((t) => t.name === 'Bash' && now - t.at > SHELL_WAIT_MS)
    .sort((a, b) => a.at - b.at);
}

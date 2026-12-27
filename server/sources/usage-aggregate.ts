// 用量聚合：与账号级 token-usage.ts 共用同一份 5 分钟缓存的只读扫描。
// WorkBuddy / Claude 按 sessionId、Codex 按 thread_id 归组得到会话（小人）用量；
// 房间用量按会话文件里的真实 cwd（工作空间目录）汇总该目录下**全部历史会话**，
// 包括已删除/归档的会话。total = 历史总处理 token，day = 本地自然日处理 token，
// 均含缓存命中 token（每次请求的 input + output 求和）。
import { join } from 'node:path';
import type { AgentInfo, AgentStats, AgentUsage, OfficeSnapshot, RoomInfo, UsagePart } from '../../shared/types';
import { scanDesktopUsage, type DesktopUsageOptions } from './desktop-usage';
import { dayKey, defaultUsageDirs, scanUsage } from './token-usage';

export interface CollectUsageOptions {
  /** 默认 ~/.workbuddy（会扫描其下的 projects）。 */
  workbuddyDir?: string;
  /** 默认 ~/.codex（会扫描其下的 sessions）。 */
  codexDir?: string;
  /** 默认 ~/.claude（会扫描其下的 projects）。 */
  claudeDir?: string;
  /** TRAE CN / 豆包 / DeepSeek / Cursor 的数据目录覆盖（默认自动探测）。 */
  desktop?: DesktopUsageOptions;
  /** 用于判定"当天"的时钟；默认 Date.now()。 */
  now?: number;
}

export interface UsageCollection {
  /** 会话（小人）用量：key = WorkBuddy sessionId / Codex thread_id。 */
  sessions: Map<string, AgentUsage>;
  /** 房间用量：key = 工作空间 cwd（房间 real path）。 */
  rooms: Map<string, AgentUsage>;
  /** 会话详情统计（工具调用 / 输入 / 输出 token / 子智能体）。 */
  stats: Map<string, AgentStats>;
  /** 调用的子智能体用量：key = 父 sessionId（本人 = sessions - subSessions）。 */
  subSessions: Map<string, AgentUsage>;
  /** 会话文件里出现的真实模型名（桌面四家来源的详情补充）。 */
  models: Map<string, string>;
}

function totalsOf(perDay: Map<string, number>, today: string, workPerDay?: Map<string, number>): AgentUsage {
  let total = 0;
  for (const n of perDay.values()) total += n;
  let workMs = 0;
  if (workPerDay) for (const n of workPerDay.values()) workMs += n;
  const todayWorkMs = workPerDay?.get(today) ?? 0;
  return {
    total,
    day: perDay.get(today) ?? 0,
    workTotal: Math.round(workMs / 60_000),
    workDay: Math.round(todayWorkMs / 60_000),
  };
}

function mergeInto(map: Map<string, AgentUsage>, key: string, u: AgentUsage): void {
  const prev = map.get(key);
  if (prev) {
    prev.total += u.total;
    prev.day += u.day;
    prev.workTotal = (prev.workTotal ?? 0) + (u.workTotal ?? 0);
    prev.workDay = (prev.workDay ?? 0) + (u.workDay ?? 0);
  } else {
    map.set(key, { ...u });
  }
}

/** 同时汇总会话（小人）用量与工作空间（房间）全历史用量。 */
export async function collectUsage(opts: CollectUsageOptions = {}): Promise<UsageCollection> {
  const now = opts.now ?? Date.now();
  const today = dayKey(now);
  const defaults = defaultUsageDirs();
  const wbRoot = join(opts.workbuddyDir ?? defaults.workbuddyDir, 'projects');
  const cxRoot = join(opts.codexDir ?? defaults.codexDir, 'sessions');
  const clRoot = join(opts.claudeDir ?? defaults.claudeDir, 'projects');
  const desktopOpts: DesktopUsageOptions = {
    traeDir: opts.desktop?.traeDir ?? defaults.traeDir,
    traeWorkspaces: opts.desktop?.traeWorkspaces ?? defaults.traeWorkspaces,
    traeEvents: opts.desktop?.traeEvents ?? defaults.traeEvents,
    doubaoDir: opts.desktop?.doubaoDir ?? defaults.doubaoDir,
    deepseekDir: opts.desktop?.deepseekDir ?? defaults.deepseekDir,
    cursorDir: opts.desktop?.cursorDir ?? defaults.cursorDir,
  };
  const [wb, cx, cl, trae, doubao, deepseek, cursor] = await Promise.all([
    scanUsage(wbRoot, 'workbuddy', now),
    scanUsage(cxRoot, 'codex', now),
    scanUsage(clRoot, 'claude', now),
    scanDesktopUsage('trae', desktopOpts, now),
    scanDesktopUsage('doubao', desktopOpts, now),
    scanDesktopUsage('deepseek', desktopOpts, now),
    scanDesktopUsage('cursor', desktopOpts, now),
  ]);
  const sessions = new Map<string, AgentUsage>();
  const rooms = new Map<string, AgentUsage>();
  const stats = new Map<string, AgentStats>();
  const subSessions = new Map<string, AgentUsage>();
  const models = new Map<string, string>();
  for (const scan of [wb, cx, cl, trae, doubao, deepseek, cursor]) {
    for (const [sid, perDay] of scan.bySession) mergeInto(sessions, sid, totalsOf(perDay, today, scan.workBySession.get(sid)));
    for (const [cwd, perDay] of scan.byCwd) mergeInto(rooms, cwd, totalsOf(perDay, today, scan.workByCwd.get(cwd)));
    for (const [sid, perDay] of scan.subBySession) mergeInto(subSessions, sid, totalsOf(perDay, today, scan.subWorkBySession.get(sid)));
    for (const [sid, s] of scan.statsBySession) stats.set(sid, s);
    for (const [sid, model] of scan.modelBySession) models.set(sid, model);
  }
  return { sessions, rooms, stats, subSessions, models };
}

/** 汇总每个会话的历史总 token 与当天 token（key = WorkBuddy sessionId / Codex thread_id）。 */
export async function collectUsageBySession(opts: CollectUsageOptions = {}): Promise<Map<string, AgentUsage>> {
  return (await collectUsage(opts)).sessions;
}

/** 汇总每个工作空间目录的历史总 token 与当天 token（含已删除/归档会话）。 */
export async function collectUsageByRoom(opts: CollectUsageOptions = {}): Promise<Map<string, AgentUsage>> {
  return (await collectUsage(opts)).rooms;
}

/**
 * 把用量写入 agent.usage 与 room.usage；不修改传入快照。
 * 房间优先用按 cwd 汇总的全历史用量（rooms），缺失时回退为房间内当前 agent 求和。
 */
export function applyUsageToSnapshot(
  snap: OfficeSnapshot,
  usage: Map<string, AgentUsage>,
  rooms?: Map<string, AgentUsage>,
  stats?: Map<string, AgentStats>,
  subSessions?: Map<string, AgentUsage>,
  models?: Map<string, string>,
): OfficeSnapshot {
  const agents: AgentInfo[] = snap.agents.map((agent) => {
    const u = usage.get(agent.sessionId);
    // Claude 的 provider 缺省（'claude'）；Codex 的详情统计由 rollout 提供，不用扫描统计覆盖。
    // WorkBuddy / Claude / TRAE / 豆包 / DeepSeek / Cursor 统一由扫描统计注入详情。
    const provider = agent.provider ?? 'claude';
    const s = provider !== 'codex' ? stats?.get(agent.sessionId) : undefined;
    const sub = subSessions?.get(agent.sessionId);
    // 只有确实调用过子智能体且子智能体有用量时才附带「本人 / 子智能体」拆分，
    // 未调用的小人只显示总量（保持快照简洁）。
    const split: { self?: UsagePart; sub?: UsagePart } = {};
    if (u && sub && (sub.total || sub.day || sub.workTotal || sub.workDay)) {
      const subPart: UsagePart = {
        total: sub.total,
        day: sub.day,
        workTotal: sub.workTotal ?? 0,
        workDay: sub.workDay ?? 0,
      };
      const selfPart: UsagePart = {
        total: Math.max(0, u.total - subPart.total),
        day: Math.max(0, u.day - subPart.day),
        workTotal: Math.max(0, (u.workTotal ?? 0) - subPart.workTotal),
        workDay: Math.max(0, (u.workDay ?? 0) - subPart.workDay),
      };
      split.self = selfPart;
      split.sub = subPart;
    }
    return {
      ...agent,
      ...(u ? { usage: { total: u.total, day: u.day, workTotal: u.workTotal ?? 0, workDay: u.workDay ?? 0, ...split } } : {}),
      ...(s ? { stats: { ...s } } : {}),
      ...(!agent.model && models?.get(agent.sessionId) ? { model: models.get(agent.sessionId) } : {}),
    };
  });
  const roomTotals = new Map<string, AgentUsage>();
  for (const agent of agents) {
    const u = agent.usage;
    if (!u) continue;
    const cur = roomTotals.get(agent.roomId) ?? { total: 0, day: 0, workTotal: 0, workDay: 0 };
    cur.total += u.total;
    cur.day += u.day;
    cur.workTotal = (cur.workTotal ?? 0) + (u.workTotal ?? 0);
    cur.workDay = (cur.workDay ?? 0) + (u.workDay ?? 0);
    roomTotals.set(agent.roomId, cur);
  }
  const resolvedRooms = rooms ?? roomTotals;
  const roomList: RoomInfo[] = snap.rooms.map((room) => {
    const u = resolvedRooms.get(room.path) ?? resolvedRooms.get(room.id) ?? { total: 0, day: 0, workTotal: 0, workDay: 0 };
    return { ...room, usage: { total: u.total, day: u.day, workTotal: u.workTotal ?? 0, workDay: u.workDay ?? 0 } };
  });
  return { ...snap, agents, rooms: roomList };
}

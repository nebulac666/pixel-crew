// 「每日看板」的纯逻辑（不碰 DOM，测试在 leaderboard-model.test.ts）。
// 一律使用小人的**总量**数据（本人 + 调用的子智能体）：agent.usage 已经把子智能体的
// token 与工作时长累加到父会话，所以直接取 total / workTotal / day / workDay。
// 四个排名块：历史token、历史工作时间、今日token、今日工作时间；
// 今日摸鱼榜：当天 token 与工作时长均为 0 的主会话小人（子智能体的用量归父会话，不单独上榜）。
import type { AgentInfo } from '../../../shared/types';
import { tr } from '../../../shared/i18n';

export type BoardKey = 'historyTokens' | 'historyWork' | 'todayTokens' | 'todayWork';

export interface BoardEntry {
  id: string;
  name: string;
  value: number;
  rank: number;
  medal: 'gold' | 'silver' | 'bronze' | null;
}

export interface BoardBlock {
  key: BoardKey;
  title: string;
  icon: string;
  unit: 'tokens' | 'minutes';
  entries: BoardEntry[];
}

export interface SlackerEntry {
  id: string;
  name: string;
}

export interface DailyBoardData {
  blocks: BoardBlock[];
  slackers: SlackerEntry[];
}

const MEDALS: readonly ('gold' | 'silver' | 'bronze')[] = ['gold', 'silver', 'bronze'];

function rankBy(agents: readonly AgentInfo[], pick: (a: AgentInfo) => number): BoardEntry[] {
  return agents
    .map((a) => ({ id: a.id, name: a.name, value: Math.max(0, pick(a)) }))
    .filter((e) => e.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'zh-CN') || a.id.localeCompare(b.id))
    .map((e, i) => ({ ...e, rank: i + 1, medal: MEDALS[i] ?? null }));
}

export function buildDailyBoard(agents: readonly AgentInfo[]): DailyBoardData {
  const mains = agents.filter((a) => a.kind === 'main');
  const value = (a: AgentInfo) => a.usage ?? { total: 0, day: 0, workTotal: 0, workDay: 0 };
  const blocks: BoardBlock[] = [
    {
      key: 'historyTokens',
      title: tr('历史token'),
      icon: '🪙',
      unit: 'tokens',
      entries: rankBy(mains, (a) => value(a).total),
    },
    {
      key: 'historyWork',
      title: tr('历史工作时间'),
      icon: '⏱️',
      unit: 'minutes',
      entries: rankBy(mains, (a) => value(a).workTotal ?? 0),
    },
    {
      key: 'todayTokens',
      title: tr('今日token'),
      icon: '🪙',
      unit: 'tokens',
      entries: rankBy(mains, (a) => value(a).day),
    },
    {
      key: 'todayWork',
      title: tr('今日工作时间'),
      icon: '⏱️',
      unit: 'minutes',
      entries: rankBy(mains, (a) => value(a).workDay ?? 0),
    },
  ];
  const slackers: SlackerEntry[] = mains
    .filter((a) => {
      const u = value(a);
      return u.day === 0 && (u.workDay ?? 0) === 0;
    })
    .map((a) => ({ id: a.id, name: a.name, total: value(a).total }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'zh-CN') || a.id.localeCompare(b.id))
    .map(({ id, name }) => ({ id, name }));
  return { blocks, slackers };
}

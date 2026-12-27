import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AgentInfo } from '../../../shared/types';
import { setLocale } from '../../../shared/i18n';
import { buildDailyBoard } from './leaderboard-model';

function agent(id: string, name: string, usage?: AgentInfo['usage'], kind: AgentInfo['kind'] = 'main'): AgentInfo {
  return {
    id,
    sessionId: id,
    roomId: 'r1',
    kind,
    name,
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
    ...(usage ? { usage } : {}),
  };
}

beforeEach(() => setLocale('zh-CN'));
afterEach(() => setLocale('pt-BR'));

describe('每日看板排名', () => {
  it('四块按总量（本人 + 子智能体）排序，前三名带冠亚季军标志', () => {
    const data = buildDailyBoard([
      agent('a', '甲', { total: 100, day: 10, workTotal: 50, workDay: 5 }),
      agent('b', '乙', { total: 300, day: 30, workTotal: 10, workDay: 20 }),
      agent('c', '丙', { total: 200, day: 20, workTotal: 80, workDay: 1 }),
      agent('d', '丁', { total: 0, day: 0, workTotal: 0, workDay: 0 }),
      agent('sub', '子智能体', { total: 999, day: 999 }, 'sub'),
    ]);
    expect(data.blocks.map((b) => b.title)).toEqual(['历史token', '历史工作时间', '今日token', '今日工作时间']);
    const byKey = Object.fromEntries(data.blocks.map((b) => [b.key, b]));
    expect(byKey.historyTokens.entries.map((e) => [e.name, e.value, e.medal])).toEqual([
      ['乙', 300, 'gold'],
      ['丙', 200, 'silver'],
      ['甲', 100, 'bronze'],
    ]);
    expect(byKey.historyWork.entries.map((e) => [e.name, e.medal])).toEqual([
      ['丙', 'gold'],
      ['甲', 'silver'],
      ['乙', 'bronze'],
    ]);
    expect(byKey.todayTokens.entries.map((e) => [e.name, e.medal])).toEqual([
      ['乙', 'gold'],
      ['丙', 'silver'],
      ['甲', 'bronze'],
    ]);
    expect(byKey.todayWork.entries.map((e) => [e.name, e.medal])).toEqual([
      ['乙', 'gold'],
      ['甲', 'silver'],
      ['丙', 'bronze'],
    ]);
    expect(byKey.historyTokens.entries.map((e) => e.rank)).toEqual([1, 2, 3]);
    expect(data.slackers).toEqual([{ id: 'd', name: '丁' }]);
  });

  it('今日 token 与工作时长只要有一项非 0 就不进摸鱼榜；未加载用量的主会话进摸鱼榜', () => {
    const data = buildDailyBoard([
      agent('a', '只说话', { total: 100, day: 50, workTotal: 10, workDay: 0 }),
      agent('b', '只干活', { total: 100, day: 0, workTotal: 10, workDay: 3 }),
      agent('c', '全零', { total: 100, day: 0, workTotal: 10, workDay: 0 }),
      agent('d', '无数据'),
    ]);
    expect(data.slackers.map((s) => s.name)).toEqual(['全零', '无数据']);
  });
});

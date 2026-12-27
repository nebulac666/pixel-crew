// 房间与小人详情中的用量区（参考「社交生活」的图标 + 文案样式）：
//   🪙 token用量：历史 XX · 今日 XX
//   ⏱️ 工作时长：历史 XX分钟 · 今日 XX分钟
// 调用过子智能体的小人：下面再分「本人」和「调用的子智能体」两栏
// （各自的 token 与工作时长），总量 = 本人 + 子智能体。
// 后端字段可选：未到达时优雅隐藏，不报错。沿用顶栏用量卡片的万/亿紧凑格式，
// 并在 title 中给出精确整数。
import type { UsagePart } from '../../../shared/types';
import { tr } from '../../../shared/i18n';
import { h, setHidden, setText, setTitle } from './dom';

export interface TokenUsageMeta {
  total: number;
  day: number;
  workTotal?: number;
  workDay?: number;
  self?: UsagePart;
  sub?: UsagePart;
}

interface UsageMetaRefs {
  tokenVal: HTMLElement;
  workVal: HTMLElement;
  split: HTMLElement;
  selfToken: HTMLElement;
  selfWork: HTMLElement;
  subToken: HTMLElement;
  subWork: HTMLElement;
}

const refs = new WeakMap<HTMLElement, UsageMetaRefs>();

/** 与 client/src/ui/usage.ts 的 tokenShort 一致的紧凑格式（万/亿）。 */
export function formatCompactTokens(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  return Math.round(n).toLocaleString();
}

function validNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function readPart(src: unknown): UsagePart | undefined {
  if (!src || typeof src !== 'object') return undefined;
  const p = src as Record<string, unknown>;
  if (!validNumber(p.total) && !validNumber(p.day)) return undefined;
  return {
    total: validNumber(p.total) ? p.total : 0,
    day: validNumber(p.day) ? p.day : 0,
    workTotal: validNumber(p.workTotal) ? p.workTotal : 0,
    workDay: validNumber(p.workDay) ? p.workDay : 0,
  };
}

/** 从快照对象安全读取 usage（字段为可选，兼容未升级的后端）。 */
export function readUsageMeta(src: unknown): TokenUsageMeta | null {
  if (!src || typeof src !== 'object') return null;
  const u = (src as { usage?: unknown }).usage;
  if (!u || typeof u !== 'object') return null;
  const { total, day, workTotal, workDay, self, sub } = u as Record<string, unknown>;
  if (!validNumber(total) && !validNumber(day)) return null;
  return {
    total: validNumber(total) ? total : 0,
    day: validNumber(day) ? day : 0,
    workTotal: validNumber(workTotal) ? workTotal : undefined,
    workDay: validNumber(workDay) ? workDay : undefined,
    self: readPart(self),
    sub: readPart(sub),
  };
}

function tokenText(p: { total: number; day: number }): string {
  return `${tr('历史')} ${formatCompactTokens(p.total)} · ${tr('今日')} ${formatCompactTokens(p.day)}`;
}

function tokenTitle(p: { total: number; day: number }): string {
  return tr('Token 用量（含缓存命中）：历史总用量 {0}、当天用量 {1}', [
    Math.round(p.total).toLocaleString(),
    Math.round(p.day).toLocaleString(),
  ]);
}

function workText(p: { workTotal?: number; workDay?: number }): string {
  return tr('历史 {0}分钟 · 今日 {1}分钟', [Math.round(p.workTotal ?? 0), Math.round(p.workDay ?? 0)]);
}

function workTitle(): string {
  return tr('按真实活动间隔累计（不含空闲时间）');
}

function createSplitCol(title: string): { el: HTMLElement; token: HTMLElement; work: HTMLElement } {
  const token = h('strong', { class: 'ui-usage-meta__val', text: '—' });
  const work = h('span', { class: 'ui-usage-meta__val', text: '—' });
  const el = h(
    'div',
    { class: 'ui-usage-meta__col' },
    h('div', { class: 'ui-usage-meta__col-title', text: title }),
    h(
      'div',
      { class: 'ui-usage-meta__row' },
      h('span', { class: 'ui-usage-meta__icon', text: '🪙', attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'ui-usage-meta__label', text: 'token用量：' }),
      token,
    ),
    h(
      'div',
      { class: 'ui-usage-meta__row' },
      h('span', { class: 'ui-usage-meta__icon', text: '⏱️', attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'ui-usage-meta__label', text: '工作时长：' }),
      work,
    ),
  );
  return { el, token, work };
}

export function createUsageMeta(): HTMLElement {
  const tokenLabel = h('span', { class: 'ui-usage-meta__label', text: 'token用量：' });
  const workLabel = h('span', { class: 'ui-usage-meta__label', text: '工作时长：' });
  const tokenVal = h('strong', { class: 'ui-usage-meta__val', text: '—' });
  const workVal = h('span', { class: 'ui-usage-meta__val', text: '—' });
  const selfCol = createSplitCol(tr('本人'));
  const subCol = createSplitCol(tr('调用的子智能体'));
  const split = h('div', { class: 'ui-usage-meta__split', hidden: true }, selfCol.el, subCol.el);
  const el = h(
    'div',
    { class: 'ui-usage-meta', hidden: true, attrs: { 'aria-label': tr('Token 用量与工作时长') } },
    h(
      'div',
      { class: 'ui-usage-meta__row' },
      h('span', { class: 'ui-usage-meta__icon', text: '🪙', attrs: { 'aria-hidden': 'true' } }),
      tokenLabel,
      tokenVal,
    ),
    h(
      'div',
      { class: 'ui-usage-meta__row' },
      h('span', { class: 'ui-usage-meta__icon', text: '⏱️', attrs: { 'aria-hidden': 'true' } }),
      workLabel,
      workVal,
    ),
    split,
  );
  refs.set(el, {
    tokenVal,
    workVal,
    split,
    selfToken: selfCol.token,
    selfWork: selfCol.work,
    subToken: subCol.token,
    subWork: subCol.work,
  });
  return el;
}

export function updateUsageMeta(el: HTMLElement, src: unknown): boolean {
  const r = refs.get(el);
  if (!r) return false;
  const u = readUsageMeta(src);
  setHidden(el, !u);
  if (!u) return false;
  const hasSplit = !!u.self || !!u.sub;
  setText(r.tokenVal, tokenText(u));
  setTitle(r.tokenVal, tokenTitle(u));
  setText(r.workVal, workText(u));
  setTitle(r.workVal, workTitle());
  setHidden(r.split, !hasSplit);
  if (u.self) {
    setText(r.selfToken, tokenText(u.self));
    setTitle(r.selfToken, tokenTitle(u.self));
    setText(r.selfWork, workText(u.self));
    setTitle(r.selfWork, workTitle());
  }
  if (u.sub) {
    setText(r.subToken, tokenText(u.sub));
    setTitle(r.subToken, tokenTitle(u.sub));
    setText(r.subWork, workText(u.sub));
    setTitle(r.subWork, workTitle());
  }
  return true;
}

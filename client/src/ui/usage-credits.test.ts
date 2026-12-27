import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AccountInfo, OfficeSnapshot } from '../../../shared/types';
import { setLocale } from '../../../shared/i18n';
import type { UiContext } from './context';
import { cardState, creditText, UsageCards } from './usage';

/** Node 环境下驱动 UsageCards 所需的最小 DOM 元素。 */
class El {
  children: El[] = [];
  parentElement: El | null = null;
  className = '';
  textContent = '';
  hidden = false;
  title = '';
  innerHTML = '';
  dataset: Record<string, string> = {};
  private attrs = new Map<string, string>();
  classList = {
    contains: (name: string) => this.className.split(' ').includes(name),
    add: (name: string) => { if (!this.classList.contains(name)) this.className += ` ${name}`; },
    remove: (name: string) => { this.className = this.className.split(' ').filter((c) => c !== name).join(' '); },
    toggle: (name: string, on: boolean) => { if (on) this.classList.add(name); else this.classList.remove(name); },
  };
  style = { getPropertyValue: () => '', setProperty: () => {} };
  constructor(readonly tag: string) {}
  get firstChild(): El | null { return this.children[0] ?? null; }
  get lastElementChild(): El | null { return this.children[this.children.length - 1] ?? null; }
  get nextSibling(): El | null { return this.parentElement?.children[this.parentElement.children.indexOf(this) + 1] ?? null; }
  setAttribute(name: string, value: string): void { this.attrs.set(name, value); }
  getAttribute(name: string): string | null { return this.attrs.get(name) ?? null; }
  hasAttribute(name: string): boolean { return this.attrs.has(name); }
  removeAttribute(name: string): void { this.attrs.delete(name); }
  addEventListener(): void {}
  append(...children: El[]): void { for (const c of children) this.insertBefore(c, null); }
  insertBefore(child: El, cursor: El | null): void {
    child.remove();
    this.children.splice(cursor ? this.children.indexOf(cursor) : this.children.length, 0, child);
    child.parentElement = this;
  }
  remove(): void {
    if (this.parentElement) this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1);
  }
  find(cls: string): El | undefined {
    if (this.className.split(' ').includes(cls)) return this;
    for (const c of this.children) {
      const hit = c.find(cls);
      if (hit) return hit;
    }
    return undefined;
  }
  all(cls: string): El[] {
    const out: El[] = [];
    if (this.className.split(' ').includes(cls)) out.push(this);
    for (const c of this.children) out.push(...c.all(cls));
    return out;
  }
}

let elements: El[] = [];
function mount(accounts: AccountInfo[]) {
  const root = new El('div');
  const snapshot = { accounts, agents: [], rooms: [], rev: 1, serverTime: 0, meta: {} } as unknown as OfficeSnapshot;
  const ctx = {
    store: { snapshot },
    root: root as unknown as HTMLElement,
    now: () => 0,
    openHelp: () => {},
  } as unknown as UiContext;
  const cards = new UsageCards(ctx);
  cards.render();
  root.append(cards.el as unknown as El);
  return { cards, root };
}

beforeEach(() => {
  setLocale('zh-CN');
  elements = [];
  vi.stubGlobal('document', {
    createElement: (tag: string) => { const el = new El(tag); elements.push(el); return el; },
    createTextNode: (text: string) => { const el = new El('#text'); el.textContent = text; return el; },
  });
  vi.stubGlobal('HTMLElement', El);
  vi.stubGlobal('window', { matchMedia: () => ({ matches: true }) });
});
afterEach(() => {
  setLocale('pt-BR');
  vi.unstubAllGlobals();
});

const wb = (over: Partial<AccountInfo['usage']> = {}): AccountInfo => ({
  id: '.workbuddy', short: 'W', name: 'WorkBuddy', color: '#8b98b3', provider: 'workbuddy', configDir: '~/.workbuddy', sessions: 0, usageStatus: 'ok',
  usage: {
    source: 'workbuddy',
    credits: { remaining: 528.02 },
    tokens: { day: 151_087_908, week: 516_472_254, month: 1_297_968_432 },
    creditsSpent: { day: 2.5, week: 32.1, month: 128.4 },
    fetchedAt: 0, refreshedAt: 0,
    ...over,
  },
});

describe('WorkBuddy 积分消耗展示', () => {
  it('creditText 固定两位小数', () => {
    expect(creditText(0)).toBe('0.00');
    expect(creditText(2.5)).toBe('2.50');
    expect(creditText(128.40000000000002)).toBe('128.40');
  });

  it('只有积分消耗也算有数据（积分余量探针失败时卡片不为空）', () => {
    const a = wb({ credits: undefined, tokens: undefined });
    expect(cardState(a)).toBe('ok');
    const { root } = mount([a]);
    expect(root.find('ui-usage-card__spent')?.hidden).toBe(false);
    expect(root.find('ui-usage-card__tokens')?.hidden).toBe(true);
  });

  it('token 行之外展示 30天/7天/当天积分消耗，并在悬停提示与卡片提示中给精确值', () => {
    const { root } = mount([wb()]);
    const spent = root.find('ui-usage-card__spent')!;
    expect(spent.hidden).toBe(false);
    expect(spent.children.length).toBe(3);
    expect(spent.all('ui-usage-card__spent-val').map((e) => e.textContent)).toEqual(['128.40分', '32.10分', '2.50分']);
    expect(spent.title).toContain('30天 128.40、7天 32.10、当天 2.50');
    // token 行不受影响
    expect(root.find('ui-usage-card__tokens')?.hidden).toBe(false);
    expect(root.all('ui-usage-card__token-val').map((e) => e.textContent)).toEqual(['12.98亿', '5.16亿', '1.51亿']);
    // tooltip 精确值
    const tip = root.find('ui-usage-tip')!;
    const dds = tip.all('ui-kv').length ? tip.find('ui-kv')?.children.filter((_, i) => i % 2 === 1).map((e) => e.textContent) : [];
    expect(dds).toContain('128.40 积分');
    expect(dds).toContain('32.10 积分');
    expect(dds).toContain('2.50 积分');
  });

  it('没有 creditsSpent 时隐藏积分消耗行（Codex 等其他账号不受影响）', () => {
    const { root } = mount([wb({ creditsSpent: undefined })]);
    expect(root.find('ui-usage-card__spent')?.hidden).toBe(true);
    expect(root.find('ui-usage-card__tokens')?.hidden).toBe(false);
  });
});

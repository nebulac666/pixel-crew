import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AgentInfo, OfficeSnapshot } from '../../../shared/types';
import { setLocale } from '../../../shared/i18n';
import type { UiContext } from './context';
import { DailyBoard } from './leaderboard';

class El {
  children: El[] = [];
  parentElement: El | null = null;
  className = '';
  textContent = '';
  hidden = false;
  title = '';
  innerHTML = '';
  open = false;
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
  showModal(): void { this.open = true; }
  close(): void { this.open = false; }
  append(...children: El[]): void { for (const c of children) this.insertBefore(c, null); }
  replaceChildren(...children: El[]): void { this.children = []; this.append(...children); }
  insertBefore(child: El, cursor: El | null): void {
    child.remove();
    this.children.splice(cursor ? this.children.indexOf(cursor) : this.children.length, 0, child);
    child.parentElement = this;
  }
  remove(): void {
    if (this.parentElement) this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1);
  }
  find(cls: string): El | undefined {
    const attr = /^\[data-board="(.+)"\]$/.exec(cls);
    if (attr && this.getAttribute('data-board') === attr[1]) return this;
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

function agent(id: string, name: string, usage?: AgentInfo['usage']): AgentInfo {
  return {
    id, sessionId: id, roomId: 'r1', kind: 'main', name, look: 'm', role: 'Agente principal',
    account: '.workbuddy', status: 'idle', recent: [], tasks: [],
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
    startedAt: 0, lastEventAt: 0, statusSince: 0, seed: 1,
    ...(usage ? { usage } : {}),
  };
}

beforeEach(() => {
  setLocale('zh-CN');
  vi.stubGlobal('document', {
    createElement: (tag: string) => new El(tag),
    createTextNode: (text: string) => { const el = new El('#text'); el.textContent = text; return el; },
    activeElement: null,
  });
  vi.stubGlobal('HTMLElement', El);
});
afterEach(() => {
  setLocale('pt-BR');
  vi.unstubAllGlobals();
});

describe('每日看板弹窗', () => {
  it('打开后渲染四块排名与今日摸鱼榜，前三名带冠亚季军标志', () => {
    const agents = [
      agent('a', '甲', { total: 1_000, day: 100, workTotal: 10, workDay: 1, sub: { total: 900, day: 90, workTotal: 9, workDay: 1 } }),
      agent('b', '乙', { total: 3_000, day: 300, workTotal: 20, workDay: 5, sub: { total: 2_000, day: 200, workTotal: 15, workDay: 4 } }),
      agent('c', '丙', { total: 2_000, day: 200, workTotal: 30, workDay: 2, sub: { total: 1_500, day: 150, workTotal: 25, workDay: 2 } }),
      agent('d', '摸鱼甲', { total: 500, day: 0, workTotal: 5, workDay: 0 }),
      agent('e', '摸鱼乙'),
    ];
    const snapshot = {
      accounts: [],
      agents,
      rooms: [],
      rev: 1,
      serverTime: 0,
      meta: {},
    } as unknown as OfficeSnapshot;
    const ctx = { store: { snapshot }, select: vi.fn() } as unknown as UiContext;
    const board = new DailyBoard(ctx) as unknown as { el: El; button: El; render: () => void; open: () => void };
    board.open();
    const el = board.el;
    expect(el.find('ui-board__grid')!.children.length).toBe(4);
    const medals = el.all('ui-board__rank').filter((e) => e.textContent.startsWith('🥇') || e.textContent.startsWith('🥈') || e.textContent.startsWith('🥉'));
    expect(medals.length).toBe(12); // 四个排名块各 3 枚
    const history = el.find('[data-board="historyTokens"]')!;
    // 历史 token 榜前三名为 乙 🥇、丙 🥈、甲 🥉
    expect(history.all('ui-board__row').map((r) => r.all('ui-board__name')[0].textContent)).toEqual(['乙', '丙', '甲', '摸鱼甲']);
    expect(history.all('ui-board__rank').map((r) => r.textContent)).toEqual(['🥇', '🥈', '🥉', '4']);
    const slack = el.find('[data-board="slackers"]')!;
    expect(slack.all('ui-board__name').map((e) => e.textContent)).toEqual(['摸鱼甲', '摸鱼乙']);
    expect(slack.find('ui-board__empty')!.hidden).toBe(true);
  });
});

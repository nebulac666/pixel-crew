import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLocale } from '../../../shared/i18n';
import { createUsageMeta, updateUsageMeta } from './usage-meta';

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

beforeEach(() => {
  setLocale('zh-CN');
  vi.stubGlobal('document', {
    createElement: (tag: string) => new El(tag),
    createTextNode: (text: string) => { const el = new El('#text'); el.textContent = text; return el; },
  });
});
afterEach(() => {
  setLocale('pt-BR');
  vi.unstubAllGlobals();
});

describe('小人与房间详情用量区', () => {
  it('没有子智能体时只显示总量，不显示分栏与「总量」标志', () => {
    const el = createUsageMeta() as unknown as El;
    expect(updateUsageMeta(el as unknown as HTMLElement, { usage: { total: 500, day: 50, workTotal: 10, workDay: 2 } })).toBe(true);
    expect(el.hidden).toBe(false);
    expect(el.all('ui-usage-meta__label').map((e) => e.textContent).slice(0, 2)).toEqual(['token用量：', '工作时长：']);
    expect(el.find('ui-usage-meta__split')?.hidden).toBe(true);
  });

  it('工作时长与 token 用量格式一致（历史 XX · 今日 XX）', () => {
    const el = createUsageMeta() as unknown as El;
    updateUsageMeta(el as unknown as HTMLElement, { usage: { total: 500, day: 50, workTotal: 30, workDay: 5 } });
    expect(el.find('ui-usage-meta__val')?.textContent).toBe('历史 500 · 今日 50');
    expect(el.all('ui-usage-meta__val')[1].textContent).toBe('历史 30分钟 · 今日 5分钟');
  });

  it('调用过子智能体时保留原有标签并新增「本人」与「调用的子智能体」两栏', () => {
    const el = createUsageMeta() as unknown as El;
    updateUsageMeta(el as unknown as HTMLElement, {
      usage: {
        total: 1_000_000,
        day: 100_000,
        workTotal: 30,
        workDay: 5,
        self: { total: 600_000, day: 60_000, workTotal: 20, workDay: 3 },
        sub: { total: 400_000, day: 40_000, workTotal: 10, workDay: 2 },
      },
    });
    const labels = el.all('ui-usage-meta__label').map((e) => e.textContent);
    expect(labels[0]).toBe('token用量：');
    expect(labels[1]).toBe('工作时长：');
    const split = el.find('ui-usage-meta__split')!;
    expect(split.hidden).toBe(false);
    expect(split.all('ui-usage-meta__col-title').map((e) => e.textContent)).toEqual(['本人', '调用的子智能体']);
    expect(split.all('ui-usage-meta__val').map((e) => e.textContent)).toEqual([
      '历史 60.0万 · 今日 6.0万',
      '历史 20分钟 · 今日 3分钟',
      '历史 40.0万 · 今日 4.0万',
      '历史 10分钟 · 今日 2分钟',
    ]);
  });
});

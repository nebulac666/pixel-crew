// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
import { describe, expect, it, vi } from 'vitest';

interface Stub {
  tag: string;
  text: string;
  textContent: string;
  innerHTML: string;
  children: Stub[];
  attrs: Record<string, unknown>;
  dataset: Record<string, string>;
  classList: { add(): void; remove(): void; toggle(): void };
  style: { setProperty(): void; getPropertyValue(): string };
  setAttribute(k: string, v: unknown): void;
  removeAttribute(k: string): void;
  hasAttribute(k: string): boolean;
  getAttribute(k: string): string | null;
  addEventListener(): void;
  append(...nodes: Stub[]): void;
  replaceChildren(...nodes: Stub[]): void;
}

function stub(tag: string, props: Record<string, any> = {}, children: unknown[] = []): Stub {
  return {
    tag,
    text: props.text ?? '',
    textContent: props.text ?? '',
    innerHTML: '',
    children: children.filter((c): c is Stub => !!c && typeof c === 'object' && 'tag' in c),
    attrs: props.attrs ?? {},
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    style: { setProperty() {}, getPropertyValue: () => '' },
    setAttribute(k: string, v: unknown) { this.attrs[k] = String(v); },
    removeAttribute(k: string) { delete this.attrs[k]; },
    hasAttribute(k: string) { return k in this.attrs; },
    getAttribute(k: string) { return k in this.attrs ? String(this.attrs[k]) : null; },
    addEventListener() {},
    append(...nodes: Stub[]) { this.children.push(...nodes); },
    replaceChildren(...nodes: Stub[]) { this.children = nodes; },
  };
}

vi.mock('./dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./dom')>()),
  h: (tag: string, props: Record<string, any> = {}, ...children: unknown[]) => stub(tag, props, children),
  iconButton: () => stub('button'),
  prefersReducedMotion: () => true,
}));

(globalThis as any).document = {
  createElement: (tag: string) => stub(tag),
  createTextNode: (text: string) => ({ text }),
};

const { HelpDialog } = await import('./help');

function headings(node: Stub): string[] {
  const out: string[] = [];
  if (node.tag === 'h3') out.push(node.text);
  for (const c of node.children) out.push(...headings(c));
  return out;
}

describe('HelpDialog 七端说明', () => {
  it('覆盖 Codex、WorkBuddy、Cursor、TRAE CN、豆包工作、DeepSeek 各自章节', () => {
    const dialog = new HelpDialog();
    const hs = headings(dialog.el as unknown as Stub);
    for (const name of ['Codex', 'WorkBuddy', 'Cursor', 'TRAE CN', '豆包工作', 'DeepSeek']) {
      expect(hs, `帮助缺少 ${name} 章节`).toContain(name);
    }
  });
});

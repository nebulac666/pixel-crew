// 顶栏「每日看板」：小人总量（本人 + 调用的子智能体）的四个排名块与「今日摸鱼榜」。
// 排名纯逻辑在 leaderboard-model.ts；数据直接来自实时快照，后台刷新用量后下次渲染即同步。
import type { UiComponent, UiContext } from './context';
import { h, iconButton, setHidden, setText, setTitle } from './dom';
import { ICONS } from './icons';
import { buildDailyBoard, type BoardBlock, type BoardEntry, type BoardKey, type SlackerEntry } from './leaderboard-model';
import { formatCompactTokens } from './usage-meta';
import { tr } from '../../../shared/i18n';

/** 奖杯像素图标（与顶栏按钮同一笔触）。 */
const BOARD_ICON =
  '<svg class="ui-px-icon" width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M1 1h8v3H8v1H7v1H6v1H4V6H3V5H2V4H1zM3 7h4v1H6v1H4V8H3zM2 2h1v2H2zM7 2h1v2H7z"/></svg>';

const MEDAL: Record<'gold' | 'silver' | 'bronze', string> = { gold: '🥇', silver: '🥈', bronze: '🥉' };

const BLOCK_LABELS: Record<BoardKey, string> = {
  historyTokens: '历史token',
  historyWork: '历史工作时间',
  todayTokens: '今日token',
  todayWork: '今日工作时间',
};

function formatValue(entry: BoardEntry, unit: BoardBlock['unit']): string {
  if (unit === 'tokens') return formatCompactTokens(entry.value);
  return `${Math.round(entry.value).toLocaleString()} ${tr('分钟')}`;
}

function exactValue(entry: BoardEntry, unit: BoardBlock['unit']): string {
  if (unit === 'tokens') return `${Math.round(entry.value).toLocaleString()} token`;
  const min = Math.round(entry.value);
  return `${min} 分钟（约 ${Math.floor(min / 60)} 小时 ${min % 60} 分钟）`;
}

interface BlockRefs {
  list: HTMLElement;
  empty: HTMLElement;
  count: HTMLElement;
}

export class DailyBoard implements UiComponent {
  readonly button: HTMLButtonElement;
  readonly el: HTMLDialogElement;
  private blocks = new Map<BoardKey, BlockRefs>();
  private slackerList: HTMLElement;
  private slackerEmpty: HTMLElement;
  private slackerCount: HTMLElement;
  private opener: HTMLElement | null = null;
  private lastSig = '';

  constructor(private ctx: UiContext) {
    this.button = iconButton(BOARD_ICON, tr('每日看板：小人与摸鱼榜排名（B）'), () => this.toggle());
    this.button.setAttribute('aria-haspopup', 'dialog');

    const grid = h('div', { class: 'ui-board__grid' });
    const keys: BoardKey[] = ['historyTokens', 'historyWork', 'todayTokens', 'todayWork'];
    for (const key of keys) {
      const list = h('div', { class: 'ui-board__rows' });
      const empty = h('p', { class: 'ui-board__empty', text: tr('暂无数据') });
      const count = h('span', { class: 'ui-board__card-count' });
      grid.append(
        h(
          'section',
          { class: 'ui-board__card', attrs: { 'data-board': key } },
          h(
            'div',
            { class: 'ui-board__card-head' },
            h('span', { class: 'ui-board__card-icon', text: key.endsWith('Work') ? '⏱️' : '🪙', attrs: { 'aria-hidden': 'true' } }),
            h('h3', { text: tr(BLOCK_LABELS[key]) }),
            count,
          ),
          list,
          empty,
        ),
      );
      this.blocks.set(key, { list, empty, count });
    }

    this.slackerList = h('div', { class: 'ui-board__rows ui-board__rows--slack' });
    this.slackerEmpty = h('p', { class: 'ui-board__empty', text: tr('今天没有摸鱼的小人 🎉') });
    this.slackerCount = h('span', { class: 'ui-board__card-count' });
    const slackerCard = h(
      'section',
      { class: 'ui-board__card ui-board__card--slack', attrs: { 'data-board': 'slackers' } },
      h(
        'div',
        { class: 'ui-board__card-head' },
        h('span', { class: 'ui-board__card-icon', text: '🐟', attrs: { 'aria-hidden': 'true' } }),
        h('h3', { text: tr('今日摸鱼榜') }),
        h('span', { class: 'ui-board__card-sub', text: tr('今日 token 与工作时长均为 0') }),
        this.slackerCount,
      ),
      this.slackerList,
      this.slackerEmpty,
    );

    const close = iconButton(ICONS.close, tr('关闭（Esc）'), () => this.close(), 'ui-icon-btn--sm');
    this.el = h(
      'dialog',
      { class: 'ui-dialog ui-board', attrs: { 'aria-labelledby': 'ui-board-title' } },
      h(
        'div',
        { class: 'ui-dialog__head ui-board__head' },
        h(
          'div',
          { class: 'ui-board__title' },
          h('h2', { text: tr('每日看板'), attrs: { id: 'ui-board-title' } }),
          h('span', { class: 'ui-board__sub', text: tr('均按总量排名：本人 + 调用的子智能体') }),
        ),
        close,
      ),
      h(
        'div',
        { class: 'ui-board__body' },
        grid,
        slackerCard,
        h('p', { class: 'ui-board__note', text: tr('点击任意小人可跳到详情；历史与今日用量每 5 分钟从本机只读会话文件刷新。') }),
      ),
    );
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
    this.el.addEventListener('keydown', (e) => e.stopPropagation());
    this.el.addEventListener('close', () => this.onClosed());
  }

  get isOpen(): boolean {
    return this.el.open;
  }

  open(): void {
    if (this.el.open) return;
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.lastSig = '';
    this.el.showModal();
    this.button.setAttribute('aria-expanded', 'true');
    this.render();
  }

  close(): void {
    if (this.el.open) this.el.close();
  }

  toggle(): void {
    if (this.el.open) this.close();
    else this.open();
  }

  private onClosed(): void {
    this.button.setAttribute('aria-expanded', 'false');
    if (this.opener?.isConnected) this.opener.focus({ preventScroll: true });
    this.opener = null;
  }

  render(): void {
    if (!this.el.open) return;
    const agents = this.ctx.store.snapshot?.agents ?? [];
    // 只在排名数据变化时重建 DOM（每帧都会调用 render）。
    const sig = agents
      .map((a) => {
        const u = a.usage;
        const s = u?.sub;
        return `${a.id}:${a.name}:${u?.total ?? 0}:${u?.day ?? 0}:${u?.workTotal ?? 0}:${u?.workDay ?? 0}:${s?.day ?? 0}:${s?.workDay ?? 0}`;
      })
      .join('|');
    if (sig === this.lastSig) return;
    this.lastSig = sig;
    const data = buildDailyBoard(agents);
    for (const block of data.blocks) {
      const r = this.blocks.get(block.key)!;
      setText(r.count, block.entries.length ? tr('{0} 位', [block.entries.length]) : '');
      setHidden(r.empty, block.entries.length > 0);
      r.list.replaceChildren(...block.entries.map((e) => this.createRow(e, block.unit)));
    }
    setText(this.slackerCount, data.slackers.length ? tr('{0} 位', [data.slackers.length]) : '');
    setHidden(this.slackerEmpty, data.slackers.length > 0);
    this.slackerList.replaceChildren(...data.slackers.map((s) => this.createSlacker(s)));
  }

  private createRow(entry: BoardEntry, unit: BoardBlock['unit']): HTMLElement {
    const rank = h(
      'span',
      {
        class: `ui-board__rank${entry.medal ? ` is-${entry.medal}` : ''}`,
        text: entry.medal ? MEDAL[entry.medal] : String(entry.rank),
      },
    );
    const name = h('span', { class: 'ui-board__name', text: entry.name });
    const val = h('span', { class: 'ui-board__value', text: formatValue(entry, unit) });
    setTitle(val, `${entry.name}：${exactValue(entry, unit)}`);
    const row = h(
      'div',
      { class: `ui-board__row${entry.medal ? ` is-${entry.medal}` : ''}`, role: 'button', tabIndex: 0 },
      rank,
      name,
      val,
    );
    const jump = () => {
      this.close();
      this.ctx.select({ type: 'agent', id: entry.id }, { focus: true });
    };
    row.addEventListener('click', jump);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        jump();
      }
    });
    return row;
  }

  private createSlacker(s: SlackerEntry): HTMLElement {
    const row = h(
      'div',
      { class: 'ui-board__row ui-board__row--slack', role: 'button', tabIndex: 0 },
      h('span', { class: 'ui-board__fish', text: '🐟', attrs: { 'aria-hidden': 'true' } }),
      h('span', { class: 'ui-board__name', text: s.name }),
      h('span', { class: 'ui-board__value', text: `0 ${tr('token')} · 0 ${tr('分钟')}` }),
    );
    const jump = () => {
      this.close();
      this.ctx.select({ type: 'agent', id: s.id }, { focus: true });
    };
    row.addEventListener('click', jump);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        jump();
      }
    });
    return row;
  }
}

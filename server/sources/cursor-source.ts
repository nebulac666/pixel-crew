// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import type { AccountsService } from '../accounts/service';
import { OFFLINE_GRACE_MS, type Office } from '../model/office';
import type { Activity } from '../../shared/types';
import type { AgentSource } from './source';
import { createDesktopTerminalParser } from './desktop-terminal';
import type { TerminalParser } from './terminal';
import { cursorSessions, type CursorSession } from './cursor-sessions';
import { truncate } from '../../shared/activity';

const DESKTOP_ACTIVE_MS = 2 * 60_000;
/** 与 Codex / Claude / WorkBuddy 一致：最近 30 天有写入的会话全部进场（可用 OFFICECREW_CURSOR_DAYS 调整）。 */
const CURSOR_HISTORY_MS = Math.max(1, Number(process.env.OFFICECREW_CURSOR_DAYS) || 30) * 24 * 3600_000;

const ACCOUNT: { id: string; name: string; short: string; color: string } = {
  id: '.cursor',
  name: 'Cursor',
  short: 'R',
  color: '#7c8cff',
};

function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16);
}

function titleActivity(session: CursorSession): Activity[] {
  if (!session.title) return [];
  return [
    {
      id: `${session.id}#cursor:${fnv(session.title)}`,
      kind: 'prompt',
      icon: '📨',
      text: truncate(session.title, 46),
      detail: truncate(session.title, 300),
      at: session.updatedAt,
    },
  ];
}

export class CursorSource implements AgentSource {
  readonly provider = 'cursor' as const;
  private visible = new Map<string, { cwd: string; path: string }>();
  private transcripts = new Map<string, string>();
  private currentCwds = new Map<string, string>();
  private timer?: ReturnType<typeof setTimeout>;
  private running?: Promise<void>;
  private stopped = false;
  private ok = true;
  private accountId = ACCOUNT.id;

  constructor(
    private root: string,
    private accounts: AccountsService,
    private office: Office,
    private home = homedir(),
    private onChange?: () => void,
  ) {}

  async start(): Promise<void> {
    this.stopped = false;
    const entries = this.accounts.setProviderAccounts('cursor', [{ dir: this.root, detected: { ...ACCOUNT, configDir: this.root } }]);
    this.accountId = entries[0]?.id ?? ACCOUNT.id;
    this.office.beginBoot();
    try {
      await this.poll();
    } finally {
      this.office.endBoot();
    }
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
  }

  sources() {
    return [{ provider: this.provider, path: this.root, label: this.accountId, sessions: this.visible.size, ok: this.ok }];
  }

  /** 该来源占用房间的固定顺序（与 Codex 0+ / Claude 10000+ 分层，互不冲突）。 */
  roomRanks(): Map<string, number> {
    const cwds = [...new Set(this.currentCwds.values())].sort((a, b) => a.localeCompare(b));
    return new Map(cwds.map((cwd, i) => [cwd, 20_000 + i]));
  }

  transcriptPathOf(agentId: string): string | undefined {
    const sessionId = this.sessionOf(agentId);
    return sessionId ? this.transcripts.get(sessionId) : undefined;
  }

  terminalParser(agentId: string): TerminalParser | undefined {
    return this.sessionOf(agentId) ? createDesktopTerminalParser('cursor') : undefined;
  }

  private sessionOf(agentId: string): string | undefined {
    const prefix = `${this.accountId}:`;
    return agentId.startsWith(prefix) ? agentId.slice(prefix.length) : undefined;
  }

  /** 立即重新同步一次（/api/refresh 或文件 watch 触发）。 */
  async pollNow(): Promise<void> {
    if (this.stopped) return;
    if (this.running) await this.running;
    if (this.stopped) return;
    clearTimeout(this.timer);
    await this.poll();
  }

  private poll(): Promise<void> {
    if (this.running) return this.running;
    this.running = this.pollOnce().finally(() => { this.running = undefined; });
    return this.running;
  }

  private async pollOnce(): Promise<void> {
    try {
      const now = Date.now();
      const sessions = await cursorSessions(this.root, now - CURSOR_HISTORY_MS, this.home);
      const next = new Map<string, { cwd: string; path: string }>();
      const nextFiles = new Map<string, string>();
      for (const session of sessions.values()) {
        const id = `${this.accountId}:${session.id}`;
        next.set(session.id, { cwd: session.cwd, path: session.path });
        nextFiles.set(session.id, session.path);
        const status = now - session.updatedAt < DESKTOP_ACTIVE_MS ? 'working' : 'idle';
        if (this.visible.has(session.id)) {
          // 与 Codex / Claude / WorkBuddy 一致：改名、项目移动、状态时间即时同步。
          this.office.updateDisplayName(id, session.title);
          this.office.moveMain(id, session.cwd);
          this.office.setStatus(id, status, undefined, session.updatedAt);
        } else {
          this.office.addMain({
            id,
            sessionId: session.id,
            cwd: session.cwd,
            provider: this.provider,
            account: this.accountId,
            role: session.title || ACCOUNT.name,
            displayName: session.title,
            startedAt: session.updatedAt,
            status,
          });
        }
        for (const activity of titleActivity(session)) this.office.addActivity(id, activity, false);
      }
      for (const [sessionId, prev] of this.visible) {
        if (!next.has(sessionId)) {
          this.office.closeMain(`${this.accountId}:${sessionId}`, existsSync(prev.path) ? OFFLINE_GRACE_MS : 0);
        }
      }
      this.visible = next;
      this.transcripts = nextFiles;
      this.currentCwds = new Map([...next.values()].map((v) => [v.cwd, v.cwd]));
      this.ok = true;
      this.onChange?.();
    } catch {
      this.ok = false;
    } finally {
      if (!this.stopped) this.timer = setTimeout(() => void this.poll(), 5000);
    }
  }
}

export function discoverCursorDir(env: NodeJS.ProcessEnv = process.env, home = env.HOME || env.USERPROFILE || homedir()): string | undefined {
  const raw = env.OFFICECREW_CURSOR_DIR?.trim();
  const root = raw || join(home, '.cursor');
  return existsSync(join(root, 'projects')) ? root : undefined;
}

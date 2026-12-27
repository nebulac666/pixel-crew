// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// 豆包工作的终端会话历史（HistoryProvider 'doubao'）：
// <profile>/.doubaowork/agent_mode/workspace/.sessions/<id>/agents/<agentId>/system/trajectory.jsonl，
// 标题与项目名来自 IndexedDB WAL（doubaoIndex），正文是可直接喂给 DesktopParser('doubao') 的明文 JSONL。
import { readdirSync, statSync, type Dirent } from 'node:fs';
import { join } from 'node:path';
import type { RecentSession } from '../../shared/types';
import { tr } from '../../shared/i18n';
import { createDesktopTerminalParser } from './desktop-terminal';
import { doubaoSessions } from './doubao-sessions';
import {
  desktopHistoryHasAccount,
  desktopHistoryLimit,
  desktopHistoryRow,
  desktopHistoryWindow,
  fileSize,
  safeSessionPath,
  type DesktopHistoryOptions,
} from './desktop-history';
import { inHistoryRange, type HistoryRange } from './history-range';
import type { HistoryProvider, HistoryResolveResult } from './source';

const SESSION_ID = /^\d{15,20}$/;
const PROFILE_DIR = /^(Default|Profile \d+)$/;

export class DoubaoHistory implements HistoryProvider {
  readonly provider = 'doubao' as const;

  constructor(private readonly opts: DesktopHistoryOptions) {}

  hasAccount(account: string): boolean {
    return desktopHistoryHasAccount(this.opts, account);
  }

  async list(range?: HistoryRange): Promise<RecentSession[]> {
    const window = desktopHistoryWindow(this.opts, range);
    const out: RecentSession[] = [];
    for (const acc of this.opts.accounts()) {
      const sessions = await doubaoSessions(acc.dir, window.since).catch(() => undefined);
      if (!sessions) continue;
      for (const s of sessions.values()) {
        if (!inHistoryRange(s.updatedAt, window)) continue;
        out.push(
          desktopHistoryRow(this.opts, 'doubao', {
            account: acc.id,
            sessionId: s.id,
            project: s.project ? join(acc.dir, 'projects', s.project) : undefined,
            title: s.title,
            lastAt: s.updatedAt,
            size: await fileSize(s.path),
          }),
        );
      }
    }
    return out.sort((a, b) => b.lastAt - a.lastAt).slice(0, desktopHistoryLimit(this.opts));
  }

  resolve(account: string, sessionId: string): HistoryResolveResult {
    if (!SESSION_ID.test(sessionId)) return { status: 400, error: tr('会话 ID 无效') };
    const acc = this.opts.accounts().find((a) => a.id === account);
    if (!acc) return { status: 404, error: tr('未知账号｜conta desconhecida') };
    let best: { path: string; mtimeMs: number } | undefined;
    for (const profile of readdirSync(acc.dir, { withFileTypes: true })) {
      if (!profile.isDirectory() || !PROFILE_DIR.test(profile.name)) continue;
      const agentsDir = join(acc.dir, profile.name, '.doubaowork', 'agent_mode', 'workspace', '.sessions', sessionId, 'agents');
      let agents: Dirent[];
      try {
        agents = readdirSync(agentsDir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const agent of agents) {
        if (!agent.isDirectory()) continue;
        const real = safeSessionPath(acc.dir, join(agentsDir, agent.name, 'system', 'trajectory.jsonl'));
        if (!real) continue;
        try {
          const mtimeMs = statSync(real).mtimeMs;
          if (!best || mtimeMs > best.mtimeMs) best = { path: real, mtimeMs };
        } catch {
          /* 列表与读取之间消失 */
        }
      }
    }
    if (best) return { path: best.path, createParser: () => createDesktopTerminalParser('doubao') };
    return { status: 404, error: tr('未找到会话') };
  }
}

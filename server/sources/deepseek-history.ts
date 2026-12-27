// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// DeepSeek Harness 的终端会话历史（HistoryProvider 'deepseek'）：
// 会话目录在 <root>/sessions/<slug>/session-<uuid>/，正文为 session.vN.jsonl(.zstd)；
// 标题与回合在明文 session_projcache/sessions/<id>.json（不解压 zstd），终端与实时 agent 同口径。
import { readdirSync, statSync, type Dirent } from 'node:fs';
import { join } from 'node:path';
import type { RecentSession } from '../../shared/types';
import { tr } from '../../shared/i18n';
import { createDesktopTerminalParser, deepseekTerminalEntries } from './desktop-terminal';
import { deepseekSessions } from './deepseek-sessions';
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

const SESSION_ID = /^session-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PAYLOAD = /^session(?:\.v\d+)?\.jsonl(?:\.zstd)?$/i;

export class DeepSeekHistory implements HistoryProvider {
  readonly provider = 'deepseek' as const;

  constructor(private readonly opts: DesktopHistoryOptions) {}

  hasAccount(account: string): boolean {
    return desktopHistoryHasAccount(this.opts, account);
  }

  async list(range?: HistoryRange): Promise<RecentSession[]> {
    const window = desktopHistoryWindow(this.opts, range);
    const out: RecentSession[] = [];
    for (const acc of this.opts.accounts()) {
      const sessions = await deepseekSessions(acc.dir, window.since).catch(() => undefined);
      if (!sessions) continue;
      for (const s of sessions.values()) {
        if (!inHistoryRange(s.updatedAt, window)) continue;
        out.push(
          desktopHistoryRow(this.opts, 'deepseek', {
            account: acc.id,
            sessionId: s.id,
            project: s.cwd,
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
    const sessions = join(acc.dir, 'sessions');
    let slugs: Dirent[];
    try {
      slugs = readdirSync(sessions, { withFileTypes: true });
    } catch {
      return { status: 404, error: tr('未找到会话') };
    }
    const entries = () => deepseekTerminalEntries(acc.dir, sessionId);
    const createParser = () => createDesktopTerminalParser('deepseek');
    let best: { path: string; mtimeMs: number } | undefined;
    for (const slug of slugs) {
      if (!slug.isDirectory()) continue;
      const dir = join(sessions, slug.name, sessionId);
      let files: Dirent[];
      try {
        files = readdirSync(dir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const file of files) {
        if (!file.isFile() || !PAYLOAD.test(file.name)) continue;
        const real = safeSessionPath(acc.dir, join(dir, file.name));
        if (!real) continue;
        try {
          const mtimeMs = statSync(real).mtimeMs;
          if (!best || mtimeMs > best.mtimeMs) best = { path: real, mtimeMs };
        } catch {
          /* 列表与读取之间消失 */
        }
      }
    }
    // 压缩正文（.zstd）不交给按行读取的交付物索引，终端走 projcache 的整份对话（无缓存时为空终端）。
    if (!best) return { status: 404, error: tr('未找到会话') };
    const path = best.path.endsWith('.zstd') ? undefined : best.path;
    return { ...(path ? { path } : {}), createParser, entries };
  }
}

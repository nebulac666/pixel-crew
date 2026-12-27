// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// TRAE CN / 豆包工作 / DeepSeek 的终端会话历史（HistoryProvider，见 sources/source.ts）：
// 与 CodexHistory / CursorHistory 共用同一契约——按账号目录列时间窗口内的真实会话，
// 打开中的会话关联办公室主 agent，resolve 校验 id 与真实路径（禁止 path traversal）。
import { realpathSync, statSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { sep } from 'node:path';
import type { Provider, RecentSession } from '../../shared/types';
import { HISTORY_LIMIT } from './history';
import { defaultHistoryRange, inHistoryRange, type HistoryRange } from './history-range';

export interface DesktopHistoryAccount {
  id: string;
  /** 本进程读取的工具数据目录（桌面端与 CLI 各一个账号）。 */
  dir: string;
}

export interface DesktopHistoryOptions {
  accounts: () => readonly DesktopHistoryAccount[];
  openAgentOf: (account: string, sessionId: string) => string | undefined;
  now?: () => number;
  limit?: number;
}

/** 扫描出的单条会话（未拼接办公室状态前的公共字段）。 */
export interface DesktopHistoryRow {
  account: string;
  sessionId: string;
  /** 真实项目目录（房间）；无法确定时省略。 */
  project?: string;
  /** 房间目录名；project 缺失时用于显示。 */
  projectDir?: string;
  title?: string;
  lastAt: number;
  size: number;
}

/** 七端统一的 RecentSession 组装：open/agentId 只由办公室在场主 agent 决定。 */
export function desktopHistoryRow(opts: DesktopHistoryOptions, provider: Provider, row: DesktopHistoryRow): RecentSession {
  const agentId = opts.openAgentOf(row.account, row.sessionId);
  const out: RecentSession = {
    account: row.account,
    provider,
    sessionId: row.sessionId,
    projectDir: row.projectDir ?? row.project ?? '.',
    lastAt: row.lastAt,
    size: row.size,
    open: !!agentId,
  };
  if (row.project) out.project = row.project;
  if (row.title) out.title = row.title;
  if (agentId) out.agentId = agentId;
  return out;
}

/** 时间窗口与历史列表上限：与 CursorHistory / CodexHistory 一致。 */
export function desktopHistoryWindow(opts: DesktopHistoryOptions, range?: HistoryRange): HistoryRange {
  return range ?? defaultHistoryRange(opts.now?.() ?? Date.now());
}

export function desktopHistoryLimit(opts: DesktopHistoryOptions): number {
  return opts.limit ?? HISTORY_LIMIT;
}

export function desktopHistoryHasAccount(opts: DesktopHistoryOptions, account: string): boolean {
  return opts.accounts().some((a) => a.id === account);
}

/** 只接受解析后仍位于账号目录内的真实文件（符号链接越界一律拒绝）。 */
export function safeSessionPath(root: string, candidate: string): string | undefined {
  let realRoot: string;
  try {
    realRoot = realpathSync(root);
  } catch {
    return undefined;
  }
  try {
    const real = realpathSync(candidate);
    if (!real.startsWith(realRoot + sep)) return undefined;
    if (!statSync(real).isFile()) return undefined;
    return real;
  } catch {
    return undefined;
  }
}

/** 文件存在时返回大小，否则 0（列表期间被删不中断整次扫描）。 */
export async function fileSize(path: string | undefined): Promise<number> {
  if (!path) return 0;
  try {
    const info = await stat(path);
    return info.isFile() ? info.size : 0;
  } catch {
    return 0;
  }
}

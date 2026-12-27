// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// 七家来源的小人详情历史（与 WorkBuddy / Codex / Claude 同口径）：
// 从各自真实会话文件尾部提取最近的用户指令与助手回复，按条目稳定 id 去重，
// 供 Office.addActivity 写入 agent.recent / history。读不到逐句对话的来源返回空数组，不编造。
import { open, readFile, stat } from 'node:fs/promises';
import { closeSync, openSync, readFileSync, readSync, statSync } from 'node:fs';
import { zstdDecompressSync } from 'node:zlib';
import type { Activity } from '../../shared/types';
import { truncate } from '../../shared/activity';
import { createDesktopTerminalParser } from './desktop-terminal';

const TAIL_BYTES = 96 * 1024;
const MAX_FILE_BYTES = 64 * 1024 * 1024;
const MAX_MESSAGES = 12;

export type DesktopActivityKind = 'cursor' | 'trae' | 'deepseek' | 'doubao' | 'claude';

/** 七端共用的稳定消息 id 哈希（FNV-1a），避免重复轮询把同一条消息写进历史。 */
export function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16);
}

async function tailLines(path: string): Promise<string[]> {
  const info = await stat(path).catch(() => undefined);
  if (!info?.isFile() || !info.size || info.size > MAX_FILE_BYTES) return [];
  if (path.endsWith('.zstd') || path.endsWith('.zst')) {
    try {
      return zstdDecompressSync(await readFile(path)).toString('utf8').split('\n');
    } catch {
      return [];
    }
  }
  const handle = await open(path, 'r').catch(() => undefined);
  if (!handle) return [];
  try {
    const length = Math.min(info.size, TAIL_BYTES);
    const buf = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buf, 0, length, info.size - length);
    return buf.toString('utf8', 0, bytesRead).split('\n');
  } finally {
    await handle.close();
  }
}

/** 同步读尾部（供必须保持同步契约的来源使用；压缩文件走异步版本）。 */
function tailLinesSync(path: string): string[] {
  let info;
  try {
    info = statSync(path);
  } catch {
    return [];
  }
  if (!info.isFile() || !info.size || info.size > MAX_FILE_BYTES) return [];
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch {
    return [];
  }
  try {
    const length = Math.min(info.size, TAIL_BYTES);
    const buf = Buffer.alloc(length);
    const bytesRead = readSync(fd, buf, 0, length, info.size - length);
    return buf.toString('utf8', 0, bytesRead).split('\n');
  } finally {
    closeSync(fd);
  }
}

function fromLines(lines: string[], kind: DesktopActivityKind, sessionId: string, updatedAt: number): Activity[] {
  const parser = createDesktopTerminalParser(kind, updatedAt);
  const out: Activity[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      for (const e of parser.push(line)) {
        if (e.kind !== 'user' && e.kind !== 'assistant') continue;
        const at = Number.isFinite(e.at) && e.at > 0 ? e.at : updatedAt;
        out.push({
          id: `${sessionId}#${kind}:${fnv(e.id + ':' + e.text)}`,
          kind: e.kind === 'user' ? 'prompt' : 'respond',
          icon: e.kind === 'user' ? '📨' : '💬',
          text: truncate(e.text, 46),
          detail: truncate(e.text, 300),
          at,
        });
      }
    } catch {
      /* 半行或压缩损坏时跳过 */
    }
  }
  return out.slice(-MAX_MESSAGES).sort((a, b) => a.at - b.at);
}

/** 读取一个会话文件最近的消息，返回可直接交给 Office.addActivity 的 Activity 列表。 */
export async function desktopActivities(
  kind: DesktopActivityKind,
  sessionId: string,
  path: string,
  updatedAt: number,
): Promise<Activity[]> {
  return fromLines(await tailLines(path), kind, sessionId, updatedAt);
}

/** 同步版本（Claude 历史来源等同步轮询链路使用）。 */
export function desktopActivitiesSync(
  kind: DesktopActivityKind,
  sessionId: string,
  path: string,
  updatedAt: number,
): Activity[] {
  return fromLines(tailLinesSync(path), kind, sessionId, updatedAt);
}

/**
 * 与 WorkBuddyLive 的回填顺序一致：最新一条设为当前气泡，其余进历史；
 * 全部不进实时 feed（历史会话恢复不该刷屏）。
 */
export function addBackfilledHistory(
  office: { addActivity(id: string, activity: Activity, current: boolean, opts?: { filler?: boolean }): void },
  id: string,
  activities: readonly Activity[],
): void {
  if (!activities.length) return;
  office.addActivity(id, activities[activities.length - 1], true, { filler: true });
  for (let i = 0; i < activities.length - 1; i++) {
    office.addActivity(id, activities[i], false, { filler: true });
  }
}

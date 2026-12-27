// WorkBuddy 的会话目录是自动生成的（~/WorkBuddy/spaces/2026_...、~/WorkBuddy/2026-...），
// 用户看到的名字在 workbuddy.db 里（spaces.name / sessions.title）。
//
// 根源方案：房间身份始终是真实目录（终端、文件访问都依赖真实 cwd），只把「显示名」注入
// RoomAliases 的默认名。优先级：用户手动重命名 > 这里提供的空间名/会话标题 > 目录名。
// 不改写 cwd、不猜测目录名格式，因此新空间、新临时会话、改名都能自动正确显示。
import { basename, join } from 'node:path';
import { pathKey } from '../path-key';
import { ROOM_NAME_MAX } from '../model/room-aliases';

function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim().slice(0, ROOM_NAME_MAX);
}

function isActive(row: Record<string, unknown>): boolean {
  const d = row.deleted_at;
  return d === null || d === undefined || Number(d) <= 0;
}

/**
 * 读 workbuddy.db，返回「真实 cwd（pathKey）→ 用户可见的房间名」。
 * - 归属空间的会话：空间自己的目录用空间名；主目录指向外部项目时用项目目录名。
 * - 临时/游乐场会话（is_playground=1，没有空间）：用会话标题（自定义标题优先）。
 * 数据库不存在或没有 node:sqlite 时返回空映射，房间名退回目录名。
 */
export async function workBuddyRoomNames(dbPath: string): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      try {
        const rows = db.prepare('SELECT name, primary_folder_path, create_folder_path, deleted_at FROM spaces').all() as Record<string, unknown>[];
        for (const row of rows) {
          if (!isActive(row)) continue;
          const folder = typeof row.create_folder_path === 'string' ? row.create_folder_path.trim() : '';
          const primary = typeof row.primary_folder_path === 'string' ? row.primary_folder_path.trim() : '';
          if (!folder && !primary) continue;
          const spaceName = cleanName(row.name);
          // 主目录是另一个真实项目目录时，显示项目名；否则显示空间名。
          const ownSpace = !primary || pathKey(primary) === pathKey(folder);
          const name = ownSpace ? spaceName || basename(folder) : cleanName(basename(primary)) || spaceName;
          if (!name) continue;
          if (folder) out.set(pathKey(folder), name);
          if (primary) out.set(pathKey(primary), name);
        }
      } catch {
        // 旧数据库没有 spaces 表时忽略。
      }
      try {
        const rows = db.prepare('SELECT cwd, title, custom_title, is_playground, deleted_at FROM sessions').all() as Record<string, unknown>[];
        for (const row of rows) {
          if (!isActive(row) || Number(row.is_playground) !== 1) continue;
          const cwd = typeof row.cwd === 'string' ? row.cwd.trim() : '';
          if (!cwd || out.has(pathKey(cwd))) continue;
          const name = cleanName(row.custom_title) || cleanName(row.title);
          if (name) out.set(pathKey(cwd), name);
        }
      } catch {
        // 旧数据库没有 sessions 表时忽略。
      }
    } finally {
      db.close();
    }
  } catch {
    // 没有数据库/`node:sqlite`：全部退回目录名。
  }
  return out;
}

/** WorkBuddy 数据根下的 workbuddy.db 路径（由调用方用 discoverWorkbuddyDir 解析）。 */
export function workBuddyDbPath(root: string): string {
  return join(root, 'workbuddy.db');
}

/** 读取 WorkBuddy 空间的固定排序（spaces.sort_order），用于稳定办公室顺序。 */
export async function workBuddyRoomOrder(dbPath: string): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      const rows = db.prepare('SELECT create_folder_path, primary_folder_path, sort_order, deleted_at FROM spaces').all() as Record<string, unknown>[];
      for (const row of rows) {
        if (!isActive(row)) continue;
        const order = Number(row.sort_order);
        if (!Number.isFinite(order)) continue;
        const folder = typeof row.create_folder_path === 'string' ? row.create_folder_path.trim() : '';
        const primary = typeof row.primary_folder_path === 'string' ? row.primary_folder_path.trim() : '';
        if (folder) out.set(pathKey(folder), order);
        if (primary) out.set(pathKey(primary), order);
      }
    } finally {
      db.close();
    }
  } catch {
    // 没有数据库：顺序退回房间名排序
  }
  return out;
}

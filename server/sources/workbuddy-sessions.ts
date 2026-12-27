// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// WorkBuddy 的会话事实来源是 workbuddy.db 的 sessions 表（transcript 会长期留在磁盘上）：
// - 新增会话：出现新的 transcript，同时数据库新增一行；
// - 删除/归档会话：WorkBuddy 把 `deleted_at` 写成时间戳（本地删除），或把 status 置为
//   archived/deleted（侧边栏不可见），或整行删除；transcript 可能仍在；
// - 活跃判定沿用 WorkBuddy 自己的语义：`deleted_at IS NULL OR deleted_at < 0`（-1 是私有/云会话的占位），
//   且 status 不是归档/删除态。
// 房间显示名由 workbuddy-room-names.ts 提供，不改变会话的真实 cwd。
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export interface WorkBuddySessionStates {
  /** 数据库是否可读且包含 sessions 表（不可读时不做任何基于数据库的增删）。 */
  ok: boolean;
  /** 数据库中全部会话 id。 */
  known: Set<string>;
  /** 未删除、未归档的会话 id（deleted_at IS NULL OR deleted_at < 0）。 */
  active: Set<string>;
  /** 已删除或归档的会话 id（deleted_at > 0，或 status 为 archived/deleted 等归档态）。 */
  deleted: Set<string>;
  /** WorkBuddy 侧边栏实际可见的会话 id：同一自动化的多次运行只保留最新一条。 */
  sidebar: Set<string>;
  /** 侧边栏可见会话所属空间的真实目录（sessionId -> cwd），与 WorkBuddy 空间归属一致。 */
  rooms: Map<string, string>;
  /** 侧边栏显示标题（自动化聚合项取 automations.name，其余取 custom_title || title）。 */
  titles: Map<string, string>;
}

const EMPTY_STATES: WorkBuddySessionStates = {
  ok: false,
  known: new Set(),
  active: new Set(),
  deleted: new Set(),
  sidebar: new Set(),
  rooms: new Map(),
  titles: new Map(),
};

type SqliteDb = { prepare: (sql: string) => { all: () => Record<string, unknown>[] } };

/** WorkBuddy 的归档/删除态（大小写不敏感）；这些会话在侧边栏不可见，应视为已离场。 */
const ARCHIVED_STATUSES = new Set(['archived', 'deleted', 'trashed', 'trash']);
function isArchivedStatus(status: unknown): boolean {
  return typeof status === 'string' && ARCHIVED_STATUSES.has(status.trim().toLowerCase());
}

/** 复刻 WorkBuddy 侧边栏的会话聚合与空间归属（sidebarTaskCte）。 */
function sidebarState(db: SqliteDb, cols: Set<string>): {
  sidebar: Set<string>;
  rooms: Map<string, string>;
  automationTitles: Map<string, string>;
} {
  const col = (name: string) => (cols.has(name) ? name : 'NULL');
  const rows = db.prepare(`
    SELECT id, deleted_at, transport, status, ${col('user_id')} AS user_id,
      ${col('space_id')} AS space_id,
      ${col('is_background_automation')} AS is_background_automation,
      ${col('project_id')} AS project_id,
      ${col('released_from_automation_id')} AS released_from_automation_id,
      ${col('conversation_origin')} AS conversation_origin,
      ${col('session_settings')} AS session_settings,
      ${col('cwd')} AS cwd,
      COALESCE(${col('last_activity_at')}, ${col('created_at')}) AS sort_ts
    FROM sessions
  `).all();
  const spaceFolders = new Map<string, string>();
  const automationSpaces = new Map<string, string | null>();
  try {
    for (const row of db.prepare('SELECT id, create_folder_path, primary_folder_path, deleted_at, status FROM spaces').all()) {
      const d = row.deleted_at;
      if (typeof row.id !== 'string' || !(d === null || d === undefined || Number(d) <= 0) || isArchivedStatus(row.status)) continue;
      const folder = [row.create_folder_path, row.primary_folder_path]
        .find((p): p is string => typeof p === 'string' && p.trim().length > 0);
      if (folder) spaceFolders.set(row.id, folder.trim());
    }
  } catch { /* 旧数据库没有 spaces 表 */ }
  // WorkBuddy 侧边栏对自动化聚合项用 automations.name（aggName）覆盖会话标题：
  // toSidebarTaskEntry 里 `title: aggName?.trim() || t.title`。自动化改名后，历史运行
  // 的 sessions.title 仍是旧名，必须读 automations 表才与侧边栏一致。
  const automationNames = new Map<string, string>();
  try {
    const autoCols = new Set((db.prepare('PRAGMA table_info(automations)').all() as { name?: unknown }[])
      .map((c) => (typeof c.name === 'string' ? c.name : '')));
    const nameExpr = autoCols.has('name') ? 'name' : 'NULL';
    for (const row of db.prepare(`SELECT id, space_id, deleted_at, ${nameExpr} AS name FROM automations`).all()) {
      const d = row.deleted_at;
      if (typeof row.id !== 'string' || typeof d === 'number' && d > 0) continue;
      automationSpaces.set(row.id, typeof row.space_id === 'string' ? row.space_id : null);
      if (typeof row.name === 'string' && row.name.trim()) automationNames.set(row.id, row.name.trim());
    }
  } catch { /* 旧数据库没有 automations 表 */ }

  const sidebar = new Set<string>();
  const rooms = new Map<string, string>();
  const automationTitles = new Map<string, string>();
  const bestByAutomation = new Map<string, { id: string; sortTs: number; spaceId: string | null; cwd: string | null; automationId: string }>();
  const keep = (id: string, automationId: string, spaceId: string | null, cwd: string | null) => {
    sidebar.add(id);
    const effSpaceId = automationId && automationSpaces.has(automationId)
      ? automationSpaces.get(automationId) ?? spaceId
      : spaceId;
    // 有空间归属时按空间真实目录；无项目会话（space_id 为空）退回数据库里的最新 cwd，
    // 这样会话拖入/移出项目后，房间归属都能从根源对齐 WorkBuddy。
    const room = effSpaceId && spaceFolders.has(effSpaceId)
      ? spaceFolders.get(effSpaceId)
      : (typeof cwd === 'string' && cwd.trim() ? cwd.trim() : undefined);
    if (room) rooms.set(id, room);
    if (automationId) {
      const name = automationNames.get(automationId);
      if (name) automationTitles.set(id, name);
    }
  };
  for (const row of rows) {
    if (typeof row.id !== 'string' || !row.id) continue;
    const d = row.deleted_at;
    if (typeof d === 'number' && d > 0) continue;
    if (row.transport !== 'local' || isArchivedStatus(row.status)) continue;
    let tags: Record<string, unknown> = {};
    try {
      const settings = typeof row.session_settings === 'string' ? JSON.parse(row.session_settings) as Record<string, unknown> : null;
      const t = settings?.conversationTags;
      if (t && typeof t === 'object' && !Array.isArray(t)) tags = t as Record<string, unknown>;
    } catch { /* 忽略损坏的 session_settings */ }
    if (tags.bu === '1' || tags.ls === '1') continue;
    let automationId = '';
    if (row.is_background_automation === 1 && row.project_id == null
      && row.released_from_automation_id == null && (row.conversation_origin ?? '') !== 'teams_scheduler') {
      if (typeof tags.automationId === 'string') automationId = tags.automationId.trim();
    }
    const sortTs = typeof row.sort_ts === 'number' && Number.isFinite(row.sort_ts) ? row.sort_ts : 0;
    const spaceId = typeof row.space_id === 'string' && row.space_id.trim() ? row.space_id.trim() : null;
    const cwd = typeof row.cwd === 'string' && row.cwd.trim() ? row.cwd.trim() : null;
    if (!automationId) {
      keep(row.id, '', spaceId, cwd);
      continue;
    }
    const prev = bestByAutomation.get(automationId);
    if (!prev || sortTs > prev.sortTs || (sortTs === prev.sortTs && row.id > prev.id)) {
      bestByAutomation.set(automationId, { id: row.id, sortTs, spaceId, cwd, automationId });
    }
  }
  for (const best of bestByAutomation.values()) keep(best.id, best.automationId, best.spaceId, best.cwd);
  return { sidebar, rooms, automationTitles };
}

/** 一次读取 sessions 表，得到新增/删除判定所需的全部状态（每 5 秒一次，代价极低）。 */
export async function workbuddySessionStates(dbPath: string): Promise<WorkBuddySessionStates> {
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      const cols = new Set((db.prepare('PRAGMA table_info(sessions)').all() as { name?: unknown }[])
        .map((c) => (typeof c.name === 'string' ? c.name : '')));
      const statusCol = cols.has('status') ? ', status' : '';
      const rows = db.prepare(`SELECT id, deleted_at${statusCol} FROM sessions`).all() as Record<string, unknown>[];
      const known = new Set<string>();
      const active = new Set<string>();
      const deleted = new Set<string>();
      for (const row of rows) {
        if (typeof row.id !== 'string' || !row.id) continue;
        known.add(row.id);
        const d = row.deleted_at;
        if ((typeof d === 'number' && d > 0) || isArchivedStatus(row.status)) deleted.add(row.id);
        else active.add(row.id);
      }
      const titles = new Map<string, string>();
      const titleCols = ['custom_title', 'title'].filter((c) => cols.has(c));
      if (titleCols.length) {
        const titleRows = db.prepare(`SELECT id, ${titleCols.join(', ')} FROM sessions`).all() as Record<string, unknown>[];
        for (const row of titleRows) {
          if (typeof row.id !== 'string' || !row.id) continue;
          const title = titleCols
            .map((c) => (typeof row[c] === 'string' ? (row[c] as string).replace(/\s+/g, ' ').trim() : ''))
            .find(Boolean);
          if (title) titles.set(row.id, title);
        }
      }
      const state = cols.has('transport') && cols.has('status') && cols.has('session_settings')
        ? sidebarState(db, cols)
        : { sidebar: new Set(active), rooms: new Map<string, string>(), automationTitles: new Map<string, string>() };
      // 自动化聚合项以当前自动化名称为准，与 WorkBuddy 侧边栏一致。
      for (const [id, name] of state.automationTitles) titles.set(id, name);
      return { ok: true, known, active, deleted, sidebar: state.sidebar, rooms: state.rooms, titles };
    } finally {
      db.close();
    }
  } catch {
    return EMPTY_STATES;
  }
}

/** 兼容旧调用：只返回已删除 id 的集合。 */
export async function deletedWorkBuddySessions(dbPath: string): Promise<Set<string>> {
  return (await workbuddySessionStates(dbPath)).deleted;
}

/**
 * 用户在办公室侧显式隐藏的会话 id（<dataDir>/ignored-sessions.json，数组或 { ids: [...] }）。
 * 用于 WorkBuddy 本地数据库尚未同步删除标记（例如跨端删除）时，仍能让小人离开办公室；
 * 不改动 WorkBuddy 的任何数据。
 */
export function workbuddyIgnoredSessions(dataDir = process.env.OFFICECREW_DATA_DIR?.trim() || join(homedir(), '.officecrew')): Set<string> {
  try {
    const raw = JSON.parse(readFileSync(join(dataDir, 'ignored-sessions.json'), 'utf8')) as unknown;
    const ids = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' && 'ids' in raw ? (raw as { ids?: unknown }).ids : undefined);
    const out = new Set<string>();
    if (Array.isArray(ids)) for (const id of ids) if (typeof id === 'string' && id.trim()) out.add(id.trim());
    return out;
  } catch {
    return new Set();
  }
}

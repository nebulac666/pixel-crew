// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// WorkBuddy 只在数据库中删除对话（`sessions.deleted_at`），把 transcript 留在磁盘上：过滤器读取
// 数据库，以便 agent 立刻离开房间。没有数据库（或没有 `node:sqlite`）时，不做任何过滤。
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { deletedWorkBuddySessions, workbuddyIgnoredSessions, workbuddySessionStates } from './workbuddy-sessions';

const sqlite = await import('node:sqlite').catch(() => undefined);

describe.skipIf(!sqlite)('deletedWorkBuddySessions', () => {
  it('devolve só as conversas apagadas e ignora banco ausente ou ilegível', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec('CREATE TABLE sessions (id TEXT PRIMARY KEY, deleted_at INTEGER)');
      db.exec("INSERT INTO sessions (id, deleted_at) VALUES ('apagada', 1795876979036), ('aberta', NULL)");
      db.close();
      expect([...await deletedWorkBuddySessions(dbPath)]).toEqual(['apagada']);
      expect((await deletedWorkBuddySessions(join(tmp.dir, 'nao-existe.db'))).size).toBe(0);
      expect((await deletedWorkBuddySessions(tmp.dir)).size).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });

  it('按 WorkBuddy 的活跃语义区分新增、活跃与已删除会话', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec('CREATE TABLE sessions (id TEXT PRIMARY KEY, deleted_at INTEGER)');
      db.exec("INSERT INTO sessions VALUES ('novo', NULL), ('privado', -1), ('apagado', 1795876979036)");
      db.close();
      const states = await workbuddySessionStates(dbPath);
      expect(states.ok).toBe(true);
      expect([...states.active].sort()).toEqual(['novo', 'privado']);
      expect([...states.deleted]).toEqual(['apagado']);
      expect([...states.known].sort()).toEqual(['apagado', 'novo', 'privado']);
      const missing = await workbuddySessionStates(join(tmp.dir, 'nao-existe.db'));
      expect(missing.ok).toBe(false);
      expect(missing.active.size).toBe(0);
      expect(missing.sidebar.size).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });

  it('同一自动化的多次运行只保留最新一条，房间归属按 space_id 对应的真实空间目录', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec(`CREATE TABLE spaces (id TEXT, name TEXT, create_folder_path TEXT, primary_folder_path TEXT, deleted_at INTEGER, status TEXT)`);
      db.exec(`CREATE TABLE automations (id TEXT, space_id TEXT, deleted_at INTEGER)`);
      db.exec(`CREATE TABLE sessions (
        id TEXT PRIMARY KEY, deleted_at INTEGER, transport TEXT, status TEXT, space_id TEXT,
        is_background_automation INTEGER, project_id TEXT, released_from_automation_id TEXT,
        conversation_origin TEXT, session_settings TEXT, last_activity_at INTEGER, created_at INTEGER
      )`);
      db.exec(`INSERT INTO spaces VALUES
        ('space-mac', '我的MAC', '/tmp/space-mac', NULL, -1, 'active'),
        ('space-stock', 'A股短线选股系统', '/tmp/space-stock', '/tmp/space-stock', -1, 'active')
      `);
      db.exec(`INSERT INTO automations VALUES ('auto-credits', 'space-mac', NULL), ('auto-renewal', NULL, NULL)`);
      const automation = (id: string, sortTs: number, automationId: string, spaceId: string) =>
        `('${id}', NULL, 'local', 'completed', '${spaceId}', 1, NULL, NULL, NULL, ` +
        `'{"conversationTags":{"automationId":"${automationId}"}}', ${sortTs}, ${sortTs})`;
      db.exec(`INSERT INTO sessions VALUES
        ${automation('run-old', 1000, 'auto-credits', 'space-mac')},
        ${automation('run-new', 2000, 'auto-credits', 'space-mac')},
        ${automation('other-run', 1500, 'auto-renewal', 'space-stock')},
        ('manual', NULL, 'local', 'active', 'space-stock', 0, NULL, NULL, NULL, NULL, 1800, 1800),
        ('cloud-playground', NULL, 'cloud', 'completed', NULL, 0, NULL, NULL, NULL, NULL, 1900, 1900),
        ('archived', NULL, 'local', 'archived', NULL, 0, NULL, NULL, NULL, NULL, 1900, 1900)
      `);
      db.close();
      const states = await workbuddySessionStates(dbPath);
      expect(states.ok).toBe(true);
      expect([...states.sidebar].sort()).toEqual(['manual', 'other-run', 'run-new']);
      expect(states.active.has('run-old')).toBe(true);
      // 「规则」这类会话：space_id 指向 A股空间，即使 transcript 的 cwd 在别处也应坐在 A股房间。
      expect(states.rooms.get('manual')).toBe('/tmp/space-stock');
      expect(states.rooms.get('run-new')).toBe('/tmp/space-mac');
      // 自动化没有自己的 space_id 时回退到会话自身的 space_id。
      expect(states.rooms.get('other-run')).toBe('/tmp/space-stock');
    } finally {
      tmp.cleanup();
    }
  });
});

describe.skipIf(!sqlite)('归档会话与标题', () => {
  it('status 为归档态的会话视同已删除，立即离场；标题取 custom_title || title', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec(`CREATE TABLE sessions (
        id TEXT PRIMARY KEY, deleted_at INTEGER, status TEXT, custom_title TEXT, title TEXT,
        transport TEXT, session_settings TEXT, last_activity_at INTEGER
      )`);
      db.exec(`INSERT INTO sessions VALUES
        ('live', NULL, 'active', '自定义标题', '原始标题', 'local', NULL, 3000),
        ('no-custom', -1, 'completed', NULL, '会话标题', 'local', NULL, 2000),
        ('archived', NULL, 'archived', NULL, '归档会话', 'local', NULL, 2500),
        ('archived-mixed', NULL, 'ArChIvEd', NULL, '大小写归档', 'local', NULL, 2500),
        ('deleted-status', NULL, 'DELETED', NULL, '删除态', 'local', NULL, 2500),
        ('trashed', NULL, 'trashed', NULL, '回收站', 'local', NULL, 2500),
        ('soft-deleted', 1795876979036, 'completed', NULL, '软删除', 'local', NULL, 2500)
      `);
      db.close();
      const states = await workbuddySessionStates(dbPath);
      expect(states.ok).toBe(true);
      expect([...states.active].sort()).toEqual(['live', 'no-custom']);
      expect([...states.deleted].sort()).toEqual(['archived', 'archived-mixed', 'deleted-status', 'soft-deleted', 'trashed']);
      expect([...states.sidebar].sort()).toEqual(['live', 'no-custom']);
      expect(states.titles.get('live')).toBe('自定义标题');
      expect(states.titles.get('no-custom')).toBe('会话标题');
      expect(states.titles.get('archived')).toBe('归档会话');
      expect([...await deletedWorkBuddySessions(dbPath)].sort()).toEqual([...states.deleted].sort());
    } finally {
      tmp.cleanup();
    }
  });

  it('自动化改名后，聚合项显示当前 automations.name 而非历史运行的 sessions.title', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec(`CREATE TABLE automations (id TEXT, name TEXT, space_id TEXT, deleted_at INTEGER)`);
      db.exec(`CREATE TABLE sessions (
        id TEXT PRIMARY KEY, deleted_at INTEGER, status TEXT, custom_title TEXT, title TEXT,
        transport TEXT, session_settings TEXT, last_activity_at INTEGER,
        is_background_automation INTEGER, project_id TEXT, released_from_automation_id TEXT,
        conversation_origin TEXT, space_id TEXT
      )`);
      db.exec(`INSERT INTO automations VALUES
        ('auto-credits', '积分自动领取', NULL, NULL),
        ('auto-renewal', '续费到期提醒', NULL, NULL)
      `);
      db.exec(`INSERT INTO sessions VALUES
        ('run-credits', NULL, 'completed', NULL, 'WorkBuddy 每日积分自动领取（WBIPC·macOS）', 'local',
          '{"conversationTags":{"automationId":"auto-credits"}}', 2000, 1, NULL, NULL, NULL, NULL),
        ('run-renewal', NULL, 'completed', NULL, '账号续费到期提醒（提前5天）', 'local',
          '{"conversationTags":{"automationId":"auto-renewal"}}', 1900, 1, NULL, NULL, NULL, NULL),
        ('manual', NULL, 'active', '我的标题', '原始标题', 'local', NULL, 1800, 0, NULL, NULL, NULL, NULL)
      `);
      db.close();
      const states = await workbuddySessionStates(dbPath);
      expect(states.titles.get('run-credits')).toBe('积分自动领取');
      expect(states.titles.get('run-renewal')).toBe('续费到期提醒');
      expect(states.titles.get('manual')).toBe('我的标题');
    } finally {
      tmp.cleanup();
    }
  });

  it('无项目会话用数据库 cwd；拖入项目空间后房间归属随 space_id 迁移', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec(`CREATE TABLE spaces (id TEXT, name TEXT, create_folder_path TEXT, primary_folder_path TEXT, deleted_at INTEGER, status TEXT)`);
      db.exec(`CREATE TABLE sessions (
        id TEXT PRIMARY KEY, deleted_at INTEGER, status TEXT, transport TEXT, session_settings TEXT,
        last_activity_at INTEGER, created_at INTEGER, space_id TEXT, cwd TEXT, is_playground INTEGER
      )`);
      db.exec(`INSERT INTO spaces VALUES ('space-1', '我的MAC', '/spaces/my-mac', NULL, -1, 'active')`);
      db.exec(`INSERT INTO sessions VALUES
        ('no-project', NULL, 'active', 'local', NULL, 3000, 1000, NULL, '/Users/a/WorkBuddy/2026-12-27-11-26-19', 1)
      `);
      db.close();
      expect((await workbuddySessionStates(dbPath)).rooms.get('no-project'))
        .toBe('/Users/a/WorkBuddy/2026-12-27-11-26-19');

      const db2 = new sqlite!.DatabaseSync(dbPath);
      db2.exec(`UPDATE sessions SET space_id = 'space-1', is_playground = 0 WHERE id = 'no-project'`);
      db2.close();
      expect((await workbuddySessionStates(dbPath)).rooms.get('no-project')).toBe('/spaces/my-mac');
    } finally {
      tmp.cleanup();
    }
  });
});

describe('workbuddyIgnoredSessions', () => {
  it('读取显式隐藏的会话 id，缺失或损坏时返回空集合', () => {
    const tmp = tempDir();
    try {
      expect(workbuddyIgnoredSessions(tmp.dir).size).toBe(0);
      writeFileSync(join(tmp.dir, 'ignored-sessions.json'), JSON.stringify({ ids: ['abc', '  ', 42] }));
      expect([...workbuddyIgnoredSessions(tmp.dir)]).toEqual(['abc']);
      writeFileSync(join(tmp.dir, 'ignored-sessions.json'), JSON.stringify(['x', 'y']));
      expect([...workbuddyIgnoredSessions(tmp.dir)]).toEqual(['x', 'y']);
      writeFileSync(join(tmp.dir, 'ignored-sessions.json'), 'oops');
      expect(workbuddyIgnoredSessions(tmp.dir).size).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });
});

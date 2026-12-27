import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { workBuddyRoomNames } from './workbuddy-room-names';

const sqlite = await import('node:sqlite').catch(() => undefined);

describe.skipIf(!sqlite)('workBuddyRoomNames', () => {
  it('房间显示名来自空间名与会话标题，真实 cwd 不被改写', async () => {
    const tmp = tempDir();
    try {
      const dbPath = join(tmp.dir, 'workbuddy.db');
      const db = new sqlite!.DatabaseSync(dbPath);
      db.exec('CREATE TABLE spaces (name TEXT, primary_folder_path TEXT, create_folder_path TEXT, deleted_at INTEGER)');
      db.exec(`INSERT INTO spaces VALUES
        ('我的MAC', NULL, '/Users/ana/WorkBuddy/spaces/2026_12_10_04-03-10', -1),
        ('A股短线选股系统', '/Users/ana/WorkBuddy/spaces/2026_12_14_13-54-04', '/Users/ana/WorkBuddy/spaces/2026_12_14_13-54-04', -1),
        ('upay', '/Users/ana/Coding/upay/upay', '/Users/ana/WorkBuddy/spaces/2026_11_18_09-04-14', -1),
        ('apagado', NULL, '/Users/ana/WorkBuddy/spaces/2026_01_01_00-00-00', 1795876979036)`);
      db.exec('CREATE TABLE sessions (cwd TEXT, title TEXT, custom_title TEXT, is_playground INTEGER, deleted_at INTEGER)');
      db.exec(`INSERT INTO sessions VALUES
        ('/Users/ana/WorkBuddy/2026-12-25-19-05-53', '查询 token 使用量', NULL, 1, NULL),
        ('/Users/ana/WorkBuddy/2026-12-24-10-00-00', NULL, '自定义标题', 1, NULL),
        ('/Users/ana/WorkBuddy/2026-12-23-10-00-00', '已删除', NULL, 1, 1795876979036),
        ('/Users/ana/Coding/real-project', '不该覆盖项目目录名', NULL, 0, NULL)`);
      db.close();

      const names = await workBuddyRoomNames(dbPath);
      expect(names.get('/Users/ana/WorkBuddy/spaces/2026_12_10_04-03-10')).toBe('我的MAC');
      expect(names.get('/Users/ana/WorkBuddy/spaces/2026_12_14_13-54-04')).toBe('A股短线选股系统');
      expect(names.get('/Users/ana/WorkBuddy/spaces/2026_11_18_09-04-14')).toBe('upay');
      expect(names.get('/Users/ana/Coding/upay/upay')).toBe('upay');
      expect(names.get('/Users/ana/WorkBuddy/2026-12-25-19-05-53')).toBe('查询 token 使用量');
      expect(names.get('/Users/ana/WorkBuddy/2026-12-24-10-00-00')).toBe('自定义标题');
      expect(names.has('/Users/ana/WorkBuddy/spaces/2026_01_01_00-00-00')).toBe(false);
      expect(names.has('/Users/ana/WorkBuddy/2026-12-23-10-00-00')).toBe(false);
      expect(names.has('/Users/ana/Coding/real-project')).toBe(false);
      expect((await workBuddyRoomNames(join(tmp.dir, 'nao-existe.db'))).size).toBe(0);
    } finally {
      tmp.cleanup();
    }
  });
});

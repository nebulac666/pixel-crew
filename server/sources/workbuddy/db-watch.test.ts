import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../../test/fixtures';
import { isWorkBuddyDbFile, watchWorkBuddyDb } from './db-watch';

describe('watchWorkBuddyDb', () => {
  it('只关注 workbuddy.db 及其 WAL/SHM 文件', () => {
    const db = '/Users/ana/.workbuddy/workbuddy.db';
    expect(isWorkBuddyDbFile(db, 'workbuddy.db')).toBe(true);
    expect(isWorkBuddyDbFile(db, 'workbuddy.db-wal')).toBe(true);
    expect(isWorkBuddyDbFile(db, 'workbuddy.db-shm')).toBe(true);
    expect(isWorkBuddyDbFile(db, 'other.db')).toBe(false);
    expect(isWorkBuddyDbFile(db, 'workbuddy.db.bak')).toBe(false);
  });

  it('数据库文件变化后立即触发同步回调（防抖）', async () => {
    const tmp = tempDir();
    try {
      const db = join(tmp.dir, 'workbuddy.db');
      writeFileSync(db, 'init');
      let hits = 0;
      const stop = watchWorkBuddyDb(db, () => { hits++; }, 30);
      try {
        writeFileSync(db, 'changed');
        // 高并发下 fs.watch 事件可能延迟，轮询等待而非固定 sleep，避免测试偶发失败
        const deadline = Date.now() + 2000;
        while (hits < 1 && Date.now() < deadline) {
          await new Promise((r) => setTimeout(r, 20));
        }
        expect(hits).toBeGreaterThanOrEqual(1);
        const before = hits;
        writeFileSync(join(tmp.dir, 'unrelated.txt'), 'x');
        await new Promise((r) => setTimeout(r, 120));
        expect(hits).toBe(before);
      } finally {
        stop();
      }
    } finally {
      tmp.cleanup();
    }
  });
});

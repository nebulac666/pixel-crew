// Codex 项目归属：projects / project_roots / local_thread_catalog 与会话房间映射。
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../../test/fixtures';
import { codexRoomNames, readCodexMetadata, readCodexProjects } from './files';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (p: string) => { exec(sql: string): void; prepare(sql: string): { run(...args: unknown[]): void }; close(): void };
};

describe('Codex 项目房间规则', () => {
  it('按 projects.project_roots 得到项目名与固定顺序，并把线程归到真实项目根', () => {
    const tmp = tempDir('codex-projects-');
    try {
      const home = tmp.dir;
      const db = new DatabaseSync(join(home, 'state_5.sqlite'));
      try {
        db.exec(`
          CREATE TABLE projects (id TEXT, name TEXT, metadata TEXT, position INTEGER, created_at_ms INTEGER, updated_at_ms INTEGER);
          CREATE TABLE project_roots (project_id TEXT, position INTEGER, path TEXT);
          CREATE TABLE threads (id TEXT, name TEXT, title TEXT, cwd TEXT, archived INTEGER, archived_at INTEGER, thread_source TEXT);
        `);
        const p = db.prepare('INSERT INTO projects VALUES (?, ?, ?, ?, ?, ?)');
        p.run('p1', '赚赚赚', '{}', 0, 1, 1);
        p.run('p2', '自娱自乐', '{}', 1, 1, 1);
        p.run('p3', '日常生活', '{}', 2, 1, 1);
        const r = db.prepare('INSERT INTO project_roots VALUES (?, ?, ?)');
        r.run('p1', 0, '/Users/u/Documents/我的日常生活/quant/stock-debate-system');
        r.run('p2', 0, '/Users/u/Documents/ChatGPT/自娱自乐');
        r.run('p3', 0, '/Users/u/Projects/stock-quant-handoff');
        const t = db.prepare('INSERT INTO threads VALUES (?, ?, ?, ?, ?, ?, ?)');
        t.run('t-main', '股票量化', null, '/Users/u/Documents/我的日常生活', 0, null, 'user');
        t.run('t-handoff', '交接', null, '/Users/u/Projects/stock-quant-handoff', 0, null, 'user');
      } finally {
        db.close();
      }
      // catalog.cwd 指向赚赚赚项目根，补充 threads.cwd 的父目录信息
      mkdirSync(join(home, 'sqlite'), { recursive: true });
      const cat = new DatabaseSync(join(home, 'sqlite', 'codex.db'));
      try {
        cat.exec('CREATE TABLE local_thread_catalog (thread_id TEXT, display_title TEXT, cwd TEXT, source_kind TEXT, source_recency_at REAL)');
        cat.prepare('INSERT INTO local_thread_catalog VALUES (?, ?, ?, ?, ?)').run(
          't-main', '股票量化', '/Users/u/Documents/我的日常生活/quant/stock-debate-system', 'vscode', 1,
        );
      } finally {
        cat.close();
      }

      expect(readCodexProjects(home).map((p) => [p.name, p.position])).toEqual([
        ['赚赚赚', 0],
        ['自娱自乐', 1],
        ['日常生活', 2],
      ]);
      expect([...codexRoomNames(home).entries()]).toEqual([
        ['/Users/u/Documents/我的日常生活/quant/stock-debate-system', { name: '赚赚赚', position: 0 }],
        ['/Users/u/Documents/ChatGPT/自娱自乐', { name: '自娱自乐', position: 1 }],
        ['/Users/u/Projects/stock-quant-handoff', { name: '日常生活', position: 2 }],
      ]);
      const meta = readCodexMetadata(home);
      expect(meta.get('t-main')?.cwd).toBe('/Users/u/Documents/我的日常生活/quant/stock-debate-system');
      expect(meta.get('t-handoff')?.cwd).toBe('/Users/u/Projects/stock-quant-handoff');
    } finally {
      tmp.cleanup();
    }
  });
});

// 四家桌面来源与 Codex / Claude / WorkBuddy 的进场与同步口径对齐：
// 30 天历史会话进场、改名/移动即时同步、已确认删除立即离场、状态带真实时间。
import { mkdirSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { CursorSource } from './cursor-source';

const SID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

interface FakeOffice {
  addMain: (a: Record<string, unknown>) => void;
  updateDisplayName: (id: string, name?: string) => void;
  moveMain: (id: string, cwd: string) => void;
  setStatus: (id: string, status: string, waitingFor?: string, at?: number) => void;
  closeMain: (id: string, graceMs?: number) => void;
  addActivity: (id: string, a: unknown, current?: boolean) => void;
  fillWorkingActivity: (id: string) => void;
  beginBoot: () => void;
  endBoot: () => void;
  calls: Array<{ op: string; id?: string; name?: string; cwd?: string; graceMs?: number; at?: number }>;
}

function fakeOffice(): FakeOffice {
  const calls: FakeOffice['calls'] = [];
  return {
    calls,
    addMain: (a) => calls.push({ op: 'addMain', id: String(a.id), cwd: String(a.cwd), name: a.displayName as string | undefined, at: a.at as number | undefined }),
    updateDisplayName: (id, name) => calls.push({ op: 'updateDisplayName', id, name }),
    moveMain: (id, cwd) => calls.push({ op: 'moveMain', id, cwd }),
    setStatus: (id, status, _waitingFor, at) => calls.push({ op: 'setStatus', id, name: status, at }),
    closeMain: (id, graceMs) => calls.push({ op: 'closeMain', id, graceMs }),
    addActivity: () => {},
    fillWorkingActivity: (id) => calls.push({ op: 'fillWorkingActivity', id }),
    beginBoot: () => {},
    endBoot: () => {},
  };
}

function fakeAccounts() {
  return { setProviderAccounts: (_p: string, inputs: Array<{ detected: { id: string } }>) => inputs.map((i) => ({ ...i, provider: 'cursor' })) };
}

function writeCursorSession(root: string, home: string, folder: string, title: string, mtime: number): string {
  const slug = folder.slice(home.length + 1);
  const dir = join(root, 'projects', slug, 'agent-transcripts', SID);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${SID}.jsonl`);
  writeFileSync(file, `${JSON.stringify({ role: 'user', message: { content: [{ type: 'text', text: `<user_query>${title}</user_query>` }] } })}\n`);
  utimesSync(file, mtime / 1000, mtime / 1000);
  return file;
}

describe('桌面来源与三端统一同步口径', () => {
  it('Cursor：30 天前会话进场；改名/移动即时同步；删除立即离场', async () => {
    const tmp = tempDir('desktop-sync-');
    try {
      const home = tmp.dir;
      const root = join(home, '.cursor');
      const proj = join(home, 'proj');
      mkdirSync(proj);
      const old = Date.now() - 20 * 24 * 3600_000;
      writeCursorSession(root, home, proj, '旧标题', old);
      const office = fakeOffice();
      const source = new CursorSource(root, fakeAccounts() as never, office as never, home);
      try {
        await source.start();
        const id = `.cursor:${SID}`;
        expect(office.calls.some((c) => c.op === 'addMain' && c.id === id && c.name === '旧标题' && Math.abs((c.at ?? 0) - old) < 1000)).toBe(true);

        // 标题改名 → 同一小人改名，不新建第二个；最近活动为 working 时补「正在处理任务」气泡。
        writeCursorSession(root, home, proj, '新标题', Date.now() - 1000);
        await source.pollNow();
        expect(office.calls.some((c) => c.op === 'updateDisplayName' && c.id === id && c.name === '新标题')).toBe(true);
        expect(office.calls.some((c) => c.op === 'fillWorkingActivity' && c.id === id)).toBe(true);

        // 项目目录迁移 → moveMain 即时同步。
        const proj2 = join(home, 'proj2');
        renameSync(proj, proj2);
        renameSync(join(root, 'projects', 'proj'), join(root, 'projects', 'proj2'));
        await source.pollNow();
        expect(office.calls.some((c) => c.op === 'moveMain' && c.id === id && c.cwd === proj2)).toBe(true);

        // 会话文件删除 = 确认删除：graceMs=0，不留幽灵。
        rmSync(join(root, 'projects', 'proj2', 'agent-transcripts', SID, `${SID}.jsonl`));
        await source.pollNow();
        expect(office.calls.some((c) => c.op === 'closeMain' && c.id === id && c.graceMs === 0)).toBe(true);
      } finally {
        source.stop();
      }
    } finally {
      tmp.cleanup();
    }
  });
});

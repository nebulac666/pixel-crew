// Modified 2026 by nebulac666 for Pixel Crew: unified multi-agent admission, usage and real-time sync.
// Based on OfficeCrew by musenli (https://github.com/musenli-agent/officecrew), Apache-2.0.
// TRAE CN / 豆包工作 / DeepSeek 三家 HistoryProvider 与七端统一历史契约：
// 列表字段、时间窗口、打开中关联、resolve 路径安全与真实对话解析。
import { mkdir, symlink, utimes, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../test/fixtures';
import { DeepSeekHistory } from './deepseek-history';
import { DoubaoHistory } from './doubao-history';
import { TraeHistory } from './trae-history';
import { HistorySet } from './source';

const NOW = Date.now();
const DAY = 24 * 3600_000;
const DOUBAO_ID = '38457280025816578';
const DEEPSEEK_ID = 'session-aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const TRAE_ID = 'a'.repeat(24);
const TRAE_TOPIC_ID = 'b'.repeat(24);
const TRAE_EVENT_ID = 'c'.repeat(24);

async function write(path: string, content: string | object): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, typeof content === 'string' ? content : `${JSON.stringify(content)}\n`);
  await utimes(path, new Date(NOW - 3_600_000), new Date(NOW - 3_600_000));
}

async function writeWal(root: string, id: string, title: string): Promise<void> {
  const dir = join(root, 'Default', 'IndexedDB', 'chrome_doubaowork-chat_0.indexeddb.leveldb');
  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, '000004.log'),
    Buffer.concat([
      Buffer.from('conversation_id"\x11', 'latin1'),
      Buffer.from(id, 'latin1'),
      Buffer.from('"\x04name\x00c', 'latin1'),
      Buffer.from([title.length * 2]),
      Buffer.from(title, 'utf16le'),
    ]),
  );
}

function opts(accounts: Array<{ id: string; dir: string }>, open: Record<string, string> = {}) {
  return {
    accounts: () => accounts,
    openAgentOf: (account: string, sessionId: string) => open[`${account}:${sessionId}`],
  };
}

describe('DoubaoHistory', () => {
  it('列出明文 trajectory 会话、标题与打开中的主 agent；resolve 给出可解析的真实文件', async () => {
    const tmp = tempDir();
    try {
      const line = JSON.stringify({ role: 'user', content: '你好，豆包' });
      await write(join(tmp.dir, 'Default', '.doubaowork', 'agent_mode', 'workspace', '.sessions', DOUBAO_ID, 'agents', 'm_1', 'system', 'trajectory.jsonl'), line + '\n');
      await writeWal(tmp.dir, DOUBAO_ID, '豆包问答');
      const accounts = [{ id: 'doubao', dir: tmp.dir }];
      const provider = new DoubaoHistory(opts(accounts, { [`doubao:${DOUBAO_ID}`]: 'doubao:main' }));
      expect(provider.provider).toBe('doubao');
      expect(provider.hasAccount('doubao')).toBe(true);
      expect(provider.hasAccount('other')).toBe(false);

      const rows = await provider.list({ since: NOW - DAY, until: NOW + DAY, days: 7 });
      expect(rows).toMatchObject([{ account: 'doubao', provider: 'doubao', sessionId: DOUBAO_ID, title: '豆包问答', open: true, agentId: 'doubao:main' }]);
      expect(rows[0].size).toBeGreaterThan(0);
      expect((await provider.list({ since: NOW + DAY, until: NOW + 2 * DAY, days: 7 })).length).toBe(0);

      const found = provider.resolve('doubao', DOUBAO_ID);
      expect('path' in found).toBe(true);
      if ('path' in found) {
        expect(found.createParser().push(line)).toMatchObject([{ kind: 'user', text: '你好，豆包' }]);
      }
      expect(provider.resolve('doubao', '../etc/passwd')).toMatchObject({ status: 400 });
      expect(provider.resolve('other', DOUBAO_ID)).toMatchObject({ status: 404 });
      expect(provider.resolve('doubao', '1'.repeat(17))).toMatchObject({ status: 404 });

      // 符号链接指向账号目录之外：拒绝。
      const outside = tempDir();
      try {
        const agentDir = join(tmp.dir, 'Default', '.doubaowork', 'agent_mode', 'workspace', '.sessions', DOUBAO_ID, 'agents');
        await write(join(outside.dir, 'outside.jsonl'), line + '\n');
        await mkdir(join(agentDir, 'm_evil', 'system'), { recursive: true });
        await symlink(join(outside.dir, 'outside.jsonl'), join(agentDir, 'm_evil', 'system', 'trajectory.jsonl'));
        const escaped = provider.resolve('doubao', DOUBAO_ID);
        if ('path' in escaped) expect(escaped.path).not.toContain('outside.jsonl');
      } finally {
        outside.cleanup();
      }
    } finally {
      tmp.cleanup();
    }
  });
});

describe('DeepSeekHistory', () => {
  it('列出会话与真实 cwd；zstd 正文不进交付物索引但终端从 projcache 取真实对话', async () => {
    const tmp = tempDir();
    try {
      const slug = `--${tmp.dir.replace(/^\//, '').replace(/\//g, '-')}--`;
      await write(join(tmp.dir, 'sessions', slug, DEEPSEEK_ID, 'session.v4.jsonl.zstd'), 'zstd-payload');
      await write(join(tmp.dir, 'storages', 'workspace.json'), {
        global: { archivedSessionIds: [] },
        tables: { workspaces: { w1: { path: tmp.dir, title: 'proj', sessionIds: [DEEPSEEK_ID] } } },
      });
      await write(join(tmp.dir, 'storages', 'session_projcache', 'sessions', `${DEEPSEEK_ID}.json`), {
        record: {
          identity: { cwd: tmp.dir },
          rows: {
            title: { val: 'DeepSeek 标题' },
            turnOutline: { val: { turns: [{ turn: 1, prompt: '帮我看看', response: '已经完成' }] } },
          },
        },
      });
      const provider = new DeepSeekHistory(opts([{ id: '.dsh', dir: tmp.dir }]));
      expect(provider.provider).toBe('deepseek');
      const rows = await provider.list({ since: NOW - DAY, until: NOW + DAY, days: 7 });
      expect(rows).toMatchObject([{ account: '.dsh', provider: 'deepseek', sessionId: DEEPSEEK_ID, project: tmp.dir, title: 'DeepSeek 标题' }]);

      const found = provider.resolve('.dsh', DEEPSEEK_ID);
      expect('path' in found).toBe(false);
      expect('entries' in found).toBe(true);
      if ('entries' in found) {
        expect(found.entries!().map((e) => e.kind)).toEqual(['user', 'assistant']);
      }
      expect(provider.resolve('.dsh', 'bad-id')).toMatchObject({ status: 400 });
      expect(provider.resolve('.unknown', DEEPSEEK_ID)).toMatchObject({ status: 404 });

      // 未压缩的 JSONL 同时作为交付物索引的转录文件。
      const plain = join(tmp.dir, 'sessions', slug, DEEPSEEK_ID, 'session.v4.jsonl');
      await write(plain, JSON.stringify({ role: 'user', content: '明文回合' }) + '\n');
      const plainFound = provider.resolve('.dsh', DEEPSEEK_ID);
      expect('path' in plainFound && plainFound.path?.endsWith('session.v4.jsonl')).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });
});

describe('TraeHistory', () => {
  it('合并 memory JSONL、topics.md 与事件文件，按真实 cwd 与最新活动列会话', async () => {
    const tmp = tempDir();
    const ws = tempDir();
    const workspaceDir = join(ws.dir, 'ws1');
    await mkdir(workspaceDir, { recursive: true });
    const wsSlug = workspaceDir.replace(/[^a-zA-Z0-9]/g, '-');
    try {
      const memoryFile = join(tmp.dir, 'memory', 'projects', `${wsSlug}--p2-abcdef`, '20261227', `session_memory_${TRAE_ID}.jsonl`);
      await write(memoryFile, JSON.stringify({ intent: 'TRAE 需求一', outcome: '完成' }) + '\n');
      const topicsFile = join(tmp.dir, 'memory', 'projects', `${wsSlug}--p2-abcdef`, '20261227', 'topics.md');
      // 用相对 NOW 的时间，避免写死日期随天数推移掉出查询窗口。
      const topicTime = new Date(NOW - 3_600_000).toISOString();
      await write(topicsFile, `[session_id: ${TRAE_TOPIC_ID} | topic_summary_time: ${topicTime}]\nTRAE 摘要标题\n\n`);
      await write(join(ws.dir, 'ws1', 'workspace.json'), { folder: pathToFileURL(workspaceDir).href });
      const eventsDir = join(tmp.dir, 'events');
      await write(join(eventsDir, `${'f'.repeat(64)}.json`), { session: TRAE_EVENT_ID, cwd: workspaceDir, status: 'idle' });

      const provider = new TraeHistory({
        ...opts([{ id: '.trae-cn', dir: tmp.dir }]),
        workspaceStorage: ws.dir,
        traeEvents: eventsDir,
      });
      expect(provider.provider).toBe('trae');
      const rows = await provider.list({ since: NOW - DAY, until: NOW + DAY, days: 7 });
      expect(rows.map((r) => r.sessionId).sort()).toEqual([TRAE_ID, TRAE_TOPIC_ID, TRAE_EVENT_ID].sort());
      expect(rows.find((r) => r.sessionId === TRAE_ID)).toMatchObject({ title: 'TRAE 需求一', project: workspaceDir });
      expect(rows.find((r) => r.sessionId === TRAE_TOPIC_ID)).toMatchObject({ title: 'TRAE 摘要标题', project: workspaceDir });
      expect(rows.find((r) => r.sessionId === TRAE_EVENT_ID)).toMatchObject({ project: workspaceDir });

      const found = provider.resolve('.trae-cn', TRAE_ID);
      expect('path' in found && found.path?.endsWith(`session_memory_${TRAE_ID}.jsonl`)).toBe(true);
      if ('entries' in found) {
        expect(found.entries!().map((e) => e.kind)).toEqual(['user', 'assistant']);
      }
      const topic = provider.resolve('.trae-cn', TRAE_TOPIC_ID);
      expect('entries' in topic && topic.entries!().length).toBeGreaterThan(0);
      expect(provider.resolve('.trae-cn', 'not-hex')).toMatchObject({ status: 400 });
      expect(provider.resolve('.unknown', TRAE_ID)).toMatchObject({ status: 404 });
    } finally {
      tmp.cleanup();
      ws.cleanup();
    }
  });
});

describe('七端统一 HistorySet', () => {
  it('三家与其他来源混排按 lastAt 排序，resolve 按账号路由到对应 provider', async () => {
    const tmp = tempDir();
    try {
      const line = JSON.stringify({ role: 'user', content: '豆包' });
      await write(join(tmp.dir, 'Default', '.doubaowork', 'agent_mode', 'workspace', '.sessions', DOUBAO_ID, 'agents', 'm_1', 'system', 'trajectory.jsonl'), line + '\n');
      await writeWal(tmp.dir, DOUBAO_ID, '豆包');
      await write(join(tmp.dir, 'memory', 'projects', 'p', '20261227', `session_memory_${TRAE_ID}.jsonl`), JSON.stringify({ intent: 'TRAE' }) + '\n');
      const slug = `--${tmp.dir.replace(/^\//, '').replace(/\//g, '-')}--`;
      await write(join(tmp.dir, 'sessions', slug, DEEPSEEK_ID, 'session.v4.jsonl.zstd'), 'x');
      await write(join(tmp.dir, 'storages', 'workspace.json'), { tables: { workspaces: { w1: { path: tmp.dir, sessionIds: [DEEPSEEK_ID] } } } });

      const set = new HistorySet([
        new DoubaoHistory(opts([{ id: 'doubao', dir: tmp.dir }])),
        new TraeHistory(opts([{ id: '.trae-cn', dir: tmp.dir }])),
        new DeepSeekHistory(opts([{ id: '.dsh', dir: tmp.dir }])),
      ]);
      const rows = await set.list({ since: NOW - DAY, until: NOW + DAY, days: 7 });
      expect(rows.map((r) => r.provider).sort()).toEqual(['deepseek', 'doubao', 'trae']);
      expect(set.resolve('doubao', DOUBAO_ID)).toMatchObject({ path: expect.stringContaining('trajectory.jsonl') });
      expect(set.resolve('.trae-cn', TRAE_ID)).toMatchObject({ path: expect.stringContaining(`session_memory_${TRAE_ID}.jsonl`) });
      expect(set.resolve('.dsh', DEEPSEEK_ID)).toMatchObject({ entries: expect.any(Function) });
    } finally {
      tmp.cleanup();
    }
  });
});

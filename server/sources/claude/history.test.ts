// Claude 历史会话来源：与 Codex 同口径（30 天进场、改名/移动/删除实时同步）。
import { mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AccountsService } from '../../accounts/service';
import { setQuiet } from '../../log';
import { NameStore } from '../../model/names';
import { Office } from '../../model/office';
import { L, tempDir, writeLines } from '../../test/fixtures';
import { encodeCwd } from '../watcher';
import {
  claudeDisplayName,
  claudeRoomRanks,
  claudeSessionFiles,
  invalidateClaudeMetaCache,
  liveClaudeSessionIds,
  readClaudeSessionMeta,
} from './files';
import { ClaudeHistorySource } from './history';

setQuiet(true);

const CWD = '/projetos/loja';
const CWD2 = '/projetos/novo';

const prompt = (cwd: string, text: string, at: number) =>
  JSON.stringify({ ...JSON.parse(L.prompt(text, { at })), cwd });

function setup() {
  const tmp = tempDir('claude-history-');
  const home = tmp.dir;
  const dir = join(home, '.claude');
  mkdirSync(join(dir, 'sessions'), { recursive: true });
  mkdirSync(join(dir, 'projects'), { recursive: true });
  let clock = Date.now();
  const now = () => clock;
  const accounts = new AccountsService({ dirs: [dir], home, env: {}, now, onChange: () => {} });
  const office = new Office({
    names: new NameStore(null),
    version: 'test',
    startedAt: clock,
    accounts: (s) => accounts.list(s),
    sources: () => [],
    accountName: (id) => accounts.find(id)?.detected.name,
    now,
  });
  const source = new ClaudeHistorySource({ accounts, office, dirs: [dir], now, watch: false });
  const projDir = (cwd: string) => join(dir, 'projects', encodeCwd(cwd));
  const transcript = (cwd: string, sid: string) => join(projDir(cwd), `${sid}.jsonl`);
  return {
    tmp, dir, office, accounts, source, now, projDir, transcript,
    advance(ms: number) { clock += ms; },
    cleanup() { source.stop(); tmp.cleanup(); invalidateClaudeMetaCache(); },
  };
}

describe('Claude 会话文件解析', () => {
  it('只取 30 天内项目顶层的会话文件，排除子智能体与过期文件', () => {
    const c = setup();
    try {
      const fresh = c.transcript(CWD, 's-fresh');
      const old = c.transcript(CWD, 's-old');
      writeLines(fresh, [prompt(CWD, 'hello', Date.now())]);
      writeLines(old, [prompt(CWD, 'old', Date.now())]);
      writeLines(join(c.projDir(CWD), 's-fresh', 'subagents', 'agent-1.jsonl'), [prompt(CWD, 'sub', Date.now())]);
      utimesSync(old, new Date(c.now() - 40 * 86_400_000), new Date(c.now() - 40 * 86_400_000));
      const files = claudeSessionFiles(c.dir);
      expect(files.map((f) => f.sessionId)).toEqual(['s-fresh']);
    } finally {
      c.cleanup();
    }
  });

  it('提取 cwd、自定义名/自动标题、模型与统计', () => {
    const c = setup();
    try {
      const p = c.transcript(CWD, 's-meta');
      writeLines(p, [
        prompt(CWD, '第一条指令', c.now() - 120_000),
        JSON.stringify({ type: 'ai-title', aiTitle: '自动标题', timestamp: new Date(c.now() - 100_000).toISOString() }),
        JSON.stringify({ ...JSON.parse(L.assistant([{ type: 'text', text: '回复' }], { at: c.now() - 60_000 })), cwd: CWD }),
      ]);
      const meta = readClaudeSessionMeta(p);
      expect(meta.cwd).toBe(CWD);
      expect(meta.title).toBe('自动标题');
      expect(claudeDisplayName(meta)).toBe('自动标题');
      expect(claudeDisplayName(meta, '改名后的名字')).toBe('改名后的名字');
      expect(meta.startedAt).toBe(c.now() - 120_000);
      expect(meta.lastAt).toBe(c.now() - 60_000);
      expect(claudeRoomRanks(c.dir).get(CWD)).toBe(10_000);
    } finally {
      c.cleanup();
    }
  });

  it('读取注册表里打开中的会话 id', () => {
    const c = setup();
    try {
      writeFileSync(join(c.dir, 'sessions', '123.json'), JSON.stringify({ pid: 123, sessionId: 's-live', cwd: CWD }));
      expect(liveClaudeSessionIds(c.dir)).toEqual(new Set(['s-live']));
    } finally {
      c.cleanup();
    }
  });
});

describe('ClaudeHistorySource', () => {
  it('30 天内历史会话进场，打开中的会话让位给实时来源', () => {
    const c = setup();
    try {
      writeLines(c.transcript(CWD, 's-hist'), [prompt(CWD, '历史会话', c.now() - 60_000)]);
      writeLines(c.transcript(CWD, 's-live'), [prompt(CWD, '实时会话', c.now() - 30_000)]);
      writeFileSync(join(c.dir, 'sessions', '100.json'), JSON.stringify({ pid: 100, sessionId: 's-live', cwd: CWD }));
      c.source.boot();
      const agents = c.office.list().filter((a) => a.kind === 'main');
      expect(agents.map((a) => a.sessionId)).toEqual(['s-hist']);
      expect(agents[0].status).toBe('idle');
      expect(c.source.transcriptPathOf(agents[0].id)).toBe(c.transcript(CWD, 's-hist'));
      expect(c.source.roomRanks().get(CWD)).toBe(10_000);
    } finally {
      c.cleanup();
    }
  });

  it('改名、项目移动、删除实时同步到小人', () => {
    const c = setup();
    try {
      const p1 = c.transcript(CWD, 's-1');
      writeLines(p1, [prompt(CWD, '原始', c.now() - 60_000)]);
      c.source.boot();
      const a = c.office.list().find((x) => x.sessionId === 's-1')!;
      expect(a.roomId).toBe(CWD);

      // 写入 /rename 的 custom-title.json
      mkdirSync(join(c.projDir(CWD), 's-1'), { recursive: true });
      writeFileSync(join(c.projDir(CWD), 's-1', 'custom-title.json'), JSON.stringify({ customTitle: '改名啦' }));
      c.advance(2_000);
      c.source.pollNow();
      expect(c.office.get(a.id)?.name).toBe('改名啦');

      // cwd 变化：移动到另一个项目目录
      const p2 = c.transcript(CWD2, 's-1');
      rmSync(p1);
      writeLines(p2, [prompt(CWD2, '原始', c.now() - 60_000)]);
      mkdirSync(join(c.projDir(CWD2), 's-1'), { recursive: true });
      writeFileSync(join(c.projDir(CWD2), 's-1', 'custom-title.json'), JSON.stringify({ customTitle: '改名啦' }));
      c.advance(2_000);
      c.source.pollNow();
      expect(c.office.get(a.id)?.roomId).toBe(CWD2);
      expect(c.office.get(a.id)?.status).not.toBe('offline');

      // 删除文件：立即离场（无宽限期）
      rmSync(p2);
      c.advance(2_000);
      c.source.pollNow();
      expect(c.office.get(a.id)).toBeUndefined();
    } finally {
      c.cleanup();
    }
  });
});

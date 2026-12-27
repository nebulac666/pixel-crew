#!/usr/bin/env node
// 用真实 Pixel Crew 界面（?mock=1 的虚构演示数据）拍摄 README 的全部办公室与社交截图。
// 截图不触碰用户的浏览器，也不读取真实会话内容：由无头 Chromium 独立完成。
//
// 用法：npm run shots [-- --url http://127.0.0.1:8181] [--out docs/screenshots] [--only overview,shell-wait]
// 不传 --url 时自行启动 Vite（与 scripts/world-shots.mjs 一致）。
// World 章节的 11 张图由 npm run shots:world 生成。
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const out = resolve(root, opt('out') ?? 'docs/screenshots');
const only = opt('only')?.split(',').map((s) => s.trim()).filter(Boolean);
const executablePath = opt('chromium') ?? process.env.OFFICECREW_CHROMIUM;
const want = (name) => !only || only.includes(name);
mkdirSync(out, { recursive: true });

let base = opt('url');
let vite;
if (!base) {
  const { createServer } = await import('vite');
  vite = await createServer({ configFile: join(root, 'vite.config.ts'), server: { port: 0, strictPort: false }, logLevel: 'error' });
  await vite.listen();
  base = vite.resolvedUrls.local[0].replace(/\/$/, '');
}

const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const problems = [];
const opened = [];
const shots = [];

async function open({ query = '', viewport = { width: 1440, height: 900 }, theme = null } = {}) {
  const ctx = await browser.newContext({ viewport, locale: 'zh-CN', deviceScaleFactor: 1 });
  await ctx.addInitScript(() => localStorage.setItem('officecrew:locale', 'zh-CN'));
  if (theme) await ctx.addInitScript((t) => localStorage.setItem('officecrew:prefs', JSON.stringify({ theme: t })), theme);
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('403 (Forbidden)')) problems.push(`[console] ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));
  await page.goto(`${base}/?mock=1${query}`, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForFunction(() => !!window.officecrew?.store?.snapshot && !!window.officecrew?.world?.debug, null, { timeout: 30_000 });
  opened.push(ctx);
  return { ctx, page };
}

/** 停止演示时钟，使摆拍的场景不会被后续 tick 覆盖。 */
async function freeze(page) {
  await page.evaluate(() => {
    clearInterval(window.officecrew.store.mockTimer);
    window.officecrew.store.mockTimer = null;
  });
}

const save = async (page, name, opts = {}) => {
  await page.screenshot({ path: join(out, `${name}.png`), animations: 'disabled', ...opts });
  console.log('salvo:', join(out, `${name}.png`));
  shots.push(`${name}.png`);
};

/** 等待某个社交轮次进入 run/final 阶段（participants 到齐并开演）。 */
async function waitGathering(page, kind, phase = 'run', timeout = 40_000) {
  await page.waitForFunction(
    ({ kind, phase }) => (window.officecrew.world.debug.gatherings() || []).some((g) => g.kind === kind && (phase === 'any' ? g.phase === 'run' || g.phase === 'final' : g.phase === phase)),
    { kind, phase },
    { timeout, polling: 100 },
  );
}

/** 把镜头对准某个角色当前的位置（社交发生在公共区，不在项目房里）。 */
async function focusOn(page, name, zoom = 2.5) {
  const tile = await page.evaluate((n) => {
    const c = window.officecrew.world.debug.state().chars.find((x) => x.name === n);
    return c ? c.tile : null;
  }, name);
  if (tile) await page.evaluate(([x, y, z]) => window.officecrew.world.debug.lookAt(x, y, z), [tile[0], tile[1], zoom]);
}

/** 用 Pillow 把连续帧合成 GIF（Playwright 自带的 ffmpeg 不含 palette 滤镜）。 */
function makeGif(frames, dest, size = 900, duration = 220) {
  const py = `
from PIL import Image
import sys, glob
frames = sorted(glob.glob(sys.argv[1] + '/*.png'))
imgs = []
for f in frames:
    im = Image.open(f).convert('RGB')
    im.thumbnail((int(sys.argv[3]), 10000), Image.Resampling.LANCZOS)
    imgs.append(im.quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG))
imgs[0].save(sys.argv[2], save_all=True, append_images=imgs[1:], duration=int(sys.argv[4]), loop=0, optimize=True)
`;
  execFileSync('python3', ['-c', py, frames, dest, String(size), String(duration)], { stdio: 'inherit' });
  console.log('salvo:', dest);
  shots.push(dest.split('/').pop());
}

try {
  // ---------------------------------------------------------------- 首屏总览与动画
  if (want('overview') || want('night') || want('agent-details') || want('office') || want('mobile') || want('seasonal-christmas') || want('seasonal-halloween')) {
    const { page } = await open({ query: '&seed=3&sessions=10&hora=12:00&speed=2' });
    await page.waitForTimeout(4500);

    if (want('overview')) await save(page, 'overview');

    if (want('agent-details')) {
      await page.locator('.ui-agent').first().click();
      await page.waitForTimeout(900);
      await save(page, 'agent-details');
      await page.locator('#ui-drawer .ui-drawer__bar .ui-icon-btn').click();
      await page.waitForTimeout(500);
    }

    if (want('night')) {
      await page.evaluate(() => window.officecrew.world.debug.setHour(21.5));
      await page.waitForTimeout(1200);
      await save(page, 'night');
      await page.evaluate(() => window.officecrew.world.debug.setHour(12));
      await page.waitForTimeout(500);
    }

    if (want('office')) {
      await page.evaluate(() => {
        window.officecrew.world.debug.lookAt(32, 14, 1.6);
        window.officecrew.world.debug.setHour(12);
      });
      const dir = mkdtempSync(join(tmpdir(), 'pixel-crew-gif-'));
      for (let i = 0; i < 18; i++) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: join(dir, `f-${String(i).padStart(2, '0')}.png`) });
      }
      makeGif(dir, join(out, 'office.gif'), 900, 240);
      rmSync(dir, { recursive: true, force: true });
    }
    await page.context().close();
  }

  if (want('mobile')) {
    const { page } = await open({ query: '&seed=3&sessions=10&hora=12:00', viewport: { width: 390, height: 844 } });
    await page.waitForTimeout(2500);
    await save(page, 'mobile');
    await page.context().close();
  }

  for (const [name, theme] of [['seasonal-christmas', 'christmas'], ['seasonal-halloween', 'halloween']]) {
    if (!want(name)) continue;
    const { page } = await open({ query: '&seed=3&sessions=10&hora=12:00', theme });
    await page.waitForTimeout(2500);
    await save(page, name);
    await page.context().close();
  }

  // ---------------------------------------------------------------- 协作、等待 shell、GitHub 效果
  if (want('collab')) {
    const { page } = await open({ query: '&sessions=2&hora=12:00' });
    await freeze(page);
    await page.evaluate(() => {
      const d = window.officecrew.world.debug;
      const main = d.spawnSession({ project: '商城', name: '晓雯', status: 'working', subs: 2 });
      const other = d.spawnSession({ project: '支付', name: '佳宁', status: 'working' });
      d.setStatus(other, 'waiting', '批准权限');
      d.fastForward();
      d.lookAtRoom('商城', 2.3);
      return main;
    });
    await page.waitForTimeout(1200);
    await save(page, 'collab');
    await page.context().close();
  }

  if (want('shell-wait')) {
    const { page } = await open({ query: '&sessions=2&hora=12:00' });
    await freeze(page);
    await page.evaluate(() => {
      const d = window.officecrew.world.debug;
      d.spawnSession({ project: '商城', name: '佳宁', shell: { label: '运行测试套件', ageMinutes: 1.4, command: 'npm test -- --runInBand' } });
      d.spawnSession({ project: '商城', name: '浩然', shell: { label: '运行测试套件', ageMinutes: 12, command: 'npm test -- --runInBand' } });
      d.fastForward();
      d.lookAtRoom('商城', 2.5);
    });
    await page.waitForTimeout(1200);
    await save(page, 'shell-wait');
    await page.context().close();
  }

  if (want('github-party') || want('github-alarm')) {
    const { page } = await open({ query: '&sessions=2&hora=12:00' });
    await freeze(page);
    await page.evaluate(() => {
      const d = window.officecrew.world.debug;
      d.spawnSession({ project: '商城', name: '晓雯', status: 'working', subs: 1 });
      d.fastForward();
    });
    await page.waitForTimeout(2800);
    if (want('github-party')) {
      await page.evaluate(() => {
        const d = window.officecrew.world.debug;
        d.roomEffect('商城', 'party', { text: 'PR #12 已合并！' });
        d.lookAtRoom('商城', 2.3);
      });
      await page.waitForTimeout(1600);
      await save(page, 'github-party');
    }
    if (want('github-alarm')) {
      await page.evaluate(() => {
        const d = window.officecrew.world.debug;
        d.roomEffect('商城', null);
        d.roomEffect('商城', 'alarm', { text: 'CI 失败 (feat/checkout)' });
        d.lookAtRoom('商城', 2.3);
      });
      await page.waitForTimeout(1200);
      await save(page, 'github-alarm');
    }
    await page.context().close();
  }

  // ---------------------------------------------------------------- 房间生命周期 4 阶段
  if (want('lifecycle-1') || want('lifecycle-2') || want('lifecycle-3') || want('lifecycle-4')) {
    const { page } = await open({ query: '&sessions=2&hora=12:00' });
    await freeze(page);
    await page.evaluate(() => {
      const d = window.officecrew.world.debug;
      d.spawnSession({ project: '官网', name: '雨桐', status: 'working' });
      d.lookAtRoom('官网', 2.4);
    });
    if (want('lifecycle-1')) {
      // 建造动画进行中（BUILD_MS = 2600 ms）：家具逐件出现、灯还没亮。
      await page.waitForTimeout(250);
      await save(page, 'lifecycle-1');
    }
    await page.evaluate(() => {
      const d = window.officecrew.world.debug;
      d.fastForward();
      d.spawnSession({ project: '官网', name: '俊杰', status: 'working' });
      d.spawnSession({ project: '官网', name: '子轩', status: 'working', subs: 1 });
      d.lookAtRoom('官网', 2.4);
    });
    await page.waitForTimeout(3000);
    if (want('lifecycle-2')) await save(page, 'lifecycle-2');
    if (want('lifecycle-3') || want('lifecycle-4')) {
      await page.evaluate(() => window.officecrew.world.debug.closeRoom('/debug/官网'));
      await page.waitForTimeout(5500);
      await page.evaluate(() => {
        const s = window.officecrew.world.debug.sim;
        const r = s.rooms.get('/debug/官网');
        s.injected.agents = s.injected.agents.filter((a) => a.roomId !== '/debug/官网');
        for (const [id, c] of [...s.chars]) {
          if (c.roomId === '/debug/官网') {
            s.spots.releaseAll(id);
            s.chars.delete(id);
          }
        }
        if (r) r.setLight(false, Date.now() - 5000);
      });
      await page.waitForTimeout(700);
      if (want('lifecycle-3')) await save(page, 'lifecycle-3');
      if (want('lifecycle-4')) {
        await page.evaluate(() => {
          const d = window.officecrew.world.debug;
          const r = d.sim.rooms.get('/debug/官网');
          if (r) r.setPhase('gone', Date.now());
          d.sim.updateRooms(Date.now());
          d.fastForward();
          d.lookAtRoom('官网', 2.4);
        });
        await page.waitForTimeout(700);
        await save(page, 'lifecycle-4');
      }
    }
    await page.context().close();
  }

  // ---------------------------------------------------------------- 社交生活
  const NAMES = ['晓雯', '浩然', '佳宁', '子轩', '雨桐', '俊杰', '思远', '若曦'];
  const stageSocial = async () => {
    const { page } = await open({ query: '&sessions=2&hora=12:00' });
    await freeze(page);
    const ids = await page.evaluate((names) => {
      const d = window.officecrew.world.debug;
      const out = names.map((n, i) => d.spawnSession({ project: i < 4 ? '商城' : '支付', name: n, status: 'idle' }));
      d.fastForward();
      return out;
    }, NAMES);
    await page.waitForTimeout(2900);
    return { page, ids };
  };

  if (want('social-lounge')) {
    const { page, ids } = await stageSocial();

    if (want('social-lounge')) {
      await page.evaluate((ids) => {
        const d = window.officecrew.world.debug;
        d.socialize('tv', [ids[0], ids[1], ids[2]]);
        d.socialize('pingpong', [ids[3], ids[4], ids[5]]);
        d.socialize('arcade', [ids[6], ids[7]]);
        d.lookAt(24, 19, 2.15);
      }, ids);
      await page.waitForTimeout(2600);
      const dir = mkdtempSync(join(tmpdir(), 'pixel-crew-lounge-'));
      for (let i = 0; i < 16; i++) {
        await page.waitForTimeout(220);
        await page.screenshot({ path: join(dir, `f-${String(i).padStart(2, '0')}.png`) });
      }
      makeGif(dir, join(out, 'social-lounge.gif'), 900, 240);
      rmSync(dir, { recursive: true, force: true });
    }

  }

  if (want('social-rps')) {
    const { page, ids } = await stageSocial();
    await page.evaluate((ids) => {
      const d = window.officecrew.world.debug;
      d.fastForward();
      d.coins(ids[0], 80);
      d.coins(ids[1], 80);
      d.socialize('rps', [ids[0], ids[1]]);
    }, ids);
    await waitGathering(page, 'rps', 'any');
    await page.waitForTimeout(900);
    await focusOn(page, '晓雯', 2.7);
    await page.waitForTimeout(400);
    await save(page, 'social-rps');
    await page.context().close();
  }

  if (want('social-kitchen')) {
    const { page, ids } = await stageSocial();
    await page.evaluate((ids) => window.officecrew.world.debug.socialize('kitchen', ids.slice(0, 4)), ids);
    await waitGathering(page, 'kitchen', 'any');
    await page.waitForTimeout(900);
    await focusOn(page, '晓雯', 2.7);
    await page.waitForTimeout(400);
    await save(page, 'social-kitchen');
    await page.context().close();
  }

  if (want('social-mirror')) {
    const { page, ids } = await stageSocial();
    await page.evaluate((ids) => window.officecrew.world.debug.socialize('mirror', ids.slice(0, 2)), ids);
    await waitGathering(page, 'mirror', 'any');
    await page.waitForTimeout(900);
    await focusOn(page, '晓雯', 2.9);
    await page.waitForTimeout(400);
    await save(page, 'social-mirror');
    await page.context().close();
  }

  if (want('social-drawer')) {
    const { page } = await open({ query: '&seed=3&sessions=10&hora=12:00' });
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.officecrew.world.debug.socialize('tv'));
    await page.locator('.ui-agent').first().click();
    await page.waitForTimeout(700);
    await page.evaluate(() => {
      const el = document.querySelector('#ui-drawer .ui-social');
      if (el) el.scrollIntoView({ block: 'start' });
    });
    await page.waitForTimeout(500);
    await page.locator('.ui-drawer').screenshot({ path: join(out, 'social-drawer.png'), animations: 'disabled' });
    console.log('salvo:', join(out, 'social-drawer.png'));
    shots.push('social-drawer.png');
    await page.context().close();
  }
} finally {
  await browser.close();
  await vite?.close();
  for (const ctx of opened) await ctx.close().catch(() => {});
}
if (problems.length) {
  console.error(problems.slice(0, 20).join('\n'));
  process.exitCode = 1;
}
console.log(`共拍摄 ${shots.length} 张截图`);

#!/usr/bin/env node
// 发布前品牌与旧链接门禁：把历次人工复查的规则固化成一条可重复运行的命令。
// 允许保留：Apache-2.0 致敬头注释、内部技术标识（OFFICECREW_*、~/.officecrew、
// officecrew-mensagens / -permissoes、officecrew-desktop UA、localStorage 键等）。
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const failures = [];
const allowed = [];

function read(path) {
  return readFileSync(join(ROOT, path), 'utf8');
}

function walk(dir) {
  const out = [];
  const base = join(ROOT, dir);
  if (!statSync(base, { throwIfNoEntry: false })?.isDirectory()) return out;
  for (const ent of readdirSync(base, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

// 1) 页面可见源码与构建产物：不得出现品牌展示名 OfficeCrew、旧域名页面、旧仓库链接、旧申诉邮箱
const SCAN_DIRS = ['client/src', 'shared/locales', 'client/public', 'server/http', 'dist/client'];
const SCAN_FILES = ['server/index.ts', 'client/index.html'];
const EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.html', '.css', '.json', '.webmanifest', '.svg']);
const BRAND_LINE_ALLOW = [
  'Based on OfficeCrew by musenli', // Apache-2.0 归属头注释
  'OfficeCrewDesktop',             // 桌面端 UA 标识与检测函数
];
const BANNED = [
  [/officecrew\.com\/world/i, '旧 World 条款/隐私域名'],
  [/privacidade@officecrew\.com/i, '旧申诉邮箱'],
  [/musenli-agent\/officecrew\/(issues|blob|releases|compare|tree|pull)/i, '旧仓库功能链接'],
];
const files = [...SCAN_DIRS.flatMap(walk), ...SCAN_FILES].filter(
  (p) => EXT.has(p.slice(p.lastIndexOf('.'))) && !p.endsWith('.test.ts') && !p.endsWith('.test.js'),
);

let brandHits = 0;
let techHits = 0;
for (const p of files) {
  const lines = read(p).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('OfficeCrew')) {
      if (BRAND_LINE_ALLOW.some((allow) => line.includes(allow))) {
        allowed.push(`${p}:${i + 1} 归属头注释或 UA 标识`);
        continue;
      }
      brandHits++;
      failures.push(`${p}:${i + 1} 页面/产物含品牌展示名 OfficeCrew: ${line.trim().slice(0, 120)}`);
    }
    for (const [re, label] of BANNED) {
      if (re.test(line)) failures.push(`${p}:${i + 1} ${label}: ${line.trim().slice(0, 120)}`);
    }
  }
  techHits += (read(p).match(/OFFICECREW_|officecrew-mensagens|officecrew-permissoes|~\/\.officecrew/g) || []).length;
}

// 2) World 文档不得指回旧页面/邮箱
for (const p of ['docs/world/termos.md', 'docs/world/privacidade.md']) {
  const text = read(p);
  for (const [re, label] of BANNED) {
    if (re.test(text)) failures.push(`${p} ${label}`);
  }
}

// 3) 新品牌与元数据必须到位
const json = (p) => JSON.parse(read(p));
const pkg = json('package.json');
const expect = (cond, msg) => { if (!cond) failures.push(msg); };
expect(pkg.name === 'pixel-crew', 'package.json name 应为 pixel-crew');
expect(pkg.author?.name === 'nebulac666', 'package.json author 应为 nebulac666');
expect(json('electron/runtime-package.json').repository?.url?.includes('nebulac666/pixel-crew'), 'electron runtime 仓库指向错误');
expect(json('.claude-plugin/marketplace.json').owner?.name === 'nebulac666', 'marketplace owner 错误');
for (const name of ['officecrew', 'officecrew-permissoes', 'officecrew-mensagens']) {
  const p = `mod/${name}/.claude-plugin/plugin.json`;
  const d = json(p);
  expect(d.author?.name === 'nebulac666' && d.repository?.includes('nebulac666/pixel-crew'), `${p} 归属错误`);
}
expect(read('client/index.html').includes('Pixel Crew'), 'client/index.html 标题缺少 Pixel Crew');
expect(read('client/public/manifest.webmanifest').includes('"Pixel Crew"'), 'manifest.webmanifest 缺少 Pixel Crew');
expect(read('client/src/ui/version.ts').includes('© {0} nebulac666'), '设置「关于」署名错误');
expect(read('client/src/ui/version.ts').includes("'Pixel Crew ', this.name"), '设置「关于」品牌名错误');

// 4) 变更日志底部链接定义必须指向新仓库（历史条目允许保留原项目名）
const changelog = read('CHANGELOG.md');
for (const tag of ['[未发布]:', '[1.0.0]:']) {
  const line = changelog.split('\n').find((l) => l.startsWith(tag));
  expect(!!line && line.includes('github.com/nebulac666/pixel-crew'), `CHANGELOG ${tag} 链接应指向新仓库`);
}

// 5) 顶栏像素字模（点阵，不含可读品牌字符串）必须与品牌招牌一致，不能回退成旧字模
const wordmark = read('client/src/ui/icons.ts').match(/export const WORDMARK_ROWS = \[([\s\S]*?)\] as const/)?.[1] || '';
expect(wordmark.includes("'cccc...c..............cc...ttt"), '顶栏像素字模应为 PixelCrew（与 signage.png 一致）');
expect(!wordmark.includes("'.ccc....cc...cc..c"), '顶栏像素字模残留 OfficeCrew 字样');
expect(read('scripts/assets/pixelart.py').includes('word, tail = "Pixel", "Crew"'), 'pixelart.py 招牌文字应为 Pixel Crew');

// 6) 项目文档标题与注释不得回退成旧项目名（归属/迁移/历史文档与技术标识除外）
for (const p of ['AGENTS.md', 'CLAUDE.md', 'Dockerfile', 'docker-compose.yml', 'server/README.md', 'mod/README.md', 'shared/world/README.md']) {
  const title = read(p).split('\n').slice(0, 5).find((l) => l.startsWith('# ')) || '';
  expect(!title.includes('OfficeCrew'), `${p} 标题仍为 OfficeCrew`);
}

// 7) 五语言 README：必须可互相切换、逐一列出七端名称，且不得用「等 N 款 / and four more」含糊省略
const README_LANGS = [
  'README.md', 'docs/readme/README.en.md', 'docs/readme/README.pt-BR.md',
  'docs/readme/README.es.md', 'docs/readme/README.fr.md',
];
const LANG_LABEL = {
  'README.md': '简体中文', 'docs/readme/README.en.md': 'English',
  'docs/readme/README.pt-BR.md': 'Português', 'docs/readme/README.es.md': 'Español',
  'docs/readme/README.fr.md': 'Français',
};
const relHref = (from, to) => {
  const f = from.split('/').slice(0, -1);
  const t = to.split('/');
  let i = 0;
  while (i < f.length && i < t.length - 1 && f[i] === t[i]) i++;
  return [...f.slice(i).map(() => '..'), ...t.slice(i)].join('/') || to;
};
const VAGUE = /等 ?[0-9一二三四五六七八九十]+ ?(款|家|端|个|种)|其余[一二三四五六七八九十0-9]+(个|家|端|款)|and (four|five|six|three) more|other (six|five|four) (tools|integrations)/i;
for (const p of README_LANGS) {
  const text = read(p);
  for (const target of README_LANGS) {
    expect(text.includes(`href="${relHref(p, target)}"`) || (p === target && text.includes(`<b>${LANG_LABEL[target]}</b>`)),
      `${p} 缺少语言切换入口 ${target}`);
  }
  for (const name of ['WorkBuddy', 'Codex', 'Claude Code', 'Cursor', 'TRAE CN', 'Doubao Work', 'DeepSeek']) {
    const alt = name === 'Doubao Work' && p === 'README.md' ? '豆包工作' : name;
    expect(text.includes(alt), `${p} 未逐一列出 ${alt}`);
  }
  expect(!VAGUE.test(text), `${p} 含模糊省略列举（应直接写明七端）`);
}
expect(!VAGUE.test(pkg.description), 'package.json description 含模糊省略列举（应直接写明七端）');

// 8) 文档中的本地相对链接/图片路径必须按「文档所在目录」解析到真实文件（防止目录整理后断链）
const DOC_FILES = [
  ...README_LANGS, 'CHANGELOG.md', 'CONTRIBUTING.md', 'NOTICE', 'AGENTS.md', 'CLAUDE.md',
  'docs/MODIFICATIONS.md', 'docs/world/termos.md', 'docs/world/privacidade.md',
];
let linkCount = 0;
for (const p of DOC_FILES) {
  const text = read(p);
  const re = /(?:\]\(|src="|href=")(?!https?:\/\/|#|mailto:)([^)"'#?]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const target = m[1].trim();
    if (!target || target.startsWith('/')) continue;
    linkCount++;
    const base = p.slice(0, p.lastIndexOf('/') + 1);
    const ok = statSync(join(ROOT, base, target), { throwIfNoEntry: false })?.isFile();
    if (!ok) failures.push(`${p} 本地链接指向不存在的文件: ${target}`);
  }
}

// 9) 已清理的上游遗留文件不得回退
for (const p of ['start-local.command', 'docs/from-habblaud.md', 'docs/upstream']) {
  expect(!statSync(join(ROOT, p), { throwIfNoEntry: false }), `不应重新引入上游遗留文件: ${p}`);
}

// 10) 用户可见文档不指向旧仓库外链（合规声明 LICENSE/NOTICE/MODIFICATIONS.md 与源码归属头注释除外）
const UPSTREAM_URL = /https?:\/\/github\.com\/(musenli-agent\/officecrew|marmottajr\/habblaud)/i;
for (const p of [...README_LANGS, 'CHANGELOG.md', 'docs/world/termos.md', 'docs/world/privacidade.md']) {
  if (UPSTREAM_URL.test(read(p))) failures.push(`${p} 含指向上游仓库的外链（应改为纯文字署名）`);
}

// 11) 五语言 README 内容完整性：防止目录整理时缩水成过短首页，并校验目录锚点
const slug = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/ /g, '-');
for (const p of README_LANGS) {
  const text = read(p);
  const lines = text.split('\n').length;
  const sections = (text.match(/^## /gm) || []).length;
  const subsections = (text.match(/^### /gm) || []).length;
  const envCount = new Set(text.match(/OFFICECREW_[A-Z0-9_]+/g) || []).size;
  expect(lines >= 450, `${p} 只有 ${lines} 行，文档内容不完整`);
  expect(sections >= 14, `${p} 只有 ${sections} 个二级章节，缺少安装/交互/社交/World/配置/排查等章节`);
  expect(subsections >= 28, `${p} 只有 ${subsections} 个三级章节，操作细节不完整`);
  expect(envCount >= 44, `${p} 仅覆盖 ${envCount} 个环境变量，配置速查不完整`);
  // GitHub 锚点由二/三/四级标题共同生成（逐级去重）
  const heads = new Set(text.split('\n').filter((l) => /^#{2,4} /.test(l)).map((l) => slug(l.replace(/^#{2,4} /, ''))));
  for (const m of text.matchAll(/\]\(#([^)]+)\)/g)) {
    expect(heads.has(m[1]), `${p} 目录锚点 #${m[1]} 没有对应标题`);
  }
}

// 12) 上游已取消/修改的功能不得在五语言 README 中回退
const STALE_CLAIMS = [
  /Appeal by e-mail/i, /Dispute by e-mail/i, /Apelar por correo/i, /Impugnar por correo/i,
  /Faire appel par e-mail/i, /Contester par e-mail/i, /Recorrer por e-mail/i, /Contestar por e-mail/i,
  /邮件申诉|邮件争议/,
  /only refreshes while some session is running/i, /solo se renueva mientras/i,
  /ne se met à jour que/i, /só se renova enquanto/i, /只在有会话运行时刷新/,
  /arrives with a random name/i, /llega con un nombre y una apariencia sorteados/i,
  /arrive avec un nom et une apparence tirés au sort/i, /chega com um nome e uma aparência sorteados/i,
  /每个会话进场时带随机姓名与外观/,
];
for (const p of README_LANGS) {
  const text = read(p);
  for (const re of STALE_CLAIMS) {
    expect(!re.test(text), `${p} 仍含上游已取消/修改的旧功能表述: ${re}`);
  }
  expect(text.includes('/api/refresh'), `${p} 缺少手动刷新接口的说明`);
}

console.log(`扫描 ${files.length} 个源码/产物文件 + 2 份 World 文档 + 元数据 + ${linkCount} 条文档本地链接`);
console.log(`允许保留：${allowed.length} 处归属注释/UA 标识；技术标识：${techHits} 处（不改动）`);
if (failures.length) {
  console.error(`\n品牌门禁失败（${failures.length} 项）：`);
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}
console.log('品牌门禁通过：页面可见内容与构建产物无原项目品牌/旧链接残留。');

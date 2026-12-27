<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew 图标：一栋像素风小楼" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>你的 AI 智能体，不该躲在终端里。</strong><br />
  把 <b>WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek</b> 请进同一间像素办公室——<br />
  谁在写代码、谁在等你拍板、谁调了子智能体、谁今天摸鱼，一眼看完。
</p>

<p align="center">
  <b>简体中文</b> · <a href="docs/readme/README.en.md">English</a> · <a href="docs/readme/README.pt-BR.md">Português</a> · <a href="docs/readme/README.es.md">Español</a> · <a href="docs/readme/README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="零运行时依赖" src="https://img.shields.io/badge/%E8%BF%90%E8%A1%8C%E6%97%B6%E4%BE%9D%E8%B5%96-0-f08a3c" />
  <img alt="七端统一" src="https://img.shields.io/badge/%E7%BB%9F%E4%B8%80%E9%80%82%E9%85%8D-7%20%E7%AB%AF-8e44ad" />
  <img alt="Apache-2.0 许可" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" width="860" alt="Pixel Crew 办公室全景：顶栏显示 PixelCrew 标识，左侧是项目与智能体列表，中央是按真实项目划分的房间，小人在工位打字、等待或在休息区活动" />
</p>

<p align="center">
  <img src="docs/screenshots/office.gif" width="860" alt="Pixel Crew 办公室动画：小人在工位上打字、子智能体带着 SUB 标记活动，气泡实时显示当前工具调用" />
</p>

---

## 为什么是 Pixel Crew

同时开着 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek，派了子任务，离开屏幕十分钟回来——**谁干完了、谁卡住了、谁在等你回话、昨晚那笔 token 到底花在哪**，全靠翻一堆终端和数据库。

Pixel Crew 只读这些工具本来就会写下的本机会话文件，把它们变成一间**有空间感的实时仪表盘**：每个真实项目是一间房，每个会话是一个有名字、会打字、会举手、会休息的小人。不装插件、不改任何工具的会话数据，**默认只监听 `127.0.0.1`**。

## 60 秒跑起来

**需要**：Node.js ≥ 22.15（内置 `node:sqlite`），macOS / Linux / Windows；本机至少用过上面任意一款工具。

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

打开 **<http://127.0.0.1:8181>**。

- `./start-clean.sh` 会清掉沙箱注入的临时变量，适合在带沙箱的 AI 工具里启动；要脱离当前终端常驻，用双 fork + setsid 包裹启动即可，也可以直接 `npm start`。
- 想用 Docker：`npm run docker:up`（只挂载检测到的工具目录，只读）。
- 本机还没有真实会话：`OFFICECREW_DEMO=1 npm run dev` 先看模拟效果。

## 一眼看懂办公室

- **七端同口径进场** — WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 共用同一套 30 天窗口、命名、房间归属、状态机、实时同步与会话历史日历
- **算得清的 token 账** — 逐请求求和 `input + output + cache_read_input + cache_creation_input`（含缓存命中），按本地自然日归 30 天 / 7 天 / 当天，不是只看输出
- **房间按真实项目汇总** — 房间用量 = 该 `cwd` 下**全部历史会话**（含已删/归档），而不是只算当前坐着的那一小人；详情拆「本人 / 调用的子智能体」
- **每日看板与摸鱼榜** — 历史 token、历史工时、今日 token、今日工时四榜 + 今日摸鱼榜，冠亚季军标识，点击直达详情
- **真的实时** — 200 ms 数据库监听 + 文件监听 + 5 分钟用量轮询；新增 / 删除 / 归档 / 改名 / 拖入项目即时同步，不留幽灵小人
- **不估算、不编造** — 读不到 token 的来源保持 0；界面支持简体中文 / English / Português / Español / Français，四套译文 3142/3142 覆盖并有强制一致性测试

## 数据口径（不含糊）

| 指标 | 口径 |
|---|---|
| `token` | 每条请求 `input + output + cache_read_input + cache_creation_input`，按 `message.id` 去重后求和 |
| 工作时长 | 相邻真实活动间隔 ≤ 30 分钟合并为一段，跨段累计；与 token 同窗口展示「历史 XX分钟 · 今日 XX分钟」 |
| 空闲起点 | 从**上次工作结束**算起（`lastWorkEndAt`），不是从会话创建算起；等待团队成员仍记为工作中 |
| 积分消耗 | 从 `session_usage.credit_json` 按请求时间归本地自然日，顶栏直接显示 `XX分` |
| 房间归属 | 真实 `cwd` / `space_id` / `project_roots` 最长路径匹配；会话拖入别的项目，小人立刻搬家 |
| 刷新节奏 | 会话 200 ms DB watch / 文件 watch；用量统一 5 分钟刷新，右上角显示「多久前刷新」 |
| 不估算 | 读不到 token 的来源保持 0，绝不编造统计 |

## 支持的工具与可读边界

| 工具 | 进场与同步 | 用量与历史 |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + 侧边栏空间归属 + 自动化命名，30 天会话 | 逐请求 token、积分消耗、真实状态机、子智能体、终端只读对话 |
| **Codex** | `~/.codex` rollout + `project_roots` 最长根匹配 | 逐请求 token（含缓存）、父子线程归并、工作时长、用量与看板 |
| **Claude Code** | `~/.claude/projects` + 自定义标题，30 天会话 | 逐请求 token（含缓存）、权限请求、子智能体、终端只读对话 |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | JSONL 逐请求 token 与工作时长 |
| **TRAE CN** | `~/.trae-cn` 会话与工作区记录 | `session_memory` + command-execution + hook 事件；会话原文在加密库，读不到 token 则记 0 |
| **豆包工作** | `Application Support/DoubaoWork` 会话目录 | `trajectory.jsonl` 逐请求 token 与工作时长 |
| **DeepSeek** | `~/.dsh` 会话目录（zstd 解压） | `session.v4.jsonl.zstd` 逐请求 token 与工作时长 |

> 这七款工具之外，各自独立的 CLI 数据目录（如 `~/.workbuddy-cli`、`~/.trae-cli`、`~/.doubao-cli`）也会在目录不同时接入，避免同一批会话出现两次。
>
> **做不到的部分如实说明**：Cursor、TRAE CN、豆包工作、DeepSeek 只做只读查看，没有双向消息、权限审批、waiting-shell 精细状态与独立子智能体小人；TRAE CN 会话原文加密，token 记 0 不估算；积分消耗目前仅 WorkBuddy 有。

## 常用功能

- **点开小人 / 房间**：看工具调用、对话原文、用量明细（本人 / 子智能体）、启动时间
- **每日看板**：四榜 + 今日摸鱼榜，前三名有冠亚季军标识，点击直达详情
- **办公室发消息 / 批准权限**：仅限本机回环地址启用；Codex 走 `codex queue`，Claude Code 可通过 `npm run mod:install` 装插件
- **主题与回放**：多套节日主题、白天黑夜、当日延时摄影回放
- **界面语言切换**：设置页一键切换简体中文 / English / Português / Español / Français

## 隐私与安全

- **只读事实来源**：只读取上述工具自己写下的会话文件和本地数据库，**不读取凭据、不上传任何内容**
- **默认锁在本机**：服务绑定 `127.0.0.1`；一旦对外暴露，终端、批准权限、发消息等会操作会话的功能自动关闭
- **显示前脱敏**：命令里的 token、密钥、JWT、URL 密码在到达浏览器前统一替换为 `***`
- **World 默认关闭**：不设置 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL`，一个字节都不会出去

## 配置速查

全部使用 `OFFICECREW_` 前缀，也可写在 `.env`：

| 变量 | 默认 | 作用 |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | 监听端口与地址 |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` | 自身数据（显示名、回放、每日统计） |
| `OFFICECREW_WORKBUDDY_DAYS` / `*_DAYS` | `30` | 各工具历史进场窗口 |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CODEX_DIRS` | 自动发现 | 逗号分隔的账号目录 |
| `OFFICECREW_WORKBUDDY_DIR` | `~/.workbuddy` | WorkBuddy 数据根 |
| `OFFICECREW_TRAE_DIR` | 按平台自动 | TRAE CN 数据根 |
| `OFFICECREW_DOUBAO_DIR` | 按平台自动 | 豆包工作数据根 |
| `OFFICECREW_DEEPSEEK_DIR` | 按平台自动 | DeepSeek 数据根 |
| `OFFICECREW_CURSOR_DIR` | 按平台自动 | Cursor 数据根 |
| `OFFICECREW_LANG` | 跟随系统 | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1`（仅本机） | `0` 关闭终端与发消息 |
| `OFFICECREW_WORLD` | `0` | `1` 开启线上世界（需同时配置 `OFFICECREW_WORLD_URL`） |

历史配置项与完整说明见 [上游 OfficeCrew 仓库](https://github.com/musenli-agent/officecrew)。

## 开发与验证

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 通过（198 个测试文件，0 失败）
npm run i18n:check # 四套译文 3142/3142 覆盖
npm run build      # 构建 dist/
```

服务端 `server/`（Node 内置模块，零运行时依赖），前端 `client/`，共享协议 `shared/`；界面文案统一走 `tr('中文原文')`，`npm run brand:check` 防止旧品牌回退（包含顶栏像素字模与图片资源检查）。

## 致谢与许可

**Pixel Crew 站在巨人的肩膀上。** 本项目是 [OfficeCrew](https://github.com/musenli-agent/officecrew)（作者 musenli，Apache-2.0）的独立改造分支，并承袭自 [Habblaud](https://github.com/marmottajr/habblaud)（作者 Márcio Junior，MIT）。原项目搭好了像素办公室、社交模拟、终端与跨工具框架；Pixel Crew 在此基础上将 **WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek** 重写为统一口径的实时统计与同步适配，并补齐七端历史提供者与每日看板。

- 完整保留上游 `LICENSE`（Apache-2.0）、`NOTICE` 与 `licenses/` 第三方许可（xterm.js、Pixelify Sans 等）
- 所有修改过的文件均带有显著 `Modified 2026 by nebulac666 for Pixel Crew` 声明，完整清单见 [MODIFICATIONS.md](docs/MODIFICATIONS.md)
- 保留内部技术标识（`officecrew` 包名、`OFFICECREW_*` 环境变量、Docker 服务名）以确保上游脚本兼容；对外品牌独立为 Pixel Crew，与上游官方无关

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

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

## 目录

- [为什么是 Pixel Crew](#为什么是-pixel-crew)
- [安装与启动](#安装与启动)
- [装进你的工作流（可选）](#装进你的工作流可选)
- [一眼看懂办公室](#一眼看懂办公室)
- [在办公室里操作](#在办公室里操作)
- [数据口径（不含糊）](#数据口径不含糊)
- [支持的工具与可读边界](#支持的工具与可读边界)
- [常用功能](#常用功能)
- [隐私与安全](#隐私与安全)
- [工作原理](#工作原理)
- [配置速查](#配置速查)
- [开发与验证](#开发与验证)
- [故障排查](#故障排查)
- [致谢与许可](#致谢与许可)

## 为什么是 Pixel Crew

同时开着 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek，派了子任务，离开屏幕十分钟回来——**谁干完了、谁卡住了、谁在等你回话、昨晚那笔 token 到底花在哪**，全靠翻一堆终端和数据库。

Pixel Crew 只读这些工具本来就会写下的本机会话文件，把它们变成一间**有空间感的实时仪表盘**：每个真实项目是一间房，每个会话是一个有名字、会打字、会举手、会休息的小人。不装插件、不改任何工具的会话数据，**默认只监听 `127.0.0.1`**。

## 安装与启动

### 要求

- **Node.js ≥ 22.15**（需要内置的 `node:sqlite` 与 `zstdCompressSync`；推荐按 `.nvmrc` 安装 22.23.2）
- macOS / Linux / Windows，本机至少用过上面任意一款工具
- 零运行时依赖（全部服务端代码只用 Node 内置模块）

### 60 秒跑起来

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

打开 **<http://127.0.0.1:8181>**。

### 启动方式

| 方式 | 命令 | 适用场景 |
|---|---|---|
| 沙箱环境启动 | `./start-clean.sh` | 清掉 `NODE_OPTIONS` 与一次性沙箱凭证，让 Node 用系统真实文件访问 |
| 常规启动 | `npm start` | 已构建好、无沙箱注入时 |
| 开发模式 | `npm run dev` | 监听源码变动自动重启 |
| 演示模式 | `OFFICECREW_DEMO=1 npm run dev` | 本机还没有真实会话时先看模拟效果 |
| Docker | `npm run docker:up` | 只挂载检测到的工具目录，只读；`npm run docker:down` 停止，`npm run docker:logs` 看日志 |
| 桌面端（实验） | `npm run electron:dev` | Electron 包装，打包命令见 `package.json` |

要在带沙箱的 AI 工具里让服务**脱离当前终端常驻**，用外层双 fork + `setsid` 包裹 `start-clean.sh`；`start-clean.sh` 本身只负责清环境与 `exec`，不会自行脱离终端。

### 更新与卸载

```bash
git pull
npm install
npm run build
# 重启服务即可；数据保存在 ~/.officecrew，不会丢失
```

设置 › 关于会每 6 小时检查一次新版本（可用 `OFFICECREW_UPDATE_CHECK=0` 关闭）。要卸载：停止服务，按需运行 `npm run mod:uninstall` / `npm run hooks:uninstall` / `npm run usage:install` 对应的卸载命令，再删除项目目录；`~/.officecrew` 里是显示名、回放与每日统计，可自行决定是否保留。

## 装进你的工作流（可选）

不装任何插件也能看到七端的小人与统计。下面这些是可选的增强，全部只写本机文件：

| 命令 | 作用 |
|---|---|
| `npm run mod:install` | 给 Claude Code 各账号安装 Pixel Crew 插件（套餐用量提醒、`/officecrew` 命令、权限审批与办公室消息）；`mod:status` 查看状态，`mod:uninstall` 移除 |
| `npm run usage:install` | 把用量采集挂到 Claude Code 的 statusline 前面，实时读取 5 小时与每周套餐用量；`usage:status` / `usage:uninstall` |
| `npm run hooks:install` | 安装 Claude Code 的 PermissionRequest 与通知 hooks，在办公室里批准/拒绝权限请求；`hooks:status` / `hooks:uninstall` |
| `npm run codex:install` | 安装 Codex 接入；`npm run codex:bridge` 在 Docker 中桥接消息（`codex queue`）；`codex:status` / `codex:uninstall` |
| `npm run remote:setup` | 配置带登录与 HTTPS 的第二个端口，供手机在局域网访问；`npm run remote:mdns` 广播局域网地址 |

## 一眼看懂办公室

- **七端同口径进场** — WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 共用同一套 30 天窗口、命名、房间归属、状态机、实时同步与会话历史日历
- **小人状态** — 打字（执行工具）、等待审批（举手）、等待团队成员、空闲（休息区）、离线；气泡显示当前工具调用与等待原因，子智能体带 `SUB` 标记
- **房间与工位** — 每个真实 `cwd` / 空间对应一间房；会话拖入别的项目，小人立刻搬家；改名、删除、归档即时同步，不留幽灵小人
- **算得清的 token 账** — 逐请求求和 `input + output + cache_read_input + cache_creation_input`（含缓存命中），按本地自然日归 30 天 / 7 天 / 当天，不是只看输出
- **房间按真实项目汇总** — 房间用量 = 该 `cwd` 下**全部历史会话**（含已删/归档），而不是只算当前坐着的那一小人；详情拆「本人 / 调用的子智能体」
- **每日看板与摸鱼榜** — 历史 token、历史工时、今日 token、今日工时四榜 + 今日摸鱼榜，冠亚季军标识，点击直达详情
- **主题、昼夜与回放** — 多套节日主题、白天黑夜与室内暖光、当日延时摄影时间线（可用 `OFFICECREW_TIMELINE=0` 关闭录制）；音效可开关
- **Office 里的 GitHub** — 读取本机 GitHub 事件，PR 合并、CI 失败等会以横幅与工位提示呈现
- **真的实时** — 200 ms 数据库监听 + 文件监听 + 5 分钟用量轮询；新增 / 删除 / 归档 / 改名 / 拖入项目即时同步
- **不估算、不编造** — 读不到 token 的来源保持 0；界面支持简体中文 / English / Português / Español / Français，四套译文 3142/3142 覆盖并有强制一致性测试

## 在办公室里操作

所有会**作用于会话**的能力（终端、发消息、权限审批、角色编辑、交互式终端）只在服务绑定 `127.0.0.1` 且 `OFFICECREW_TERMINAL` 未关闭时启用；一旦把端口暴露到局域网，这些能力会自动关闭且无法强制打开。

- **点开小人 / 房间** — 看工具调用、对话原文、用量明细（本人 / 子智能体）、启动时间
- **终端只读查看** — 在详情面板里查看 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 的会话原文；命令里的密钥在到达浏览器前脱敏
- **办公室发消息 / 批准权限** — 仅限本机回环地址启用；Codex 走 `codex queue`，Claude Code 通过 `npm run mod:install` 或 `hooks:install` 接入，`OFFICECREW_MENSAGENS=0` 可单独关闭发消息
- **交互式终端（默认关闭）** — `OFFICECREW_PTY=1` 开启接管、新建与结束 Claude Code 会话（仅本机、非 Docker）；`OFFICECREW_CLAUDE_BIN` 可指定可执行文件
- **编辑角色** — 改显示名、字母、颜色、性格特征与口头禅，保存在 `~/.officecrew/names.json`
- **语音听写** — 输入框支持听写（依赖本机 Whisper / ffmpeg，可用 `OFFICECREW_WHISPER_BIN`、`OFFICECREW_FFMPEG_BIN` 指定）
- **界面语言切换** — 设置页一键切换简体中文 / English / Português / Español / Français

## 数据口径（不含糊）

| 指标 | 口径 |
|---|---|
| `token` | 每条请求 `input + output + cache_read_input + cache_creation_input`，按 `message.id` 去重后求和 |
| 工作时长 | 相邻真实活动间隔 ≤ 30 分钟合并为一段，跨段累计；与 token 同窗口展示「历史 XX分钟 · 今日 XX分钟」 |
| 空闲起点 | 从**上次工作结束**算起（`lastWorkEndAt`），不是从会话创建算起；等待团队成员仍记为工作中 |
| 积分消耗 | 从 `session_usage.credit_json` 按请求时间归本地自然日，顶栏直接显示 `XX分`（目前仅 WorkBuddy 有） |
| 房间归属 | 真实 `cwd` / `space_id` / `project_roots` 最长路径匹配；会话拖入别的项目，小人立刻搬家 |
| 刷新节奏 | 会话 200 ms DB watch / 文件 watch；用量统一 5 分钟刷新，右上角显示「多久前刷新」 |
| 套餐用量 | Claude Code 的 5 小时 / 每周窗口来自本地 statusline 采集或缓存，超过 30 分钟标记过期，不编造 0% |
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

- **会话历史日历** — 按日期查询最近 7 / 30 / 90 天或自选起止，七端共享同一套索引与交付物列表
- **每日看板** — 四榜 + 今日摸鱼榜，前三名有冠亚季军标识，点击直达详情
- **主题与回放** — 多套节日主题、白天黑夜、当日延时摄影回放
- **设置 › 显示办公室与员工** — 可关掉指定房间或某位员工（画面、侧栏、动态与计数一起隐藏，不影响本地统计）
- **设置 › 工具目录** — 每行显示实际路径与「已找到」徽章；也可在 `~/.officecrew/paths.json` 覆盖
- **显示前脱敏** — 命令里的 token、密钥、JWT、URL 密码统一替换为 `***`

## 隐私与安全

- **只读事实来源** — 只读取上述工具自己写下的会话文件和本地数据库，**不读取凭据、不上传任何内容**
- **默认锁在本机** — 服务绑定 `127.0.0.1`；一旦对外暴露，终端、批准权限、发消息等会操作会话的功能自动关闭
- **显示前脱敏** — 命令里的 token、密钥、JWT、URL 密码在到达浏览器前统一替换为 `***`
- **Host / Origin 校验** — 只接受 `localhost`、`*.localhost`、IP 与 `OFFICECREW_ALLOWED_HOSTS` 中显式列出的名字
- **可选的远程访问** — 只有主动运行 `npm run remote:setup` 才会开启带登录与 HTTPS 的第二端口，权限由 `OFFICECREW_REMOTE_ALLOW` 控制
- **World 默认关闭** — 不设置 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL`，一个字节都不会出去；开启后可发送的数据清单见 `docs/world/privacidade.md`

## 工作原理

```text
本机会话文件 / 数据库（只读）
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / 豆包工作 / DeepSeek
  └─ 200 ms DB watch + 文件 watch + 5 分钟用量轮询
        ↓
  server/sources/  统一进场、命名、房间归属、状态机、token / 工时 / 积分、父子汇总
        ↓
  server/model/office.ts  办公室快照（房间、工位、小人、活动、每日统计）
        ↓  SSE /api/stream
  client/  像素办公室、详情抽屉、每日看板、会话历史日历
```

- 服务端 `server/` 只用 Node 内置模块，零运行时依赖；前端 `client/`，共享协议与词典 `shared/`。
- 所有会话路径权限由 `OFFICECREW_*_DIR` 与设置页管理；`~/.officecrew` 只存 Pixel Crew 自己的显示名、时间线、统计与工具目录覆盖。
- 界面文案统一走 `tr('中文原文')`；`npm run i18n:check` 保证四套译文键数与原文一致。

## 配置速查

全部使用 `OFFICECREW_` 前缀，也可写在 `.env`；设置页修改的工具目录写入 `~/.officecrew/paths.json`，环境变量优先。完整服务端说明见 `server/README.md`。

### 监听与安全

| 变量 | 默认 | 作用 |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | 监听端口与地址；非 loopback 会关闭终端与消息 |
| `OFFICECREW_BIND` | Compose：`127.0.0.1` | 仅 Docker：宿主机发布端口的接口；仅 loopback 才开启终端 |
| `OFFICECREW_ALLOWED_HOSTS` | — | 额外接受的 `Host`/`Origin` 名称（逗号分隔） |
| `OFFICECREW_TERMINAL` | 开启（仅本机） | `0` 关闭终端、权限与消息（端口暴露时无法开启） |
| `OFFICECREW_MENSAGENS` | 随终端 | `0` 只关闭从办公室发消息 |
| `OFFICECREW_PTY` | 关闭 | `1` 开启交互式终端（仅本机、非 Docker） |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | 权限 hook 等待办公室回复的秒数（5–1800） |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | 手机远程允许的操作：`permissions` / `messages` / `terminal` / `spawn` / `none` |

### 七端数据目录与进场窗口

| 变量 | 默认 | 作用 |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | WorkBuddy 数据根与进场天数 |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | 自动发现 / `30` | Claude Code 账号目录（逗号分隔）与进场天数 |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | 自动发现 / `30` | Codex 账号目录与进场天数 |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | 按平台自动 / `30` | Cursor 数据根与进场天数 |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | TRAE CN 数据根与进场天数 |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / 按平台自动 | TRAE hook 事件与 workspaceStorage |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | 按平台自动 / `30` | 豆包工作数据根与进场天数 |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | DeepSeek 数据根与进场天数（也认 `DSH_HOME`） |
| `OFFICECREW_ACCOUNTS` | — | 自定义账号名称、字母、颜色的 JSON |

### 功能与外观

| 变量 | 默认 | 作用 |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew`（Docker：`/data`） | 自身数据（显示名、回放、每日统计、`paths.json`） |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage`（Docker：`/usage`） | statusline / mod 写入的用量目录 |
| `OFFICECREW_TIMELINE` | 开启 | `0` 关闭延时摄影时间线录制 |
| `OFFICECREW_LANG` | 跟随系统 | 服务端文本语言：`zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | 关闭 | `1` 启动时开启演示模式 |
| `OFFICECREW_CODEX` | 开启 | `0` 关闭 Codex 来源 |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | PATH 中的 `codex` / `claude` | 消息投递与交互式终端使用的可执行文件 |
| `OFFICECREW_UPDATE_CHECK` | 开启 | `0` 关闭每 6 小时的新版本检查 |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | 关闭 / — | `1` 且提供 `https://` 或 `wss://` 地址才开启线上世界 |
| `OFFICECREW_IN_DOCKER` | 自动（`/.dockerenv`） | `1` 表示 PID 属于宿主机，不做 PID 核对 |

## 开发与验证

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 通过（198 个测试文件，2 跳过）
npm run i18n:check # 四套译文 3142/3142 覆盖
npm run brand:check # 品牌、相对链接、顶栏点阵与遗留文件检查
npm run build      # 构建 dist/
```

- 根目录：`client/` 前端、`server/` 服务端、`shared/` 公共代码与词典、`scripts/` 构建/安装/门禁、`mod/` Claude Code 插件、`electron/` 桌面端封装、`docs/` 文档。
- 所有可见文案都通过 `tr('中文原文')` 输出；`npm run brand:check` 防止旧品牌回退（包含顶栏像素字模、五语言 README、七端全名与 53 条本地链接校验）。
- CI 在 `.github/workflows/ci.yml`，按 `.nvmrc` 安装 Node 并依次跑 typecheck、i18n:check、test、build、brand:check。

## 故障排查

| 现象 | 原因与处理 |
|---|---|
| 页面打不开 | 确认已 `npm run build` 且服务在运行；检查端口是否被占用：`OFFICECREW_PORT=8182 npm start`，或看 `~/.officecrew/standalone.log` |
| 启动后报「execution capability 已过期」 | 从带沙箱的 AI 工具里启动继承了过期凭证，改用 `./start-clean.sh` 并用外层双 fork + setsid 脱离终端 |
| 看不到某个工具的小人 | 该工具近 30 天没有会话，或其数据目录未被识别；到设置 › 工具目录查看「已找到」徽章，必要时用对应 `OFFICECREW_*_DIR` 指定 |
| 终端、发消息或权限审批是灰的 | 服务绑定到了 loopback 之外（`OFFICECREW_HOST`/`OFFICECREW_BIND`），或 `OFFICECREW_TERMINAL=0`；这是安全限制，改回 `127.0.0.1` 才会恢复 |
| token 显示 0 | 该来源读不到逐请求用量（如 TRAE CN 原文加密），项目按「不估算」原则保持 0；确认来源是否支持见上方工具表 |
| 房间归属不对 | 房间按真实 `cwd` / `space_id` / `project_roots` 最长路径匹配；可在设置里把会话拖到正确项目 |
| Docker 里看不到会话 | 检查 `npm run docker:up` 是否挂载了对应工具目录，以及 `OFFICECREW_BIND` 是否为 `127.0.0.1` |
| `npm install` 报 Node 版本不符 | 需要 Node ≥ 22.15（推荐按 `.nvmrc` 的 22.23.2），`node:sqlite` 与 `zstdCompressSync` 在此版本才稳定 |
| 界面文案缺翻译 | 运行 `npm run i18n:check` 定位缺失键；新增可见文本必须用 `tr('中文原文')` 并补齐四套译文 |

## 致谢与许可

**Pixel Crew 站在巨人的肩膀上。** 本项目是 OfficeCrew（作者 musenli，Apache-2.0）的独立改造分支，并承袭自 Habblaud（作者 Márcio Junior，MIT）。原项目搭好了像素办公室、社交模拟、终端与跨工具框架；Pixel Crew 在此基础上将 **WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek** 重写为统一口径的实时统计与同步适配，并补齐七端历史提供者与每日看板。

- 完整保留上游 `LICENSE`（Apache-2.0）、`NOTICE` 与 `licenses/` 第三方许可（xterm.js、Pixelify Sans 等）
- 所有修改过的文件均带有显著 `Modified 2026 by nebulac666 for Pixel Crew` 声明，完整清单见 [MODIFICATIONS.md](docs/MODIFICATIONS.md)
- 保留内部技术标识（`OFFICECREW_*` 环境变量、Docker 服务名、插件名与 `~/.officecrew` 数据目录）以确保脚本与既有数据兼容；对外品牌独立为 Pixel Crew，与上游官方无关

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

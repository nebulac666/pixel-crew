<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew logo：像素风办公楼" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>你的 AI 智能体不该藏在终端里。</strong><br />
  把 <b>WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek</b> 放进同一间实时像素办公室——<br />
  谁在写代码、谁在等你拍板、谁派了子智能体、谁今天摸鱼，一眼看清。
</p>

<p align="center">
  <a href="README.md"><b>简体中文</b></a> · <a href="docs/readme/README.en.md">English</a> · <a href="docs/readme/README.pt-BR.md">Português</a> · <a href="docs/readme/README.es.md">Español</a> · <a href="docs/readme/README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="零运行时依赖" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="七端统一" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" width="860" alt="Pixel Crew 办公室总览：顶栏 PixelCrew 字标、左侧房间与智能体列表、按真实项目分配的房间、打字/等待/休息中的小人" />
</p>

<p align="center">
  <img src="docs/screenshots/office.gif" width="860" alt="Pixel Crew 动态画面：小人在工位打字、带 SUB 标记的子智能体协作、气泡显示实时工具调用" />
</p>

---

## 目录

- [为什么是 Pixel Crew](#为什么是-pixel-crew)
- [办公室长什么样](#办公室长什么样)
- [安装与启动](#安装与启动)
- [装进你的工作流（可选）](#装进你的工作流可选)
- [一眼看懂办公室](#一眼看懂办公室)
- [在办公室里操作](#在办公室里操作)
- [数据口径（不含糊）](#数据口径不含糊)
- [支持的工具与可读边界](#支持的工具与可读边界)
- [社交生活](#社交生活)
- [Pixel Crew World](#pixel-crew-world)
- [常用功能](#常用功能)
- [隐私与安全](#隐私与安全)
- [工作原理](#工作原理)
- [配置速查](#配置速查)
- [开发与验证](#开发与验证)
- [故障排查](#故障排查)
- [免责声明](#免责声明)
- [致谢与许可](#致谢与许可)

## 为什么是 Pixel Crew

同时跑着 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作和 DeepSeek，任务互相委派，离开十分钟回来——**谁做完了、谁卡住了、谁在等你批准、昨天的 token 花在哪**，过去只能逐个翻终端和数据库。

Pixel Crew 只读取这些工具本来就会写在本地的会话文件，把它们变成一张**空间化的实时看板**：每个真实项目是一间房，每个会话是一个有名字的小人，会打字、会举手、会去休息。无需装插件、不改动任何会话数据，**默认只绑定 `127.0.0.1`**。

## 办公室长什么样

<p align="center">
  <img src="docs/screenshots/overview.png" width="860" alt="Pixel Crew 办公室总览" />
</p>

- **整栋楼**：门厅有电梯、厨房、洗手间和休息室；每个有打开会话的项目沿走廊分到一间房。顶栏是统计与用量，左侧是房间与智能体列表，底部是活动流水。
- **小人细节**：点开小人可看当前活动、任务进度、子智能体、时间线和统计；顶栏按账号汇总用量，底部实时滚动工具调用。
- **协作看得见**：子智能体是有独立名字和 `SUB` 徽章的同事，乘电梯进来、在项目房间干活，完成后走到调用它的主智能体面前交付结果（📦）再离开。
- **需要你时**：智能体等待权限或终端回答时会冲回工位举手，头顶闪烁提示，屏幕弹出通知（可选声音与浏览器通知）；你可以直接批准、回答或下达下一条指令。
- **等待后台命令**：回合结束但仍有命令在跑（测试、构建、部署）时，它不会走开，而是守在工位，头顶翻沙漏，气泡显示命令与已运行时长；等久了会吃爆米花、转椅子、结蜘蛛网、打瞌睡，命令结束则撒彩带庆祝（失败则头顶乌云）。
- **房间的生命周期**：项目最后一个会话关闭时，最后一个小人去关灯并乘电梯离开，房间拆掉变成花园，直到新项目到来；若花园夹在两间房中间，最远的房间会整体搬过去补位，整栋楼不留空位、会自己收缩。
- **昼夜与手机**：窗外天色和室内灯光跟随本地时间；界面适配小屏，房间列表变成抽屉、详情从底部弹出。
- **Demo 模式**：`OFFICECREW_DEMO=1 npm run dev` 用虚构的项目、人物和账号演示，不碰真实会话。

> 上方两张图为 Pixel Crew 自有的首屏实拍图（已替换为 PixelCrew 顶栏）；其余界面细节以你本机实际画面为准。

## 安装与启动

### 要求

- **Node.js >= 22.15**（需要内置的 `node:sqlite` 与 `zstdCompressSync`；推荐 `.nvmrc` 中的 22.23.2）
- macOS / Linux / Windows，本机至少使用七端中的一种
- 零运行时依赖（服务端只用 Node 内置模块）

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
| 沙箱启动 | `./start-clean.sh` | 清理 `NODE_OPTIONS` 和一次性沙箱凭证，让 Node 使用真实文件系统权限 |
| 常规启动 | `npm start` | 已构建、无沙箱注入 |
| 开发模式 | `npm run dev` | 源码变更自动重启 |
| Demo 模式 | `OFFICECREW_DEMO=1 npm run dev` | 暂无真实会话时预览模拟小人 |
| Docker | `npm run docker:up` | 只挂载检测到的工具目录且只读；`npm run docker:down` 停止，`npm run docker:logs` 看日志 |
| 桌面端（实验） | `npm run electron:dev` | Electron 封装，打包命令见 `package.json` |

在 AI 工具沙箱里想让服务**脱离任务常驻**，需要在外层用双 fork + `setsid` 包裹 `start-clean.sh`；`start-clean.sh` 自身只清理环境并 `exec` 服务端，不负责脱离。

### 手机访问（可选，带登录与 HTTPS）

```bash
npm run remote:setup            # 生成自签 CA、服务端证书、用户名与 scrypt 密码哈希，写入 .env
npm run remote:mdns             # 广播 https://<name>.local 地址（可选）
npm run docker:up -- --no-build # 重建容器使新端口生效（Docker 方式）
npm run remote:setup -- --off   # 关闭手机端口
```

第二个端口有 HTTPS、用户名密码和 `HttpOnly` / `SameSite=Strict` / `Secure` 的 HMAC 签名 Cookie；密码只保存 scrypt 哈希，CA 私钥留在 `~/.officecrew/remote-tls/ca`，绝不进容器。手机端口上允许哪些操作由 `OFFICECREW_REMOTE_ALLOW` 决定（默认仅 `permissions`，可选 `messages` / `terminal` / `spawn` / `none`），插件与宿主辅助路由、角色编辑、房间改名永不通过手机端口开放。

### Docker 挂载了什么

`npm run docker:up` 会检测本机账户并生成不入库的 `docker-compose.override.yml`，**只挂载会话与 transcript 目录，且只读**：Claude Code 的 `sessions/`、`projects/`；Codex 的 `sessions/`、`archived_sessions/`、`thread-writer-locks/`；`~/.officecrew/usage/`（用量采集）。账户目录绝不整体挂载（里面有凭证和配置），Codex 的 `auth.json`、`config.toml`、日志和 SQLite 数据库也不挂载。容器以非特权用户运行、只读文件系统、`cap_drop: ALL`、`no-new-privileges`。

### 更新与卸载

```bash
git pull
npm install
npm run build
# 重启服务即可；~/.officecrew 下的数据（显示名称、延时回放、每日统计）会保留
```

设置 › 关于每 6 小时检查一次新版本（`OFFICECREW_UPDATE_CHECK=0` 关闭）。卸载时先停服务，按需要执行 `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` / `remote:setup -- --off`，再删除项目目录；只有想一并丢弃显示名称、延时回放和统计时才删 `~/.officecrew`。

## 装进你的工作流（可选）

七端**不装任何东西也能看**。下面这些附件只写本地文件，用于双向交互和实时用量：

| 命令 | 做什么 |
|---|---|
| `npm run mod:install` | 为 Claude Code 账户安装 Pixel Crew 插件（实时用量、`/officecrew`、权限审批、办公室消息）；`mod:status` 查看状态，`mod:uninstall` 卸载 |
| `npm run mod:install -- --sem-permissoes` | 只装用量与消息，不接管权限审批 |
| `npm run mod:install -- --sem-mensagens` | 只装用量与审批，不启用办公室消息 |
| `npm run usage:install` | 在 Claude Code 旧版本（< 2.1.287）上给 statusline 加 tap，采集 5 小时与每周套餐用量；`usage:status` / `usage:uninstall` |
| `npm run hooks:install` | 旧版本安装 `PermissionRequest` 钩子，实现办公室审批与回答；`hooks:status` / `hooks:uninstall` |
| `npm run codex:install` | 安装 Codex 钩子（会话、工具、审批、回合结束事件）；`codex:status` / `codex:uninstall`；Docker 中用 `npm run codex:bridge` 桥接消息 |
| `npm run remote:setup` | 配置带登录与 HTTPS 的手机访问；`remote:mdns` 广播地址 |

插件要求 **Claude Code 2.1.287 或更新**（`claude --version`）；已打开的会话用 `/reload-plugins` 加载，或重开会话。旧方式安装器会先备份再改 `settings.json`；若账户已有旧配置，`mod:install` 会自动移除旧 tap 与 hook，避免重复采集或重复审批。Codex 钩子需要在 Codex 的 `/hooks` 里手动批准；钩子通过登录 shell 执行，安装器会自动挑一个 Node 22+，也可用 `--node <路径>` 指定。所有安装器都指向本目录，**移动项目目录后需重新执行安装**。

## 一眼看懂办公室

- **七端一套规则** — WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 共用 30 天进场窗口、命名、房间分配、状态机、实时同步和会话历史日历
- **小人五种状态** — 打字（执行工具）、等待批准（举手）、等待队友、空闲（休息室）、离线；气泡显示当前工具调用与等待原因
- **房间与工位** — 每个真实 `cwd` / 空间是一间房；把会话拖到别的项目，小人立刻搬家；改名、删除、归档即时同步，不留幽灵小人
- **可核对的 token 口径** — 按请求累加 `input + output + cache_read_input + cache_creation_input`（含缓存命中），按本地自然日分桶为 30 天 / 7 天 / 今日
- **房间按真实项目汇总** — 房间用量覆盖该 `cwd` 下**全部历史会话**（含已删除/归档），不仅是当前坐着的小人；详情区分「本人 / 子智能体」
- **每日排行榜与摸鱼榜** — 历史 token、历史工时、今日 token、今日工时，外加今日摸鱼榜，带奖牌徽章、可点开详情
- **主题、昼夜与延时回放** — 季节主题、昼夜灯光、每日延时回放录制（`OFFICECREW_TIMELINE=0` 关闭）；可选音效
- **办公室里的 GitHub** — 读取本地 transcript 中的 GitHub 事件，把合并的 PR、失败的 CI 变成横幅与工位提示，不调 GitHub API、不需要 token
- **真正实时** — 200 ms 数据库 + 文件监听、5 分钟用量轮询；新增、删除、归档、改名、项目移动即时同步
- **不估算、不编造** — 读不到 token 的数据源保持 0；界面提供简体中文、English、Português、Español、Français，测试强制 3142/3142 词条对齐

## 在办公室里操作

所有**会作用于会话**的能力（终端、消息、权限审批、角色编辑、交互式终端）只在服务端绑定 `127.0.0.1` 且未关闭 `OFFICECREW_TERMINAL` 时启用；一旦把端口暴露到网络，它们会全部关闭且无法强制打开。

### 小人状态与详情

点开小人查看工具调用、逐条对话、用量拆分（本人 / 子智能体）、开始时间、任务清单和社交生活区块。等待权限时举手并闪烁提示，等待后台命令时头顶沙漏并显示已运行时长。

### 只读终端

WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 的会话都可在办公室里查看逐条对话。命令中的 Bearer token、`TOKEN=`、`sk-…`、`ghp_…`、`AKIA…`、JWT、URL 密码等已知格式会在发给浏览器前替换成 `***`；长文本会截断。终端只在本地绑定且请求来自 `localhost` / `127.0.0.1` 时开放，网络 IP 和 `OFFICECREW_ALLOWED_HOSTS` 中的主机名会被拒绝。

### 审批权限与回答提问

安装 `mod:install`（或旧方式 `hooks:install`）后，权限请求与提问会转到办公室：显示完整命令或 diff，可批准、拒绝或回答。拿不准时（服务没开、报错、超时）钩子直接放弃决定，交回终端处理。默认超时 300 秒（`OFFICECREW_PERMISSION_TIMEOUT`）。共享电脑上不要安装审批插件，改用 `mod:install -- --sem-permissoes`。

### 从办公室发消息

消息像你在会话终端里键入一样进入会话：Codex 用 `codex queue`，Claude Code 用 `officecrew-mensagens` 插件或 `hooks:install`。消息文本送达后即从服务端删除，不落盘。`OFFICECREW_MENSAGENS=0` 可单独关闭消息。注意：本机任何能访问 `http://localhost:8181` 的程序（包括正在执行命令的智能体）都能给已装插件的会话留消息，共享电脑或无监督跑智能体时请勿安装该插件。

### 交互式终端（默认关闭）

`OFFICECREW_PTY=1` 开启交互式终端：可在任意文件夹接管、新建或结束 Claude Code 会话，也能输入 `!命令` 执行 shell；可执行文件由 `OFFICECREW_CLAUDE_BIN` 指定。仅限本机、不在 Docker 容器内运行，且有与只读终端相同的安全护栏；结束外部进程前会核对 PID 的启动时间与可执行文件。共享电脑上建议保持关闭。

### 角色编辑、房间改名与语言

- **编辑角色**：改显示名、字母、配色、性格特质与口头禅，保存在 `~/.officecrew/names.json`；可一键「恢复随机」
- **房间改名**：`POST /api/rooms/rename` 保存到数据目录的 `rooms.json`，留空恢复文件夹名
- **界面语言**：设置页在简体中文、English、Português、Español、Français 间切换；服务端文本语言由 `OFFICECREW_LANG` 控制
- **语音听写**：输入框支持语音转文字，需本机 Whisper / ffmpeg，可用 `OFFICECREW_WHISPER_BIN`、`OFFICECREW_FFMPEG_BIN` 指定

### 主题、声音、延时回放与 Demo

设置页可切换季节主题、昼夜效果、音效与延时回放播放；`OFFICECREW_TIMELINE=0` 关闭录制，回放文件 7 天后自动删除。Demo 模式用虚构数据演示（`OFFICECREW_DEMO=1`），永不混入真实统计。

### 办公室里的 GitHub 与「我的一天」

GitHub 事件来自 transcript 中的 `git push`、`gh pr create|merge|checks`、`gh run watch|view`、`gh release create` 及 Claude Code 记录的 `gitOperation`：PR 打开/合并、release 会触发 12 秒庆祝特效，红色 CI 触发警报直到出现绿色 CI 或 10 分钟后消失；出错、被阻止或中断的命令不产生事件。「我的一天」按状态、项目、账号、小时、等待、token 与成本汇总，只保留聚合数字 30 天，不含对话内容。

## 数据口径（不含糊）

| 指标 | 定义 |
|---|---|
| `token` | 单次请求 `input + output + cache_read_input + cache_creation_input` 求和，按 `message.id` 去重 |
| 工时 | 相邻真实活动间隔 <= 30 分钟合并为一段，各段求和，显示「历史 XX 分钟 · 今日 XX 分钟」并与 token 并列 |
| 空闲起点 | 从**上次工作结束**（`lastWorkEndAt`）算起，不是会话创建时间；等待队友仍算工作中 |
| 积分消耗 | 来自 `session_usage.credit_json`，按请求时间归入本地自然日，顶栏显示 `XX分`（目前仅 WorkBuddy 有） |
| 房间归属 | 对真实 `cwd` / `space_id` / `project_roots` 做最长路径匹配；拖动会话即移动小人 |
| 刷新节奏 | 会话 200 ms 数据库 / 文件监听；用量 5 分钟轮询，右上角显示「X 分钟前刷新」 |
| 套餐用量 | Claude Code 的 5 小时 / 每周窗口来自本地 statusline 采集或缓存，30 分钟后标记为过期，绝不伪造 0% |
| 不估算 | 读不到逐请求用量的数据源保持 0，不做猜测 |

## 支持的工具与可读边界

| 工具 | 进场与同步 | 用量与历史 |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + 侧栏空间归属 + 自动化命名，30 天会话 | 逐请求 token、积分消耗、真实状态机、子智能体、只读终端 |
| **Codex** | `~/.codex` rollout + 最长 `project_roots` 匹配 | 逐请求 token（含缓存）、父子线程合并、工时、用量与排行榜 |
| **Claude Code** | `~/.claude/projects` + 自定义标题，30 天会话 | 逐请求 token（含缓存）、权限请求、子智能体、只读终端 |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | JSONL 逐请求 token 与工时 |
| **TRAE CN** | `~/.trae-cn` 会话与工作区记录 | `session_memory` + 命令执行 + 钩子事件；原始 transcript 加密，读不到的 token 记 0 |
| **豆包工作** | `Application Support/DoubaoWork` 会话目录 | `trajectory.jsonl` 逐请求 token 与工时 |
| **DeepSeek** | `~/.dsh` 会话目录（zstd 解压） | `session.v4.jsonl.zstd` 逐请求 token 与工时 |

> 除这七端外，路径不同的独立 CLI 数据目录（例如 `~/.workbuddy-cli`、`~/.trae-cli`、`~/.doubao-cli`）也会进场，同一会话不会重复出现。
>
> **诚实边界**：Cursor、TRAE CN、豆包工作、DeepSeek 为只读——没有双向消息、权限审批、细粒度等待 shell 状态或独立子智能体小人；TRAE CN transcript 加密，因此 token 保持 0 而不估算；积分消耗目前仅 WorkBuddy 有。

## 社交生活

两个或更多智能体闲着（空闲，或等 shell 超过 40 秒）时会聚成圈子。每个小人按种子抽出 **2–3 个性格特质**（同一小人在任何浏览器里都是同一个人），加上朋友与对手关系，决定它喜欢去哪、找谁、说什么；等 shell 的小人只会离开工位去社交，并带着沙漏，命令一结束就赶回工位。

| | 圈子 | 会发生什么 |
|---|---|---|
| 📺 | **休息室电视** | 球赛、肥皂剧或动画片配爆米花；球赛有「GOL」闪烁和欢呼，爱打盹的人可能直接在沙发上睡着 |
| 🎮 | **电子游戏** | 两人手柄分屏对战（赛车或格斗），三局两胜、互相吐槽、旁边有观众 |
| 👾 | **街机** | 休息室两台街机单局对决 |
| 🏓 | **乒乓球** | 最多 5 分，球来回弹、气泡报比分，球台后有观众 |
| ☕ | **厨房闲聊** | 端咖啡或水坐到长桌旁：聊同事八卦、讲笑话、聊工作，也会看时间与星期说话 |
| 💬 | **聊天** | 门厅、厨房或休息室角落两人站着聊 |
| ✊ | **猜拳赢金币** | 「Jo… Ken… Po!」，头顶出手势，赢家庆祝、金币飞过去；平局重来，输家若好胜会要求再战 |
| 💄 | **洗手间镜子** | 口红或梳子，镜中映出脸和闪光；可单人也可结伴 |

**14 种性格特质**：🏆 好胜 · 🎲 爱押注 · 🎮 游戏迷 · 📺 电视迷 · 🗣️ 八卦 · 💄 爱美 · ☕ 咖啡控 · 😂 幽默 · 🏓 运动迷 · 🙈 害羞 · 💰 节俭 · 😴 爱打盹 · 🧘 淡定 · 📚 爱阅读。特质影响选哪个圈子、找谁、台词，甚至谁更擅长；每个人还有一句口头禅，鼠标悬停特质可看说明。

**虚拟金币 🪙**（纯属观赏，不改变真实智能体）：进场 🪙100（子智能体 🪙30）、完成一项任务 +🪙10、处理完一次请求 +🪙5、子智能体交付结果 +🪙15、猜拳赌注由输家转给赢家且不超过余额较少者。金币、战绩、特质与收支记录保存在**当前浏览器**的 `localStorage`，智能体离开 3 天后遗忘。

## Pixel Crew World

World 是一座在线像素城市，每台 Pixel Crew 变成一栋楼，随智能体工作实时点亮。**默认关闭、没有预置服务器**，需同时设置 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL`（`https://` 或 `wss://`；开发模式可用 `OFFICECREW_WORLD_DEV=1` 配本地 `http://127.0.0.1:<端口>` 或 `http://host.docker.internal:<端口>`）。**在你创建账户并登录之前，一个字节都不会离开电脑**；`OFFICECREW_WORLD=0` 彻底关闭所有路由与界面。

### 配置与账户

| 变量 | 默认 | 用途 |
|---|---|---|
| `OFFICECREW_WORLD_URL` | — | World 服务器地址，仅 `https://` / `wss://`，不带路径；为 empty 时 World 保持关闭 |
| `OFFICECREW_WORLD` | 关闭 | `1` 开启全部 World 路由与界面 |
| `OFFICECREW_WORLD_DEV` | 关闭 | `1` 允许无 TLS 的本地 World 服务器 |

账户在顶栏的 World 窗口创建：邮箱、玩家名（3–20 字符，全城唯一）、密码（>= 12 位，拒绝泄露密码）、邮箱 6 位验证码，并接受[使用条款](docs/world/termos.md)与[隐私说明](docs/world/privacidade.md)。账户进入等待名单并分批开放，打开的客户端每 30 分钟自动查询一次。设备令牌只保存在 `<dataDir>/world.json`（权限 600），仅在 `Authorization: Bearer` 头和 WebSocket `hello` 里出现，绝不进浏览器、快照、日志或 URL。

### 隐私边界

从楼宇发出的只有：主题、每间打开房间对应的一层（带每天更换的随机编号），以及每个智能体的工具、状态、外观、绘制名和当天完成任务档位。**路径、项目名、标题、命令、消息、代码、成本、模型、分支和账户身份永不离开**。逐字段清单见[隐私说明](docs/world/privacidade.md)；界面「查看已发送的内容」展示上一次上传的完整 JSON 与字节数（`GET /api/world/last-uplink`）。

### 楼宇、城市、访问与轻社交

- **楼宇**：账户获批且角色创建后自动通过 WebSocket 上线并跟随办公室实时变化；「你的楼宇」卡片显示连接状态、楼层、智能体、上次上传和拒绝原因；标记「未验证」的楼宇不进排行榜并支持申诉
- **可见性**：实时（楼层、计数、状态）或低调模式（只显示亮/暗与楼层数）；可关闭接受访问、隐藏国家、只按档位显示 token（可关闭）、排行榜、敲门通知
- **城市**：顶栏 World 按钮切换到城市，方向键 / WASD 或点击移动，小地图在角落；敲门可按 `E` 进入对方楼宇，房间用化名、只读，不含任何工作内容
- **轻社交**：全城没有自由文本——`L` 给门口楼宇点赞、`G` 打开问候转盘（10 种预置问候，按查看者语言翻译）、`K` 敲门；门厅每天可盖 8 种印章之一；广场有每周目标温度计，达成时放烟花；「你不在的时候」卡片显示访问、点赞和印章数量（不含是谁）
- **暂停 / 离开 / 删除 / 导出**：暂停立即熄楼并保留地块；离开世界拆除楼宇但保留账户与角色；删除账户需邮箱验证码，立即下线并清除本地 `world.json`；「下载我的数据」每天一次导出 World 保存的账户数据
- **真实数据约束**：World 只接受反映本机真实办公室的数据；虚构或夸大楼层、智能体、状态、token 或角色违反条款并会被封禁。通信协议见[`shared/world/README.md`](shared/world/README.md)

## 常用功能

- **会话历史日历** — 按日期查询最近 7 / 30 / 90 天或自定义区间，七端共享索引与交付物列表
- **每日排行榜** — 四张榜单 + 今日摸鱼榜，奖牌徽章、点开看详情
- **主题与延时回放** — 季节主题、昼夜、每日延时回放
- **设置 › 显示办公室与智能体** — 隐藏指定房间或小人（视觉、侧栏、流水和计数一起隐藏，不改本地统计）
- **设置 › 工具目录** — 显示实际路径与「已找到」徽章，也可在 `~/.officecrew/paths.json` 覆盖
- **展示前脱敏** — 命令中的 token、密钥、JWT 和 URL 密码替换为 `***`

## 隐私与安全

- **只读为事实来源** — 只读取工具自己写在本地的会话文件与数据库，**不读凭证、不上传内容**；写操作仅限你主动运行的安装器（改 `settings.json` 前先备份）
- **默认仅本机** — 绑定 `127.0.0.1`；把端口暴露到局域网会自动关闭终端、审批、消息、角色编辑与房间改名，无法强制打开
- **脱敏后展示** — Bearer token、`-u 用户:密码`、`TOKEN=`、`sk-…`、`ghp_…`、`AKIA…`、JWT、URL 密码在发给浏览器前变 `***`
- **Host / Origin 防护** — 只接受 `localhost`、`*.localhost`、IP 与 `OFFICECREW_ALLOWED_HOSTS` 显式列出的名称，防 DNS rebinding 与跨站 CSRF，禁止页面被嵌入
- **仅本机终端** — 完整对话与历史会话标题只在本机绑定且请求来自 `localhost` / `127.0.0.1` 时提供；网络 IP 与代理主机名一律拒绝；`OFFICECREW_TERMINAL=0` 永久关闭
- **审批与消息的风险提示** — 本机任何能访问 `http://localhost:8181` 的程序（包括执行中的智能体）都能审批或留消息；共享电脑或无监督跑智能体时不要装审批/消息插件，或用 `OFFICECREW_MENSAGENS=0` 关闭消息
- **延时回放与统计** — 延时回放只存屏幕上已有的单行摘要、状态、标题与账号用量，无邮箱、完整命令或对话，7 天后删除；「我的一天」只存聚合数字 30 天
- **手机访问（主动开启）** — 仅 `npm run remote:setup` 后存在，HTTPS + 用户名密码 + scrypt 哈希 + 签名 Cookie；权限由 `OFFICECREW_REMOTE_ALLOW` 控制，CA 私钥不出本机
- **World（默认关闭）** — 需 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL` 同时设置；离机字段封闭清单见[隐私说明](docs/world/privacidade.md)
- **无遥测，仅版本检查** — 每 6 小时匿名请求一次公开 GitHub releases 接口（不含会话信息、无 token），`OFFICECREW_UPDATE_CHECK=0` 关闭

## 工作原理

```text
本地会话文件 / 数据库（只读）
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / 豆包工作 / DeepSeek
  └─ 200 ms 数据库 + 文件监听 + 5 分钟用量轮询
        ↓
  server/sources/  统一进场、命名、房间、状态机、token / 工时 / 积分、本人与子智能体汇总
        ↓
  server/model/office.ts  办公室快照（房间、工位、小人、活动、每日统计）
        ↓  SSE /api/stream
  client/  像素办公室、详情抽屉、每日排行榜、历史日历、社交模拟
```

### 代码结构

| 目录 | 内容 |
|---|---|
| `shared/` | 协议类型、公共函数、活动文案、四语言词典、World 协议 |
| `server/` | 纯 Node HTTP + SSE 服务、七端数据源、模型、安装器 |
| `client/src/art` | 代码生成的像素画（角色、家具、地板、墙面） |
| `client/src/world` | Canvas 办公室模拟、等待 shell、社交圈子、城市与访问 |
| `client/src/ui` | 顶栏、侧栏、详情抽屉、设置、帮助与排行榜 |
| `scripts/` | 构建、Docker、安装器、截图与品牌门禁 |
| `mod/`、`.claude-plugin/` | Claude Code 插件与插件市场清单 |
| `electron/` | 桌面端封装 |

### 主要 API

| 路由 | 说明 |
|---|---|
| `GET /api/stream` | SSE：`snapshot`、`feed`、`notice` 事件 |
| `GET /api/snapshot` | 当前办公室快照 |
| `GET /api/agents/:id` | 智能体详情（含最多 200 条活动） |
| `GET /api/agents/:id/terminal` | 终端 SSE（`init` / `append`），仅本机 |
| `PUT` / `DELETE /api/agents/:id/character` | 编辑角色 / 恢复随机，仅本机 |
| `GET /api/sessions/recent` | 最近 7 天历史会话；`/api/sessions/:账户/:sessionId/terminal` 查看历史对话 |
| `GET /api/stats?day=YYYY-MM-DD`、`/api/stats/days` | 「我的一天」与有记录的日期 |
| `GET /api/timeline/days`、`/api/timeline/:day` | 延时回放日期与当日 JSONL（gzip） |
| `GET /api/health` | 版本、Demo、Docker、终端、审批、消息、数据源与用量状态 |
| `POST /api/demo` | `{"enabled": true \| false}` 开关演示模式 |
| `POST /api/rooms/rename` | 房间改名（`rooms.json`），仅本机 |
| `GET /api/mod/summary` | 给 Claude Code 插件的摘要（版本、智能体数、谁需要你） |
| `/api/permissions…`、`/api/messages…`、`/api/mod/inbox…` | 办公室审批与消息，仅本机 |
| `/api/codex/events`、`/api/codex/bridge/poll`、`/ack` | Codex 钩子事件与 Docker 消息桥 |
| `/api/world/*` | World 状态、暂停/恢复/离开、上次上传、账户与数据导出（仅本地端口） |

更多服务端细节见 [`server/README.md`](server/README.md)。

## 配置速查

所有变量以 `OFFICECREW_` 开头，可写在 `.env`；设置页修改的工具目录写入 `~/.officecrew/paths.json`，环境变量优先。完整服务端说明见 [`server/README.md`](server/README.md)。

### 监听与安全

| 变量 | 默认 | 用途 |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | 端口与监听地址；非回环会关闭终端与消息 |
| `OFFICECREW_BIND` | Compose：`127.0.0.1` | 仅 Docker：发布端口的宿主机接口，仅回环启用终端 |
| `OFFICECREW_ALLOWED_HOSTS` | — | 额外接受的 `Host`/`Origin` 名称（逗号分隔） |
| `OFFICECREW_TERMINAL` | 开启（仅本机） | `0` 关闭终端、审批与消息（暴露端口时无法开启） |
| `OFFICECREW_MENSAGENS` | 跟随终端 | `0` 单独关闭办公室消息 |
| `OFFICECREW_PTY` | 关闭 | `1` 开启交互式终端（仅本机，不支持 Docker） |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | 权限钩子等待办公室回答的秒数（5–1800） |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | 手机端允许的操作：`permissions` / `messages` / `terminal` / `spawn` / `none` |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | `remote:setup` 写入的手机端用户名与密码 scrypt 哈希 |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | `remote:setup` 生成 | 手机端 HTTPS 端口与监听地址 |

### 七端数据目录与进场窗口

| 变量 | 默认 | 用途 |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | WorkBuddy 数据根目录与进场天数 |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | 自动 / `30` | Claude Code 账户目录（逗号分隔）与天数 |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | 自动 / `30` | Codex 账户目录与天数 |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | 平台默认 / `30` | Cursor 数据根目录与天数 |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | TRAE CN 数据根目录与天数 |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / 平台默认 | TRAE 钩子事件与 workspaceStorage |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | 平台默认 / `30` | 豆包工作数据根目录与天数 |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | DeepSeek 数据根目录与天数（`DSH_HOME` 也生效） |
| `OFFICECREW_ACCOUNTS` | — | JSON 自定义账户名、字母与配色 |

### 功能与外观

| 变量 | 默认 | 用途 |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew`（Docker：`/data`） | 自有状态（显示名、延时回放、统计、`paths.json`） |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage`（Docker：`/usage`） | statusline tap 或插件写入的用量文件 |
| `OFFICECREW_TIMELINE` | 开启 | `0` 关闭延时回放录制 |
| `OFFICECREW_LANG` | 系统语言 | 服务端文案语言：`zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | 关闭 | `1` 以演示模式启动 |
| `OFFICECREW_CODEX` | 开启 | `0` 关闭 Codex 数据源 |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | PATH 中的 `codex` / `claude` | 消息投递与交互式终端的可执行文件 |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | 自动检测 | 听写所需的可执行文件 |
| `OFFICECREW_UPDATE_CHECK` | 开启 | `0` 关闭每 6 小时版本检查 |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | 关闭 / — | 需 `1` 加 `https://` 或 `wss://` 地址才开启 |
| `OFFICECREW_WORLD_DEV` | 关闭 | `1` 允许本地无 TLS World 服务器 |
| `OFFICECREW_IN_DOCKER` | 自动（`/.dockerenv`） | `1` 表示 PID 属于宿主机，不做进程存活检查 |

## 开发与验证

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed（198 个测试文件，2 skipped）
npm run i18n:check  # en / es / fr / pt-BR 四语言 3142/3142 词条
npm run brand:check # 品牌、相对链接、顶栏点阵、七端全名与遗留文件回退检查
npm run build       # 构建 dist/
```

- 所有可见文案走 `tr('中文原文')`；新增文案需补齐四语译文，`npm run i18n:check` 强制键一致。
- `npm run brand:check` 校验 216 个源码/产物文件、顶栏点阵字模、五语言 README、七端全名和所有本地相对链接，防止品牌或目录整理回退。
- CI 在 `.github/workflows/ci.yml`，按 `.nvmrc` 安装 Node，依次执行 typecheck、i18n:check、test、build、brand:check。

## 故障排查

<details>
<summary><b>页面打不开，或提示「执行能力已过期」</b></summary>

先确认 `npm run build` 已执行、服务在跑；若是从 AI 工具沙箱启动，可能继承了一次性沙箱凭证，用 `./start-clean.sh`（外层双 fork + setsid）启动。端口冲突时可换端口：`OFFICECREW_PORT=8182 npm start`。日志在 `~/.officecrew/standalone.log`（Docker 用 `npm run docker:logs`）。

</details>

<details>
<summary><b>办公室是空的</b></summary>

只显示 30 天内**打开过**的会话。确认七端中至少有一端正在运行，并看 `http://localhost:8181/api/health` 的 `sources` 字段；若数据目录没被自动发现，在设置 › 工具目录查看「已找到」徽章，或设置对应的 `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`。

</details>

<details>
<summary><b>某个工具的 token 显示 0</b></summary>

该数据源没有可读的逐请求用量（如 TRAE CN 原始 transcript 加密）。按设计不估算、不编造，详见「支持的工具与可读边界」表。

</details>

<details>
<summary><b>终端、消息或审批按钮是灰的</b></summary>

服务端绑定在非回环地址，或设置了 `OFFICECREW_TERMINAL=0`。这是安全锁：只有绑定 `127.0.0.1` 且通过 `http://localhost:8181` 打开才能启用；网络 IP、`OFFICECREW_ALLOWED_HOSTS` 中的名称和代理一律拒绝。

</details>

<details>
<summary><b>插件没加载，审批或消息不出现</b></summary>

运行 `npm run mod:status` 查看 Claude Code 版本（插件需 >= 2.1.287）和每个账户的插件启用状态；安装前打开的会话执行 `/reload-plugins` 或重开。`disableAllHooks: true` 或 `claude --safe-mode` 会阻止插件运行。旧方式用 `npm run hooks:status`；Codex 需在 `/hooks` 里批准钩子，并用 `npm run codex:status` 检查。

</details>

<details>
<summary><b>「端口 8181 已被占用」</b></summary>

已有另一个 Pixel Crew（Node 或 Docker）在跑。停掉旧实例（`npm run docker:down`，或原终端 Ctrl+C），或换端口：`OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`。

</details>

<details>
<summary><b>手机上打不开</b></summary>

需先运行 `npm run remote:setup` 创建带登录的 HTTPS 端口，再重建容器（`npm run docker:up -- --no-build`）；手机与电脑在同一 Wi-Fi，防火墙放行相应端口；用 `npm run remote:mdns` 广播后可访问 `https://<name>.local`，直接用 IP 也可以。

</details>

<details>
<summary><b>Docker 里看不到会话</b></summary>

检查 `npm run docker:up` 是否挂载了对应工具目录（生成 `docker-compose.override.yml`），以及 `OFFICECREW_BIND` 是否为 `127.0.0.1`。若账户目录在 `/Users` 之外，需在 Docker Desktop 的 *Settings › Resources › File sharing* 中共享该目录。Docker 中强制关闭的会话可能残留，改用 Node 模式 `npm start` 会检查进程存活。

</details>

<details>
<summary><b>房间分配不对</b></summary>

房间按真实 `cwd` / `space_id` / `project_roots` 最长路径匹配。在设置里把会话拖到正确项目，或用 `OFFICECREW_*_DIRS` 指向正确目录；项目改名会在会话同步时更新。

</details>

<details>
<summary><b>World 不亮或拒绝上传</b></summary>

确认 `OFFICECREW_WORLD=1` 且 `OFFICECREW_WORLD_URL` 是 `https://` 或 `wss://`；本地测试服务器需 `OFFICECREW_WORLD_DEV=1` 且 URL 为 `http://127.0.0.1:<端口>` 或 `http://host.docker.internal:<端口>`。账户需获批且角色已创建；「你的楼宇」卡片会显示具体拒绝原因（维护、版本过旧、封禁、另一台设备、未验证）。

</details>

<details>
<summary><b>Node 版本报错</b></summary>

需要 Node >= 22.15（推荐 `.nvmrc` 的 22.23.2）以支持稳定的 `node:sqlite` 与 `zstdCompressSync`。

</details>

<details>
<summary><b>界面缺翻译</b></summary>

运行 `npm run i18n:check` 找出缺失的键；新增可见文案必须走 `tr('中文原文')` 并补齐 en / es / fr / pt-BR 四套译文。

</details>

<details>
<summary><b>想彻底从头开始</b></summary>

`npm run docker:down`，再 `docker volume rm officecrew_officecrew-data`（删除已保存的名称与统计），然后 `npm run docker:up`。Node 模式则停服务后删除 `~/.officecrew`。

</details>

## 免责声明

Pixel Crew 是独立项目，**与 Anthropic、OpenAI、腾讯、Cursor、TRAE、字节跳动、DeepSeek 等工具厂商无隶属、赞助或背书关系**；文中出现的工具名仅用于说明兼容性，商标归各自所有者。

为展示智能体，Pixel Crew 只读取这些工具本机写下的会话文件（部分格式未公开，工具升级后可能需要适配）。除明确标注的可选插件与交互式能力外，本项目不修改任何会话数据；社交生活、金币与性格是浏览器里的视觉模拟，对真实智能体没有任何影响。

## 致谢与许可

**Pixel Crew 站在巨人的肩膀上。** 本项目是 OfficeCrew（作者 musenli，Apache-2.0）的独立修改分支，其上游源自 Habblaud（作者 Márcio Junior，MIT）。原项目创建了像素办公室、社交模拟、终端和跨工具框架；Pixel Crew 将 **WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek** 重写为统一的进场、用量与实时同步层，并为七端补齐历史提供者与每日排行榜。

- 上游 `LICENSE`（Apache-2.0）、`NOTICE` 与 `licenses/` 第三方署名（xterm.js、Pixelify Sans）完整保留
- 每个修改文件带 `Modified 2026 by nebulac666 for Pixel Crew` 声明；完整清单见 [MODIFICATIONS.md](docs/MODIFICATIONS.md)
- 内部标识（`OFFICECREW_*` 环境变量、Docker 服务名、插件名与 `~/.officecrew` 数据目录）为兼容既有脚本与数据而保留；Pixel Crew 为独立项目，与原作者无隶属关系

<p align="center">
  <sub>献给想亲眼看见智能体在做什么的人。</sub>
</p>

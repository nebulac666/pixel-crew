<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew 标志：像素风办公楼" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <b>WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作与 DeepSeek 智能体的实时像素办公室。</b><br />
  每个真实项目变成一间办公室，每个智能体变成有名字的像素小人，实时显示它正在做什么。
</p>

<p align="center"><b>简体中文</b> · <a href="docs/readme/README.en.md">English</a> · <a href="docs/readme/README.pt-BR.md">Português</a> · <a href="docs/readme/README.es.md">Español</a> · <a href="docs/readme/README.fr.md">Français</a></p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-ready-2496ed?logo=docker&logoColor=white" />
  <img alt="零运行时依赖" src="https://img.shields.io/badge/runtime%20dependencies-0-f08a3c" />
  <img alt="七端统一" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <span style="display:inline-block;border-radius:3px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;font-size:11px;line-height:20px;vertical-align:middle;white-space:nowrap"><span style="display:inline-block;padding:0 6px;background-color:#555;color:#fff">interface</span><span style="display:inline-block;padding:0 6px;background-color:#4aa8e8;color:#fff">ZH · EN · ES · FR · PT</span></span>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" width="860" alt="Pixel Crew 办公室总览：PixelCrew 顶栏、左侧房间与智能体列表、按真实项目分配的小人" style="max-width:100%;height:auto;border-radius:6px" />
</p>

<p align="center">
  <img src="docs/screenshots/office.gif" width="860" alt="Pixel Crew 办公室动画：小人敲键盘、带 SUB 标记的子智能体、显示实时工具调用的对话气泡" style="max-width:100%;height:auto;border-radius:6px" />
</p>

---

你同时在 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 里开好几个项目、派出子智能体、丢下几条正在跑的命令……然后就分不清谁在干活了。**Pixel Crew** 把这一切变成一眼就能看懂的办公室：谁在敲键盘，谁举手**等你拍板**，谁交付完就走了，谁在等下一条指令时去喝了杯咖啡——以及今天的 token、工时和积分都花在哪儿了。

七端遵循**同一套规则**：30 天进场窗口、按真实 `cwd` 分房、token 含缓存命中、工时按真实活动间隔计算、房间汇总覆盖该项目全部历史会话。涉及工具时一律逐一写全七个名字。见[账户、用量与统一口径](#账户用量与统一口径)。

当两个或更多智能体闲下来时，办公室还会有**社交生活**：每个小人都有自己的性格，会一起在休息室看球、打游戏和乒乓球、在厨房八卦、对着镜子整理、用石头剪刀布赌虚拟金币。见[社交生活](#社交生活)。

一切都在本机运行，只读取这些工具自己写下的本地会话文件或数据库，不读凭据、不做外部调用（可选的 6 小时版本检查，以及默认关闭的 World 和手机访问除外）。

## 目录

- [办公室长什么样](#办公室长什么样)
- [安装](#安装)
- [如何使用](#如何使用)
- [账户、用量与统一口径](#账户用量与统一口径)
- [配置](#配置)
- [Pixel Crew World](#pixel-crew-world)
- [工作原理](#工作原理)
- [隐私与安全](#隐私与安全)
- [开发](#开发)
- [故障排查](#故障排查)
- [免责声明](#免责声明)
- [致谢与许可](#致谢与许可)
- [社交生活](#社交生活)

## 办公室长什么样

**总览。** 楼里有带电梯的大堂、厨房、洗手间和休息室；每个有开放会话的项目沿走廊分到一间房。顶栏是计数器和各账号用量，左侧是房间与智能体列表，底部是全办公室的动态流。

![Pixel Crew 总览：带大堂、厨房、洗手间、休息室和项目房间的办公楼；左侧房间与智能体列表，顶栏账号用量，底部动态流](docs/screenshots/overview.png)

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/agent-details.png" alt="Pixel Crew 智能体详情抽屉：当前活动、任务、子智能体、时间线与社交生活" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="docs/screenshots/night.png" alt="夜晚的 Pixel Crew 办公室：路灯与台灯亮起，房间灯火通明" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>智能体详情：</b>当前活动、带进度的任务、子智能体、时间线与统计。</td>
    <td><b>昼夜变化：</b>窗外天空与室内灯光跟随本地时间。</td>
  </tr>
</table>

<table>
  <tr>
    <td width="42%"><img src="docs/screenshots/collab.png" alt="Pixel Crew 中带 SUB 徽章的子智能体在主智能体所在项目房间工作" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="58%">
      <b>协作看得见。</b>子智能体是自带名字和 <code>SUB</code> 徽章的同事：坐电梯进来，在项目房间里干活，完成后走到调用它的主智能体面前交付结果（📦），再离开。<br /><br />
      <b>需要你。</b>当智能体在终端里等待权限或回答时，它会冲回工位举手，带闪烁提醒，并弹出屏幕通知（可选声音和浏览器通知）。你可以当场批准、答复或下达下一条指令。
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="58%">
      <b>等待 shell。</b>智能体结束一轮对话但仍有命令在跑（测试、构建、部署…）时不会走开：它留在工位，头顶翻转的沙漏配上显示进度和耗时的对话气泡。等待还带点喜剧效果：先一边看终端一边吃爆米花；3 分钟后抱臂转椅子；10 分钟后结蜘蛛网；25 分钟后打起瞌睡。命令结束时它站起来撒彩带庆祝——失败的话头顶会飘一朵雨云。侧栏列表和详情里都有计时器显示命令已跑多久。
    </td>
    <td width="42%"><img src="docs/screenshots/shell-wait.png" alt="等待 shell 的智能体在工位吃爆米花，头顶沙漏与「运行测试套件 · 1 分钟」气泡" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

**灯灭了。** 当你关闭某个项目的最后一个会话，最后一个小人会走到开关前关灯、坐电梯离开，房间随之拆掉，变成花园，直到有新项目进来。如果花园恰好夹在两间房中间，最远的房间会搬过来补位：空位上重新布置、大家走过去，旧址熄灯拆掉。这样楼里不会有空洞，也会自动收缩。

| 1. 房间搭好，灯还没亮 | 2. 有人开灯，大家开工 | 3. 最后一人离开并关灯 | 4. 地块变成花园 |
| --- | --- | --- | --- |
| <img src="docs/screenshots/lifecycle-1.png" alt="房间搭好、家具逐件出现，灯还没亮" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="docs/screenshots/lifecycle-2.png" alt="灯亮，多位智能体在工位工作" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="docs/screenshots/lifecycle-3.png" alt="最后一人离开并关灯，家具还在" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="docs/screenshots/lifecycle-4.png" alt="房间拆除后地块变成花园" style="max-width:100%;height:auto;border-radius:6px" /> |

<table>
  <tr>
    <td width="34%"><img src="docs/screenshots/mobile.png" alt="手机上的 Pixel Crew：顶栏保留账号用量，房间列表与详情适配小屏" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td>
      <b>手机上也能看。</b>界面适配小屏：账号用量留在顶栏，房间列表变成抽屉，详情从底部向上滑出。局域网访问见[在手机上打开](#在手机上打开可选)。
    </td>
  </tr>
</table>

> 以下画面均为 Pixel Crew 在演示模式（`?mock=1`）下的真实界面截图；项目、人物与账号均为虚构。

## 安装

### 环境要求

- **Node.js >= 22.15** 与 **npm**（推荐 `.nvmrc` 中的 22.23.2；`node:sqlite` 与 `zstdCompressSync` 需要 22.15+；Docker 镜像已用 Node 24）
- macOS / Linux / Windows，本机至少使用 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 中的一种
- **零运行时依赖**：服务端只用 Node 内置模块
- 若要用容器运行，需要 Docker Desktop（或带 Compose v2 的 Docker Engine）

### 1. 获取项目

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
```

> `npm install` 只下载构建工具（Vite、TypeScript、tsx…）。Pixel Crew 服务端没有运行时依赖，只用 Node 内置模块。

### 2. 启动 Pixel Crew

| 方式 | 命令 | 适用场景 |
| --- | --- | --- |
| 沙箱环境启动 | `./start-clean.sh` | 清除 `NODE_OPTIONS` 与一次性沙箱凭据，让 Node 访问真实文件系统 |
| 常规启动 | `npm start` | 已构建、无沙箱注入 |
| 开发模式 | `npm run dev` | 源码变动自动重启（服务端 + Vite 热重载） |
| Docker（推荐常驻） | `npm run docker:up` | 自动检测账号，只读挂载所需目录，随 Docker 自启；`npm run docker:down` 停止，`npm run docker:logs` 看日志 |
| 演示模式 | `OFFICECREW_DEMO=1 npm run dev` | 真实会话为空时用虚构数据预览 |
| 桌面端（实验） | `npm run electron:dev` | Electron 封装；打包命令见 `package.json` |

打开 **<http://localhost:8181>**。

在带沙箱的 AI 工具里启动时，用 `./start-clean.sh` 清除 `NODE_OPTIONS` 与一次性沙箱凭据；想让它**脱离终端常驻**，由外层双 fork + setsid 包裹启动——`start-clean.sh` 本身只清理环境并 `exec` 服务端；与上游不同，它把 `OFFICECREW_TERMINAL` 设为 `1`（终端开启），同时固定 `OFFICECREW_WORLD=0`、`OFFICECREW_MENSAGENS=0`、`OFFICECREW_PTY=0`、`OFFICECREW_UPDATE_CHECK=0`。

现在在任意一种工具里打开项目，就能看到小人坐电梯进来。🎉

**桌面端（实验，免装 Node）。** 桌面版把内置服务器和前端产物一起打进 App，双击即开；默认只监听 `127.0.0.1:8181`，`OFFICECREW_TERMINAL=1`（终端与审批在仅本机时可用），并关闭发消息、交互式终端（打包内没有 `node-pty`）、World、版本检查与演示模式；「显示会话历史」默认关闭，可在 **设置 › 提醒 › 显示会话历史** 打开，已结束会话按原始输出回放。

```bash
npm run electron:dev            # 开发调试：构建后打开桌面窗口
npm run electron:package        # 三个系统都打，按目录分开
npm run electron:package:mac    # 只打 macOS arm64
npm run electron:package:win    # 只打 Windows x64
npm run electron:package:linux  # 只打 Linux x64
```

产物按系统分放：`release/mac/`（arm64 dmg、zip）、`release/win/`（x64 NSIS 向导安装程序）、`release/linux/`（x64 AppImage）。macOS 首次运行若被拦截，右键选「打开」；Windows 与 Linux 的包可在这台 Mac 上打出来，但安装包本身尚未在对应系统实测。

### 3. 在 Claude Code 中安装 Pixel Crew 插件（可选，用于实时审批与消息）

七端**什么都不装也能看**。这个可选插件运行在 Claude Code 会话内部，通过 `claude plugin` 从本目录安装到每个账号：

```bash
npm run mod:install                        # 安装 mod 以及权限、消息插件
npm run mod:install -- --sem-permissoes    # 不从办公室处理权限审批与提问
npm run mod:install -- --sem-mensagens     # 不从办公室向智能体发送消息
```

装好后：

- 每个账号的 **5 小时 / 每周套餐用量**实时显示（与[账户、用量与统一口径](#账户用量与统一口径)里的统一 token / 工时 / 积分并列）
- 终端会在**别的会话需要你**时显示一行提示（权限或提问）
- Claude Code 中可用 **`/officecrew`** 命令
- 通过 `officecrew-permissoes` 插件，可**在办公室批准或拒绝权限请求**（"Do you want to…"）并**回答智能体的问题**（见[在办公室答复](#在办公室答复)）
- 通过 `officecrew-mensagens` 插件，可**在办公室给智能体发消息**，就像在它的终端里输入一样（见[发送消息](#发送消息)）

需要 **Claude Code 2.1.287 或更新**（`claude --version`）。插件以你的权限在每个会话内运行，只访问 [`mod/README.md`](mod/README.md) 列出的内容；`claude plugin validate mod/officecrew` 可不运行就查看它处理的事件与调用。已打开的会话用 `/reload-plugins` 加载（或重开）。如果账号原来用旧方式，`mod:install` 会带备份移除旧 tap 和 hook。用 `npm run mod:status` 检查，`npm run mod:uninstall` 撤销。

> 插件从本目录加载。移动目录后需要重新运行 `npm run mod:install`。

<details>
<summary><b>Claude Code 低于 2.1.287：旧方式</b></summary>

没有 mod 时，实时用量与办公室答复来自两个安装脚本，它们修改每个账号的 `settings.json`（先备份）：

```bash
npm run usage:install    # 在每个账号的 statusline 前加一个 tap，采集 5h / 周套餐用量
npm run hooks:install    # 增加 PermissionRequest hook，用于从办公室答复权限
```

你的 statusline 外观不变。撤销：`npm run usage:uninstall`、`npm run hooks:uninstall`。两者都指向本目录，移动目录后要重跑。升级 Claude Code 后建议切到 mod：`mod:install` 会移除旧 tap 与 hook（带备份），避免重复采集或重复答复。

</details>

### 4. Codex 接入办公室（可选）

如果你也用 OpenAI 的 **Codex**（CLI 或桌面应用），它的会话会进入同一个办公室：每个项目一间房（与 Claude Code 同时打开同一项目时是同一间），每个会话一个带 **CODEX** 标签的小人。Pixel Crew 自动查找 `~/.codex`、`CODEX_HOME` 或 `~/.codex*`，读取对话，不用装任何东西。要看 Codex **实时**状态（此刻在做什么、谁需要你）并从办公室批准命令，安装 hooks：

```bash
npm run codex:install      # 在 ~/.codex/hooks.json 增加 Pixel Crew hooks（先备份，保留其他 hook）
npm run codex:status       # 检查状态
```

然后**在 Codex 里打开 `/hooks` 批准 Pixel Crew 的 hooks**：Codex 只运行你批准过的新 hook（Pixel Crew 不会代你写入批准）。在 Docker 中运行时，若要向 Codex 会话发消息，还需在 Mac 上保持 `npm run codex:bridge` 运行（见 [Codex](#codex)）。

### 在手机上打开（可选）

默认只接受本机连接。想在同一 Wi-Fi 下用手机打开，最简单的方式是带登录与 HTTPS 的第二端口：

```bash
npm run remote:setup             # 生成本地 CA、服务端证书、用户名与 scrypt 密码哈希写入 .env
npm run remote:mdns              # 在网络上广播 https://<名称>.local（可选）
npm run docker:up -- --no-build  # 重建容器以发布新端口（Docker）
npm run remote:setup -- --off    # 关闭手机端口
```

> ⚠️ 若仅用 `OFFICECREW_BIND=0.0.0.0` 把主端口暴露到局域网，同一网络里的任何设备都能看到智能体活动（命令、文件、会话标题），请仅在可信网络使用；端口对外时终端（以及审批、发消息）会自动关闭。恢复：删除 `.env` 并重新执行 `npm run docker:up -- --no-build`。

**带登录与 HTTPS 的手机端口。** 不暴露主端口，而是开第二个带用户名、密码和 HTTPS 的端口：8181 仍只在本机（hooks、插件、浏览器照常免登录）；远程端口面向网络，每个请求都要登录。区分两者的是连接到达的端口，绝不是 `Host` 头。没运行 `remote:setup` 之前，这个端口根本不存在。

`remote:setup` 只把密码的 **scrypt 哈希**写进 `.env`，在 `~/.officecrew/remote-tls` 生成本地 CA 与服务端证书，并通过 mDNS（macOS 用 LaunchAgent、Linux 用 systemd）广播 `<名称>.local`。手机打开 `https://<名称>.local`（若 443 被占用则加 `:4748`），首次访问接受警告、点 **安装 Pixel Crew 证书**并信任（iPhone：设置 › 已下载的描述文件 › 安装，然后设置 › 通用 › 关于 › 证书信任设置；Android：安全 › 加密与凭据 › 安装证书 › CA 证书），核对安装时显示的指纹。

- **受限 CA**：只签发 `localhost`、`.local` 名称、你自己的地址和内网 IP。即使私钥泄露，信任它的手机也会拒绝其他任何站点；更换本机地址会生成新 CA（需在手机上重装证书）。CA 私钥不进容器。
- **自有域名**（如 `meuclaude.home`）：会写进证书，但手机需路由器 DNS 指向电脑 IP 才能找到；`<名称>.local` 无需配置。
- **手机能做什么**：默认批准/拒绝权限请求。`OFFICECREW_REMOTE_ALLOW` 接受 `permissions`、`messages`、`terminal`、`spawn`（逗号分隔）或 `none`（只读）；交互式终端在手机上永远不可用。
- **交付箱**（手机且允许 `terminal`）：顶栏的盒子按钮列出每个智能体完成的工作，含摘要和可点开的附件（截图、PDF、发来的文件）。
- **新智能体（+ 按钮）**：在电脑上后台启动 Claude Code 会话（`claude --bg`，在选定目录），进入办公室并接收消息与权限请求。在尚未信任的目录里会打开 Claude 应用的新会话页面并填好内容，按 Enter 即可。**默认关闭**：需要 `OFFICECREW_PTY=1`（与[交互式终端](#交互式终端默认关闭)同一个开关；Docker 中写进 `.env` 并保持 `npm run codex:bridge` 运行），且手机端 `OFFICECREW_REMOTE_ALLOW` 含 `spawn`。
- **语音听写**（新智能体与消息框）：需要 `whisper-cli` 与 `ffmpeg`（`brew install whisper-cpp ffmpeg`）以及 `~/.local/share/whisper/` 下的多语言模型（`ggml-small.bin` 比 `ggml-base.bin` 更准，`.en` 版只懂英语）。缺少时不会出现听写按钮，语音不离开本机。`OFFICECREW_WHISPER_BIN`、`OFFICECREW_FFMPEG_BIN`、`OFFICECREW_WHISPER_MODEL`、`OFFICECREW_DICTATION_LANGS`（默认 `pt,en`）可调。
- **不在家（Tailscale）**：电脑和手机都装 Tailscale 后，`tailscale serve --bg --https=443 https+insecure://127.0.0.1:443` 只对你的设备发布带登录的远程端口，并给出有效证书 `https://<电脑>.<tailnet>.ts.net`；把该名字加入 `OFFICECREW_ALLOWED_HOSTS`。务必指向远程端口，绝不要指向无登录的 8181。
- **会话**：30 天；改密码（重跑 setup）会结束所有会话，设置 › 手机访问 › 退出登录只结束当前设备。连续 5 次密码错误后，每次新尝试等待 1 秒到 5 分钟。
- **IP 变了？** `docker:up` 在新 IP 缺失或证书距到期不足 30 天时用同一个 CA 重签服务端证书（手机继续信任），服务端不重启即可换证。
- **关闭**：`npm run remote:setup -- --off` 然后 `npm run docker:up`。

没有 HTTPS 时远程端口不会启动；`OFFICECREW_REMOTE_INSECURE_HTTP=1` 可强制明文 HTTP（密码和 cookie 在网络上明文传输）。Node 模式下用 `OFFICECREW_REMOTE_PORT`、`OFFICECREW_REMOTE_HOST`（默认 `0.0.0.0:4748`）和 `OFFICECREW_REMOTE_TLS_DIR`（默认 `~/.officecrew/remote-tls/server`）。

### Docker 挂载了什么

`npm run docker:up` 在主机上检测账号并生成不入库的 `docker-compose.override.yml`，**只读挂载**会话与 transcript 目录：Claude Code 的 `sessions/` 与 `projects/`；Codex 的 `sessions/`、`archived_sessions/`、`thread-writer-locks/`；`~/.officecrew/usage/`。账号目录**绝不整体挂载**（里面有凭据与设置），Codex 的 `auth.json`、`config.toml`、shell 快照、日志与数据库也排除。容器以非特权用户运行，文件系统只读，`cap_drop: ALL` 且 `no-new-privileges`；账号元数据（字母、邮箱、组织）在主机上由 `docker:up` 读取后传给容器。**Docker 中仅启用 Claude Code 与 Codex 两个来源**；WorkBuddy、Cursor、TRAE CN、豆包工作、DeepSeek 需要直接访问本机文件，只在 Node 模式（`npm start` / `./start-clean.sh` / `npm run dev`）下接入（见[七端数据来源与差异](#七端数据来源与差异)）。

### 更新与卸载

顶栏「已连接」旁及 **设置 › 关于** 显示当前版本。每 6 小时检查一次本仓库的新版本（可用 `OFFICECREW_UPDATE_CHECK=0` 关闭），有新版本时显示绿色「有新版本」角标，并在关于页给出变更说明与「立即检查」。更新：

```bash
git pull
npm install
npm run build
npm run docker:up        # 或 npm start；使用 Claude Code 插件时再运行 npm run mod:install
```

卸载：

```bash
npm run mod:uninstall                       # 移除 mod、权限与消息插件及 marketplace
npm run codex:uninstall                     # 移除 Codex 中的 Pixel Crew hooks（保留其他 hooks）
npm run docker:down                         # 停止容器
docker volume rm officecrew_officecrew-data     # 删除容器数据（名称、房间、时间线与统计）
docker image rm officecrew:local              # 删除镜像
rm -rf ~/.officecrew                          # 删除本机数据（用量、名称、房间、时间线与统计）
```

最后删除项目目录——务必**先**运行 `mod:uninstall`，否则账号里的 Claude Code 会报 marketplace 缺失。用过旧方式的还要运行 `usage:uninstall`（恢复原 statusline）和 `hooks:uninstall`（移除权限 hook）。安装与卸载脚本会在各账号目录留下 `settings.json.officecrew-backup-<日期>` 备份，不再需要可自行删除。

## 如何使用

### 每个小人在做什么

| 状态 | 你看到的画面 |
| --- | --- |
| **工作中** | 坐在工位敲键盘。显示器与气泡显示活动：📖 阅读、✏️ 编辑、💻 终端、🧪 测试、🌐 搜索… |
| **需要你** | 冲回工位举手，带闪烁提醒：正在等权限或终端里的回答。 |
| **等待 shell** | 结束一轮但留下命令在跑（测试、构建、部署…），于是留在工位，头顶翻转沙漏、终端显示进度：先吃爆米花看；3 分钟后抱臂转椅子；10 分钟后结蜘蛛网；25 分钟后打瞌睡；命令结束撒彩带庆祝（失败则飘雨云）。超过 40 秒且周围有闲置同事时，可能带着沙漏去参加社交；命令一结束就跑回工位。 |
| **空闲** | 结束一轮后四处走动：去厨房喝咖啡、饮水机、洗手间、休息室沙发、豆袋上打电话、照镜子。周围有闲置同事时会加入社交；超过 10 分钟不动会打瞌睡，但可能被同事叫醒去玩。 |
| **子智能体完成** | 走到调用它的主智能体面前交付结果，然后坐电梯离开。 |
| **会话结束** | 离开；如果是房间里最后一个人，顺手关灯。 |

每个小人进场时**优先使用真实会话标题**作为显示名（上限 48 字符；在编辑器里手动选定名字后不再被覆盖，标题为空时才用随机中文姓名与外观，如晓雯、浩然、佳宁…），并带账号字母的彩色小标签（C、D…；Codex 为空心 CODEX 徽标）。连续 **8 小时**没有新聊天或任务的小人会离开，之后再聊或再跑任务时回来。固定命名与编辑外观见[编辑小人](#编辑小人)。

### 界面

- **七端统一**：WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 共用同一套 30 天进场、命名、房间分配、状态机、实时同步与会话历史日历。顶栏展示 **30 天 / 7 天 / 今天**的 token、工时与积分（积分目前仅 WorkBuddy），外加四个每日排行榜和今日摸鱼榜；房间汇总覆盖**该 `cwd` 下全部历史会话**（含已删除、已归档），详情拆分「本人 / 子智能体」。固定展示顺序：Codex → Claude Code → WorkBuddy → Cursor → TRAE CN → 豆包工作 → DeepSeek。
- **顶栏**：计数器（房间、智能体、工作中、子智能体、运行中的 shell、需要你）和**按账号的用量**卡片（显示 30 天 / 7 天 / 当天 token，WorkBuddy 另显示积分余量与 30 天 / 7 天 / 当天积分消耗；右上角只显示「X 分钟前刷新」）。shell 计数器只在有命令运行时出现，点击可跳到等待者。顶栏还带有**手动刷新**按钮（`POST /api/refresh`），用于立刻重新读取新增、改名或删除的会话与房间名。Logo 下方是连接状态与版本号，有新版本时变成「有新版本」角标（见[更新与卸载](#更新与卸载)）。
- **侧栏**：搜索、账号筛选、房间及其智能体与子智能体列表。
- **详情抽屉**：点击小人（楼里或列表里）查看活动、任务、子智能体、时间线与统计（工具、token、成本、改动行数、模型、分支）。
- **动态流**：全办公室最近的活动。
- **设置（⚙）**：名称、气泡、闲置走动幅度、昼夜循环、声音、浏览器通知、演示模式、**显示办公室与智能体**（隐藏指定房间或小人，不动本地统计）、**工具文件夹**（实际检测路径带「已找到」徽章，可在 `~/.officecrew/paths.json` 覆盖）与**关于**。**帮助（?）**：完整图例、快捷键，以及七端各自独立的使用说明章节（WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek）。
- **我的今天（📊）**：当天时间去向（见[我的今天与每日排行榜](#我的今天与每日排行榜)）。**延时回放**与**会话历史日历**（顶栏时钟）：见[每日延时回放](#每日延时回放)与[终端](#终端)。

**镜头**：拖动平移，滚轮缩放，双击小人跟随。

**快捷键**：`/` 搜索 · `F` 跟随选中 · `T` 终端 · `L` 延时回放 · `M` 我的今天 · `B` 每日看板 · `P` 下一个请求（权限或提问） · `O` 或 `0` 总览 · `Esc` 清除选中 · `[` 侧栏 · `]` 动态流 · 方向键/`WASD` 移动 · `+` `-` 缩放 · `?` 帮助。

### 办公室主题

在 **设置 › 外观 › 办公室主题** 选择：

- **自动**（默认）：按本地日历切换。春节主题自除夕至正月初六（预计算日期）；国庆节 10 月 1 日至 7 日；中秋节按预计算日期及前后各一天；万圣节 10 月 8 日至 31 日；圣诞节 11 月 1 日至 12 月 26 日；其余时间默认外观。重叠时按此处顺序优先。
- **无**：始终默认外观。
- **圣诞节**：花环、暖灯、带礼物的圣诞树、圣诞地毯、窗上积雪与圣诞帽。
- **万圣节**：南瓜、装饰幽灵、蜘蛛网、蝙蝠、紫灯、主题地毯与变装配饰。
- **中秋节**：红灯笼、月饼与窗外满月。
- **国庆节**：旗帜、红灯笼与节庆灯饰。
- **春节**：春联、鞭炮、福字剪纸与红金节庆灯。

切换即时生效并保存在当前浏览器，不影响小人的路径、活动和动画；昼夜循环仍是独立选项。

<img src="docs/screenshots/seasonal-christmas.png" alt="圣诞主题办公室：圣诞树、花环、彩灯、红地毯与戴圣诞帽的小人" style="max-width:100%;height:auto;border-radius:6px" /> · <img src="docs/screenshots/seasonal-halloween.png" alt="万圣节主题办公室：南瓜、幽灵、蜘蛛网、蝙蝠、紫灯与变装小人" style="max-width:100%;height:auto;border-radius:6px" />

### 语言

界面提供 **简体中文、English、Español、Français、Português**。简体中文是源语言；选择「自动」跟随浏览器语言（无匹配时回退简体中文），也可在 **设置 › 语言** 固定一种（保存在当前浏览器）。服务端生成的文本（活动、通知、终端、日志与安装脚本）跟随 `OFFICECREW_LANG`，未设置时跟随系统语言；浏览器使用 `zh-CN`、`zh-SG`、`zh-Hans` 时自动选简体中文。缺少译文的文本显示中文原文（四套译文由测试强制保持 3142/3142 词条齐备）。Pixel Crew World 的服务端邮件与协议文本目前使用英文。

### 昼夜与声音

办公室跟随**本地时间**：深夜与傍晚草坪和街道变暗发蓝，路灯、台灯、机器和亮着的显示器投出光晕，有人的房间亮灯（人走关灯依然生效），汽车开灯经过，花园里出现萤火虫。黎明（约 5–7 点）与黄昏（约 17–19 点）整体偏暖，白天阳光从窗户照进来在地板上拉出光带——中午短，傍晚长而泛橙。**设置 › 昼夜循环** 可选自动、始终白天或始终夜晚；测试某个时刻可在 URL 加 `?hora=21:30`。

**声音**默认关闭。在 **设置 › 声音** 打开后由浏览器本地合成（无音频文件），音量很轻：视野内房间里的敲键盘声、有人进出时的电梯「叮」、需要你时的铃声、任务完成的点击声、社交时的乒乓球与街机声。有总音量和各分类独立开关；标签页隐藏时只响铃声。

### 终端

点击智能体并选 **打开终端**，可像在原工具里一样看会话对话：提示词、回复、每次工具调用（含命令或 diff）与结果，实时更新。主智能体和子智能体都可用；演示模式下对话是虚构的。七端均可查看。

底部对主智能体可**输入**：`Enter` 发送，`Shift+Enter` 换行。文本像直接敲在它的终端里一样进入会话（见[发送消息](#发送消息)）；智能体忙时会等它结束当前工作再送入。子智能体与历史会话保持只读。

- **搜索**：终端聚焦时按 `Ctrl+F`（Mac 为 `⌘F`）或点标题栏放大镜，在对话中忽略大小写与重音搜索。计数器显示位置（如「3/17」）；`Enter` / `Shift+Enter` 跳到下一条/上一条，并展开命中处的折叠块（「… +N 行」）。新消息到达时搜索继续有效；`Esc` 关闭搜索，再按一次关闭终端。
- **筛选**：**全部**、**仅提示词**（你的提示与智能体最终回复，不含中间步骤）、**无工具**。
- **复制**：悬停或聚焦提示词、回复、命令或结果即可复制。
- **会话历史**：顶栏日历按日期查询最近 7 / 30 / 90 天或自定义范围，涵盖全部七端、共享索引与交付清单，按天分组，支持按标题、项目或账号搜索。已结束的会话在终端里显示项目、标题、日期与底部「会话结束于…」；仍开放的会话则打开实时终端。

由于终端（和历史）展示完整对话，它只在 Pixel Crew **仅本机可访问**时存在（默认），且只通过 `http://localhost` 或 `http://127.0.0.1` 打开。端口对网络开放（`OFFICECREW_BIND=0.0.0.0` 或 `OFFICECREW_HOST=0.0.0.0`）时自动关闭，无法强制开启。详见[隐私与安全](#隐私与安全)。

### 交互式终端（默认关闭）

设置 `OFFICECREW_PTY=1` 并以 `npm start` 运行（Docker 之外）时，每个主智能体的终端窗口变成可交互：抽屉里的「打开终端」、侧栏每个智能体旁的快捷按钮或 `T` 键打开同一个窗口，并带同一项目其他智能体的标签页。

- **这里打开的会话**：就是真正的 Claude Code（可输入、回答；`Esc` 中断，和终端里一样）。
- **在其他终端打开的会话**：窗口顶部的 **在这里接管** 会结束那一边的会话，把**同一段对话**继续到这里（`claude --resume <session>`，同一目录与账号），小人名字不变。
- **结束**：无论会话是在这里还是别的终端打开，都会关闭它（对话已保存）。
- **新会话**（房间抽屉里）：在项目目录打开一个新的 Claude Code。

接管与结束需要二次确认；关闭窗口不会结束会话。窗口（及智能体抽屉）可拖标题栏移动、拖角调整大小，双击标题栏复位。**默认关闭**：用 `OFFICECREW_PTY=1` 开启（先读[隐私与安全](#隐私与安全)的警告）。它使用 `node-pty`、`@xterm/headless`（可选依赖）和 PATH 中的 `claude`（可用 `OFFICECREW_CLAUDE_BIN` 指定），只接受本机请求。启动时 Pixel Crew 会开一个测试终端：若 `node-pty` 或 `claude` 不可用，该功能保持关闭并在日志说明原因。**重启 Pixel Crew 会结束它打开的会话。** 只读终端在会话历史、子智能体以及交互式终端关闭时仍可用。

### 每日延时回放

**延时回放**按钮（带回退箭头的时钟，或 `L` 键）高速重放当天：房间依次亮灭、智能体进来工作、等你、去社交、子智能体来来去去。播放条含日期、播放/暂停、速度（60×、180× 或 600×：10 小时的一天分别用 10 分钟、3⅓ 分钟或 1 分钟）、可拖动的时间轴与在场/工作人数曲线、峰值标记（点击跳转）以及**回到实时**。回放时办公室带轻微棕褐色调和 **REPLAY 14:32** 角标，动态流仍显示当前发生的事。

服务端**从开启那一刻起**记录时间线（过去无法重建）：只存办公室显示内容的摘要，不含对话，位于 `~/.officecrew/timeline/`（Docker 在数据卷中），按日限大小并只保留最近 **7 天**。不录制用 `OFFICECREW_TIMELINE=0`。详见 [`server/README.md`](server/README.md)。

回放中小人走得更快，但高速下只短暂停留的人可能还没走到工位；跳转到另一个时间点会显示所有人已就位。

### 在办公室答复

装好权限插件（`npm run mod:install` 随 mod 一并安装；Claude Code 低于 2.1.287 用 `npm run hooks:install`）后，当智能体请求权限——运行命令、编辑文件、打开页面——请求会出现在办公室：小人举手、弹出带**回复**的通知，详情中的**请求权限**卡片显示完整命令（或编辑 diff）与按钮：

- **批准**——Claude Code 建议时还提供**批准并以后不再询问**（与终端相同的规则，例如本项目中的 `Bash(npm test:*)`）；
- **拒绝**——可附理由传给智能体，并可中断它；
- **在终端答复**——Pixel Crew 把请求交还终端。

终端里同时仍显示对话框，先答哪边算哪边：如果你在终端答了，办公室里的请求会自动消失。**需要你**计数器（及 `P` 键）可逐个跳转处理。

**智能体的提问**（`AskUserQuestion`）同样支持：问题卡片像终端一样列出每个问题、选项与说明。选一项（允许时可选多项）或填 **其他**，点**回复**；**拒绝…** 告诉智能体你不作答，**在终端答复** 把问题留在终端。答复如同你在终端里选的一样送达。

- 请求通过 Claude Code 的 `PermissionRequest` hook 分流，只有本机**有 Pixel Crew 页面打开**时才接管；Pixel Crew 停了或没开页面，hook 立即放行，终端照常。
- 办公室 5 分钟内无答复（在 `settings.json` 的 `env` 里设 `OFFICECREW_PERMISSION_TIMEOUT=86400` 可延长至 24 小时），请求回到只能在终端答复（插件选项见 [`mod/README.md`](mod/README.md)；旧方式用 `npm run hooks:install -- --timeout 120` 改超时、`--port` 改端口）。对**后台子智能体**，Claude Code 只在 hook 结束后才在终端显示对话框：要么在办公室答，要么选「在终端答复」。等待超过 5 分钟时，若 5 分钟内没有可答复的页面（也没配置[带登录的手机访问](#在手机上打开可选)），请求回到终端。
- 与终端同样的保护：只有 Pixel Crew 仅本机可访问且通过 `http://localhost` 打开时才生效。用 `npm run mod:status`（旧方式 `npm run hooks:status`）检查。也可在[带登录的手机访问](#在手机上打开可选)上答复（默认即允许）。
- 演示模式下虚构的小人也会提出假权限与假问题，方便体验。

### 发送消息

装好消息插件（`npm run mod:install` 一并安装，需 Claude Code 2.1.287+）后，每个主智能体的详情出现**发送消息**区，[终端](#终端)底部变成输入框。写好按 `Enter`（`Shift+Enter` 换行）：文本像你亲自在它终端里敲入一样进入会话。你可以在智能体结束一轮等待下一条指令时回复、给新指示或纠正方向，不用再找窗口。

- 输入框显示状态：**排队中**（会话每 2 秒取一次消息）、**已送达**或**未送达**（附原因）。智能体忙时消息会等待，等它结束当前工作再送入，就像工作期间敲下的提示词。
- 插件在每个会话内运行，只与 `127.0.0.1` 上的 Pixel Crew 通信。没有插件（或在安装前已打开的会话：用 `/reload-plugins`）时，输入框位置显示安装提示。子智能体不接收消息。
- 遵循与终端相同的安全保护（仅本机访问），`OFFICECREW_MENSAGENS=0` 可单独关闭办公室消息。读完[隐私与安全](#隐私与安全)的警告。手机端需 `OFFICECREW_REMOTE_ALLOW` 含 `messages`。
- 演示模式下虚构的小人也会收到假消息。

### 编辑小人

会话进场时优先用**真实会话标题**作为显示名（上限 48 字符；在编辑器里手动选定角色名后不再被标题覆盖）；标题为空时才用随机姓名与外观。要固定某个项目的小人，打开主智能体详情，点名字旁的铅笔（**编辑小人**）：

- **名字**：最多 24 字符，不能与办公室里现有小人或其他项目已固定的名字重复。
- **随机**：换一套外观。
- **部件**：肤色、头发、胡须、眼睛、上衣、裤子、鞋子、配饰，旁边实时预览。
- **保存**：应用到该项目（房间），之后在该项目打开的新会话都以这个形象进场；同房间同时开两个会话时，第二个仍随机。
- **恢复随机**：撤销固定。

选择保存在 `~/.officecrew/names.json`，项目 60 天未使用后被清理。编辑器与终端有相同保护：只有终端开启（未设 `OFFICECREW_TERMINAL=0`）且仅本机访问、通过 `http://localhost` 打开时铅笔才出现。

### Codex

Codex（CLI 或桌面应用）的会话与 Claude Code 一样显示：小人、项目房间、活动、任务、子智能体、终端与历史、5 小时 / 每周用量以及**我的今天**（只有 token：Codex 不报成本）。Codex 账号标签是空心带 **CODEX** 字样。

- **不装任何东西**：Pixel Crew 读 Codex 自己写的文件（`~/.codex/sessions` 对话与 `~/.codex/thread-writer-locks` 开放会话锁）。局限是 Codex 每步**结束后**才写文件，也不写「等待你」：不装 hooks 时办公室显示有延迟，且不会提示需要你。
- **装了 hooks**（`npm run codex:install` 并在 `/hooks` 批准）：Codex 每一步都通知 Pixel Crew，会话立刻出现、活动是当前步骤、需要批准时小人举手。
- **在办公室批准**：有 Pixel Crew 页面打开时，Codex 的批准请求在 **请求权限** 卡片里等你最多 **25 秒**（`npm run codex:install -- --espera <秒>`，5–120）：**批准**或**拒绝**（可附理由）。与 Claude Code 不同，Codex 只在办公室答复或超时后才在终端显示批准，期间终端显示「Waiting for an answer in Pixel Crew…」。没有「始终允许」或「中断」，也不支持从外部回答 Codex 的提问。
- **发送消息**：**发送消息**框对 Codex 也有效，走 `codex queue`：消息进入会话队列，Codex 做完手头的事后取走（约 10 秒内）。Node 模式下 Pixel Crew 自己执行命令；**Docker 中**需在 Mac 上保持 `npm run codex:bridge` 运行（容器看不到你的 Codex）。
- **5 小时 / 每周用量**：来自 Codex 自己的文件，与其他账号一样统一每 5 分钟刷新；右上角只显示「X 分钟前刷新」（不再单列数据时间），额度耗尽时显示「无额度」。
- **会话何时进场**：收到第一条消息时（此时 Codex 才记录项目目录）；开着但还没对话的 CLI 不显示。
- **会话何时离场**：Codex CLI 的后台服务在空闲无人观看后仍会保留会话最多一分钟，所以关闭终端后小人可能过一会儿才离开。
- ChatGPT 云端对话（本机无文件）不显示。`OFFICECREW_CODEX=0` 关闭 Codex。

### 办公室里的 GitHub

智能体在 GitHub 上的动作会让项目房间热闹起来，无需 token 也不联网：Pixel Crew 从 transcript 里读调用与结果（`gh pr create`、`gh pr merge`、`git push`、`gh run watch`、`gh pr checks`、`gh run view`、`gh release create` 及 GitHub MCP 工具）。

| 事件 | 画面 |
| --- | --- |
| 🎉 **PR 创建/合并、发布 release** | 房间撒彩带，大家蹦跳庆祝，横幅显示原因（如「PR #12 merged!」）约 12 秒。 |
| 🚨 **CI 变红** | 房间四角旋转警示灯、地板泛红、看到失败的小人头顶「!」气泡，直到房间里 CI 变绿（变成派对）或满 10 分钟。 |
| 🚀 **Push** | 仅通知与动态流。 |

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/github-party.png" alt="项目房间庆祝 PR 合并：彩带、金色横幅「PR #12 已合并！」与举臂欢呼的小人" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="docs/screenshots/github-alarm.png" alt="项目房间 CI 警报：红色地板、红色横幅「CI 失败 (feat/checkout)」与旋转警示灯" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

每个事件还会生成一条通知（「🎉 Danilo opened PR #12 in pixel-crew」「🚨 CI failed in pixel-crew (feat/checkout)」）并进入动态流。只有实时发生的事件会带动房间；Pixel Crew 启动时 transcript 里已有的记录只进历史。系统开启「减少动态效果」时不闪烁、不旋转。演示模式下会不定时出现虚构的 PR、合并与 CI。

### 我的今天与每日排行榜

**我的今天**（或 `M` 键）显示一天的时间去向：智能体花了多久工作，并高亮**等你花了多久**（权限、提问或选择）——包括最长的一次等待、谁等、在哪儿、什么时候。旁边是会话数、子智能体数、请求数、token 与成本（Claude Code 记在 transcript 里时），以及按时段、按项目（按等你最多到最少排序）、按账号的图表和最长等待排名。日期选择器可切换最近 30 天；显示今天时每 30 秒刷新。每张图都有表格版，图例可开关各状态。

时间是**智能体时间**：两个智能体各工作一小时算两小时。Pixel Crew 只统计它运行期间发生的事，日期按浏览器时区。演示模式下显示虚构数字（带「演示」徽章）并可切换到真实数据；演示智能体绝不进入真实统计。

四个每日排行榜（历史 token、历史工时、今日 token、今日工时）加上今日摸鱼榜沿用同一套定义，带奖牌徽章、点击可查看详情。

### 演示模式

想在不打开任何会话时看看满员办公室？

- 在 URL 加 **`?mock=1`**（如 <http://localhost:8181/?mock=1>），在浏览器里模拟一切，不碰真实会话。参数：`&speed=3` 加快时间、`&sessions=6` 改模拟会话数。
- 或在界面打开——办公室为空时的 **查看演示**，或 **设置 › 演示模式**——把虚构智能体与真实智能体并列显示。`npm run demo`（Docker `.env` 里 `OFFICECREW_DEMO=1`）启动时即开启该模式。

## 账户、用量与统一口径

**WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作与 DeepSeek** 全部遵循同一套规则。不做估算、不编造数字：某来源的 transcript 不提供逐请求用量，就保持 0。

| 指标 | 定义 |
| --- | --- |
| token | 每次请求 `input + output + cache_read_input + cache_creation_input` 之和，按 `message.id` 去重；**含缓存命中** |
| 工时 | 相邻真实活动间隔 <= 30 分钟合并为一段，各段求和，与 token 并列显示「历史 XX 分钟 · 今天 XX 分钟」 |
| 空闲起点 | 从**上次工作结束**（`lastWorkEndAt`）算起，不是会话创建时间；等待队友仍算工作 |
| 积分消耗 | 来自 `session_usage.credit_json`，按请求时间归入本地自然日，顶栏显示 `XX分`（目前仅 WorkBuddy） |
| 房间归属 | 对真实 `cwd` / `space_id` / `project_roots` 做最长路径匹配；拖动会话即时移动小人 |
| 房间汇总 | 覆盖**该 `cwd` 下全部历史会话**（含已删除、已归档），不只是当前坐在房间里的小人；详情拆分「本人 / 子智能体」 |
| 父子汇总 | 父小人的用量包含子智能体工作；子智能体带独立 `SUB` 标记并进入子智能体排名，实时增删 |
| 刷新节奏 | 会话变化 200 ms 数据库 + 文件监听；用量每 5 分钟轮询，右上角显示「X 分钟前刷新」 |
| 进场窗口 | 最近 **30 天**内打开的会话（各端可通过 `OFFICECREW_*_DAYS` 调整） |

**可读边界。** WorkBuddy、Codex、Claude Code 提供完整状态机、子智能体、用量与可执行动作。Cursor、TRAE CN、豆包工作、DeepSeek 为**只读**——无双向消息、无权限审批、无细粒度等待 shell 状态、无独立子智能体小人；TRAE CN 的 transcript 加密，token 保持 0 不做估算；积分消耗仅 WorkBuddy 有。

### 七端数据来源与差异

七端共用上面的统一口径与相同的进场/离场/刷新节奏，但数据来源、房间映射、实时性与可执行动作各有差异；界面顶栏固定按 **Codex → Claude Code → WorkBuddy → Cursor → TRAE CN → 豆包工作 → DeepSeek** 排列，帮助（?）也为七端各设一章。

| 工具 | 本机只读数据来源 | 房间归属 | 进场与状态实时性 |
| --- | --- | --- | --- |
| **Claude Code** | `~/.claude`、`~/.claude-*` 的 `sessions/<pid>.json` 与 `projects/` transcript | 真实 `cwd` | 30 天；注册表 + transcript 实时驱动完整状态机（工作 / 需要你 / 等待 shell / 空闲） |
| **Codex** | `~/.codex`、`CODEX_HOME`、`~/.codex*` 的 `sessions/`、`archived_sessions/`、`thread-writer-locks/` | 真实 `cwd`（与 Claude Code 同项目共用房间） | 30 天；不装 hooks 时步骤结束后才写文件，装 hooks 后实时并显示「需要你」 |
| **WorkBuddy** | `~/.workbuddy` 的 `workbuddy.db` 与 `projects/*.jsonl` | 空间 / `space_id` / `project_roots` 最长路径匹配 | 30 天；侧边栏会话（含自动化每组最新一次运行）；数据库 200 ms 监听即时同步改名、删除与项目移动 |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | 解得出本机目录的 `cwd` | 30 天；最近 2 分钟有写入算「工作中」，否则「空闲」 |
| **TRAE CN** | `~/.trae-cn`、`workspaceStorage` 与 hook 事件、命令记录 | 工作区映射 | 30 天；最近 2 分钟有写入算「工作中」，否则「空闲」 |
| **豆包工作** | `Application Support/DoubaoWork` 的会话与 IndexedDB、`trajectory.jsonl` | 真实项目目录 | 30 天；最近 2 分钟有写入算「工作中」，否则「空闲」 |
| **DeepSeek** | `~/.dsh`（或 `DSH_HOME`）的 `session.vN.jsonl(.zstd)`、`workspace.json`、`session_projcache` | 真实 `cwd` | 30 天；最近 2 分钟有写入算「工作中」，否则「空闲」；zstd 正文不进消息索引 |

| 工具 | 子智能体 | token / 工时 | 积分 | 办公室审批 | 办公室发消息 | 终端与交互式终端 |
| --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** | 独立 `SUB` 小人；父汇总本人 + 子智能体 | 含缓存命中；工时按 30 分钟活动间隔 | — | 权限请求与提问（`PermissionRequest` hook / mod），可批准、拒绝、在终端答复 | 支持（`officecrew-mensagens` mod） | 实时终端 + 历史；`OFFICECREW_PTY=1` 可交互、接管、结束与新开会话 |
| **Codex** | 独立 `SUB` 小人；父汇总本人 + 子智能体 | 含缓存命中；「我的今天」只统计 token、不记费用 | — | 装 hooks 后支持，等待最多 25 秒；拒绝需填理由，无「始终允许」或「中断」；Codex 提问需在 Codex 内回答 | 支持（`codex queue`；Docker 中需 `npm run codex:bridge`） | 实时终端 + 历史；不支持交互式 PTY |
| **WorkBuddy** | 独立 `SUB` 小人（仅最近 90 秒写入或仍卡在工具调用中的进场）；父汇总 | 含缓存命中；父用量分「本人 / 调用的子智能体」两栏 | 积分余量（本机已登录桌面端只读查询）+ `session_usage.credit_json` 按请求时间归本地自然日的 30 天 / 7 天 / 当天消耗 | 无 | 无（到 WorkBuddy 继续对话） | 只读终端 + 历史 |
| **Cursor** | 无独立小人 | 含缓存命中 token + 工时，按本地自然日归桶 | — | 无 | 无 | 只读终端 + 历史 |
| **TRAE CN** | 无独立小人 | 原文加密，token 保持 0 不估算；工时按明文事件与命令记录累计 | — | 无 | 无 | 只读会话摘要与命令输出 + 历史 |
| **豆包工作** | 无独立小人；子智能体消耗累加到主会话 | 含缓存命中 token + 工时，从 `trajectory.jsonl` 解析 | — | 无 | 无 | 只读终端 + 历史 |
| **DeepSeek** | 无独立小人 | 含缓存命中 token + 工时，按本地自然日归桶 | — | 无 | 无 | 只读终端 + 历史（zstd 正文不进消息索引） |

七端均参与顶栏 30 天 / 7 天 / 当天用量与每日看板四榜（历史 token、历史工时、今日 token、今日工时）及今日摸鱼榜；显示顺序不随来源接入顺序变化。**CLI 变体**（WorkBuddy CLI / TRAE CLI / 豆包 CLI）在独立数据目录中检测，仅当目录与桌面版不同才接入，避免同一批会话出现两次；对应 `OFFICECREW_WORKBUDDY_CLI_DIR`、`OFFICECREW_TRAE_CLI_DIR`、`OFFICECREW_DOUBAO_CLI_DIR`。容器模式的来源范围见[Docker 挂载了什么](#docker-挂载了什么)。

### Claude Code 套餐用量（5 小时与每周）

> **Codex** 账号自动进场（每个 `~/.codex*` 或 `CODEX_HOME` 算一个账号；字母来自 `alias x='CODEX_HOME=… codex'`，如果有），用量来自 Codex 自己的文件；见 [Codex](#codex)。本小节其余内容关于 Claude Code。

如果你用了多个 Claude Code 账号（例如 `c` 指向 `~/.claude`，`d` 指向 `CLAUDE_CONFIG_DIR=~/.claude-conta2`），Pixel Crew 会把它们一起显示：每个小人带账号标签，顶栏显示每个账号 5 小时会话与每周的**已用百分比**和**重置时间**。

**账号如何识别。** 每个 Claude Code 配置目录是一个账号：`~/.claude` 以及任何带 `projects/` 或 `sessions/` 的 `~/.claude*`（含 `CLAUDE_CONFIG_DIR`）。为分配字母，Pixel Crew 只读取 shell 文件（`~/.zshrc`、`~/.bashrc`…）中**仅** `alias x='... claude ...'` 形式的行：

```bash
alias c='claude'
alias d='CLAUDE_CONFIG_DIR=~/.claude-conta2 claude'
```

对应 **Claude Code C** 与 **Claude Code D**（标签仍显示 C、D）。只认不超过 3 个字母的快捷方式；没有快捷方式的 `~/.claude` 是字母 C 的 **Claude Code**；其余没有快捷方式的账号依次 A、B…

**数字从哪来。** 推荐用 Pixel Crew 插件（`npm run mod:install`，Claude Code 2.1.287+）：它在会话内从 Claude Code 收到套餐额度，只把 5 小时/每周百分比（及重置时间）写入 `~/.officecrew/usage/<账号>.json`，在该账号下一次回复后到达。用 `npm run mod:status` 检查。更早版本的 Claude Code 可用 statusline tap（`npm run usage:install`）通过 statusline 命令写入同一文件。

<details>
<summary><b>tap 与 /usage 缓存的细节</b></summary>

- `usage:install`（旧方式）在 `<账号>/settings.json` 中**只**修改 `statusLine.command`：原命令（如 `npx -y ccstatusline`）改为经 `node "<Pixel Crew 目录>/scripts/statusline-tap.mjs" -- <原命令>` 运行（Windows 下原命令在 Git Bash 中执行，与 Claude Code 一致）。修改前先备份为 `settings.json.officecrew-backup-<日期>`。若账号原本没有 statusline，就建一个只采集用量的。`npm run usage:install -- --dry-run` 只显示将改动的内容，不写文件。
- tap 把同一份 JSON 继续传给你的 statusline（输出与退出码仍归它），只写入 `{accountId, configDir, fetchedAt, five_hour, seven_day}`——不含提示词、成本或项目路径。采集失败一律忽略：statusline 绝不会因 Pixel Crew 坏掉。

| 来源 | 工作方式 |
| --- | --- |
| **Pixel Crew 插件**（推荐） | 如上实时采集。替代 tap：`mod:install` 会从账号中移除 tap。 |
| statusline tap（Claude Code 低于 2.1.287） | 通过 statusline 命令实时采集，写入同一文件。 |
| `/usage` 缓存（始终开启） | Claude Code 保存 `/usage` 命令的上次结果。Node 模式每 60 秒重读；Docker 中采用上次 `npm run docker:up` 时读到的值。只有有人运行 `/usage` 才会变化。 |

这些来源都是本地文件：不读密码或 token，也不发网络请求。数字最新的来源胜出；超过 30 分钟显示**已过时**；采集后窗口已重置的显示 **—**，直到新数字到达。

</details>

## 配置

一切无需配置就能运行。设置里编辑的工具文件夹写入 `~/.officecrew/paths.json`；环境变量始终优先。所有变量使用 `OFFICECREW_` 前缀，可写在 `.env` 中（Docker 放在 `docker-compose.yml` 旁的 `.env`）。完整服务端文档见 [`server/README.md`](server/README.md)。

### 监听与安全

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `OFFICECREW_PORT` | `8181` | HTTP 端口（Docker 中为主机发布的端口）。 |
| `OFFICECREW_HOST` | `127.0.0.1` | Node 模式监听接口。非 `127.0.0.1`/`localhost` 会关闭终端（以及办公室审批与发消息）。 |
| `OFFICECREW_BIND` | `127.0.0.1` | 仅 Docker（`.env`）：发布接口。`0.0.0.0` 开放局域网，并关闭终端与所有作用于会话的操作。 |
| `OFFICECREW_ALLOWED_HOSTS` | — | 除 `localhost` 与 IP 外额外接受的 `Host`/`Origin` 名称（逗号分隔）。 |
| `OFFICECREW_TERMINAL` | 开启（仅本地） | `0` 关闭终端、审批、发消息与小人编辑器。端口暴露时已自动关闭，无法强制开启。 |
| `OFFICECREW_MENSAGENS` | 随终端 | `0` 只关闭办公室消息。 |
| `OFFICECREW_PTY` | 关闭 | `1` 开启交互式终端（仅本地、Docker 之外）与**新智能体**（Docker 中也可经 `npm run codex:bridge`）。先读[隐私与安全](#隐私与安全)的警告。 |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | 权限 hook 等待办公室答复的秒数（5–1800）。 |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | [手机访问](#在手机上打开可选)允许的操作：`permissions`、`messages`、`terminal`、`spawn`（逗号分隔）或 `none`。 |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | `remote:setup` 写入的手机用户名与 scrypt 密码哈希。 |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | 由 `remote:setup` 生成 | 手机 HTTPS 端口与监听地址。 |
| `OFFICECREW_REMOTE_NAME` / `OFFICECREW_REMOTE_DOMAIN` / `OFFICECREW_REMOTE_HTTP_PORT` | 由 `remote:setup` 生成 | mDNS 广播名 `<名称>.local`、证书里的自有域名，以及远程端口为 443 时的 HTTP 重定向端口。 |

### 工具目录与进场窗口

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | WorkBuddy 数据根目录与进场天数。 |
| `OFFICECREW_WORKBUDDY_CLI_DIR` / `OFFICECREW_TRAE_CLI_DIR` / `OFFICECREW_DOUBAO_CLI_DIR` | 平台默认 | WorkBuddy CLI / TRAE CLI / 豆包 CLI 独立数据根目录；仅当与桌面版目录不同才接入。 |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | 自动检测 / `30` | Claude Code 账号目录（逗号分隔）与天数。 |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | 自动检测 / `30` | Codex 目录与天数。 |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | 平台默认 / `30` | Cursor 数据根目录与天数。 |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | TRAE CN 数据根目录与天数。 |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / 平台默认 | TRAE hook 事件与 workspaceStorage。 |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | 平台默认 / `30` | 豆包工作数据根目录与天数。 |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh`（或 `DSH_HOME`）/ `30` | DeepSeek 数据根目录与天数。 |
| `OFFICECREW_ACCOUNTS` | — | JSON 自定义账号名称、字母与颜色。 |

### 功能与外观

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `OFFICECREW_DATA_DIR` | `~/.officecrew`（Docker：`/data`） | 自有数据（名称、延时回放、每日统计、`paths.json`）。 |
| `OFFICECREW_ATTACHMENTS_DIR` | `~/.officecrew/attachments` | 新智能体附件的存放目录（目录 700、文件 600）。 |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage`（Docker：`/usage`） | 插件或 statusline tap 写入的用量文件。 |
| `OFFICECREW_TIMELINE` | 开启 | `0` 关闭延时回放录制。 |
| `OFFICECREW_LANG` | 系统语言 | 服务端生成文本的语言：`zh-CN` / `en` / `pt-BR` / `es` / `fr`。 |
| `OFFICECREW_DEMO` | 关闭 | `1` 启动时进入演示模式。 |
| `OFFICECREW_CODEX` | 开启 | `0` 关闭 Codex 来源。 |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | PATH 中的 `codex` / `claude` | 消息投递与交互式终端使用的可执行文件。 |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | 自动 | 本地语音听写使用的可执行文件。 |
| `OFFICECREW_UPDATE_CHECK` | 开启 | `0` 关闭每 6 小时的新版本检查。 |
| `OFFICECREW_UPDATE_REPO` | 取自 `package.json` | 覆盖新版本检查的仓库（`owner/name`）。 |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | 关闭 / — | 需设为 `1` 并提供 `https://` 或 `wss://` 地址才启用线上 World。 |
| `OFFICECREW_WORLD_DEV` | 关闭 | `1` 允许无 TLS 的本地 World 服务。 |
| `OFFICECREW_IN_DOCKER` | 自动（`/.dockerenv`） | `1` 表示 PID 属于主机，不做进程校验。 |

**Docker 中**，`OFFICECREW_PORT`、`OFFICECREW_BIND`、`OFFICECREW_ALLOWED_HOSTS`、`OFFICECREW_DEMO`、`OFFICECREW_TERMINAL`、`OFFICECREW_MENSAGENS`、`OFFICECREW_CODEX`、`OFFICECREW_UPDATE_CHECK`、`OFFICECREW_LANG`、`OFFICECREW_PTY`、`OFFICECREW_WORLD*` 与 `OFFICECREW_REMOTE_*` 生效（在 `.env` 或环境中）；`OFFICECREW_CLAUDE_DIRS`、`OFFICECREW_CODEX_DIRS`、`OFFICECREW_USAGE_DIR`、`OFFICECREW_ACCOUNTS` 由主机上的 `docker:up` 读取；其余在容器内固定。命令：`npm run docker:up -- --no-build`（不重建直接启动）、`npm run docker:down`（停止）、`npm run docker:logs`（跟随日志）。

## Pixel Crew World

Pixel Crew World 是一座在线像素城市：每个 Pixel Crew 实例变成一栋楼，智能体工作时灯光实时亮起，大家带着自己的小人走动。**默认关闭且没有预置服务器**；只有你创建账号并登录后才会上传数据，需同时设置 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL`（`https://` 或 `wss://`；设 `OFFICECREW_WORLD_DEV=1` 时允许本地 `http://127.0.0.1:<端口>` 或 `http://host.docker.internal:<端口>`）。`OFFICECREW_WORLD=0` 关闭全部路由与界面。访问通过等候名单发放。

**World 演示截图（虚构城市与人物）**

| | | |
| --- | --- | --- |
| <img src="docs/screenshots/world-cidade.png" alt="傍晚的城市与我的楼" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>傍晚的城市与我的楼</sub> | <img src="docs/screenshots/world-cartao.png" alt="邻居楼栋卡片" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>邻居楼栋卡片</sub> | <img src="docs/screenshots/world-visita.png" alt="按 E 串门进入邻居的楼" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>按 E 串门进入邻居的楼</sub> |
| <img src="docs/screenshots/world-visita-painel.png" alt="串门时的小人卡片" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>串门时的小人卡片</sub> | <img src="docs/screenshots/world-social.png" alt="门口问候轮" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>门口问候轮</sub> | <img src="docs/screenshots/world-praca.png" alt="夜晚广场与烟花" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>夜晚广场与烟花</sub> |
| <img src="docs/screenshots/world-sem-conta.png" alt="无账号状态" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>无账号状态</sub> | <img src="docs/screenshots/world-lista-de-espera.png" alt="候补名单状态" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>候补名单状态</sub> | <img src="docs/screenshots/world-personagem.png" alt="角色编辑器" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>角色编辑器</sub> |
| <img src="docs/screenshots/world-predio.png" alt="「你的大楼」卡片" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>「你的大楼」卡片</sub> | <img src="docs/screenshots/world-enviado.png" alt="「查看已发送内容」窗口" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>「查看已发送内容」窗口</sub> |


**如何配置。** 没有预置服务端地址：同时设置 `OFFICECREW_WORLD=1` 与 `https://` 或 `wss://` 的 `OFFICECREW_WORLD_URL`（设 `OFFICECREW_WORLD_DEV=1` 时允许本地 `http://127.0.0.1:<端口>` 或 `http://host.docker.internal:<端口>`）才启用。该面板只在 **Pixel Crew World** 窗口（顶栏城市按钮）中显示，且只从本机可用（绝不经过手机端口）；账号仅保存在本机的 `<dataDir>/world.json`（权限 600；Docker 在数据卷中），只出现在 `Authorization: Bearer` 头和 WebSocket `hello` 中，绝不进入浏览器、快照、日志或 URL。

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `OFFICECREW_WORLD_URL` | — | World 服务器地址，仅 `https://` 或 `wss://`，不带路径；留空则 World 保持关闭。 |
| `OFFICECREW_WORLD` | 关闭 | `1` 启用全部 World 路由与界面。 |
| `OFFICECREW_WORLD_DEV` | 关闭 | `1` 允许本地无 TLS 的 World 服务器。 |

**隐私边界。** 从大楼发出的只有：主题、每间开放房间一层（带每天更换的随机编号），以及每个主/子智能体的工具、状态、外观、绘制的名字和当天完成任务区间。路径、项目名、标题、命令、消息、代码、成本、模型、分支与账号身份绝不离开本机。逐字段清单见 [`docs/world/privacidade.md`](docs/world/privacidade.md)；界面「查看发送了什么」展示上次上传的精确 JSON、字节数与 World 回复（`GET /api/world/last-uplink`）。

**账号与等候名单。** 在顶栏 World 窗口用邮箱、**玩家名**（3–20 字符，全 World 唯一：等待期间为你保留，通过后成为小人名字）和密码（至少 12 位，拒绝已泄露密码）注册，收 6 位邮箱验证码并接受[使用条款](docs/world/termos.md)与[隐私政策](docs/world/privacidade.md)。每个账号进入等候名单分批放行；已打开的客户端每 30 分钟自动检查一次。每个账号最多 3 台设备（可在「设备」中撤销）。

**小人。** 使用注册时的玩家名（之后每 30 天可改一次），外观编辑器与智能体共用，2 或 3 个性格特质与一句预设开场白（World 中除名字外没有自由文本）。等候期间也可先创建小人。

**大楼。** 账号通过且小人创建后，大楼通过 WebSocket 自动建起并实时跟随办公室。「你的大楼」卡片显示连接状态、楼层、智能体、上次上传，以及 World 拒绝上传或停用大楼的原因（旧版本、其他设备、封禁等）；被封禁可「在 GitHub 申诉」（提交 Issue 至 `https://github.com/nebulac666/pixel-crew/issues`），标记「未核验」（数据异常、审核中）的大楼不进排行榜与精选，可「在 GitHub 提出异议」。World 维护时卡片会说明并自动重试。

**可见性。** 实时（楼层、计数器与小人状态）或**低调模式**（只显示亮/灭与层数）；可关闭串门、隐藏国家、token 只按区间显示（最多 10 万、100 万…）或完全关闭；排行榜与聚合只在你开启时参与；「有人敲门时通知」也需主动开启。

**城市。** 顶栏 World 按钮把办公室切换成城市：用方向键/`WASD` 或点击走动，每栋楼的卡片显示楼层、智能体与状态，小地图在角落；暂停或离开 World 时你的大楼是暗的，但仍可在城里走动。靠近门口按 **Enter (E)** 进入楼主的实时办公室，房间用虚构名称、智能体显示当前状态，只读（无终端、消息或权限，也不显示任何工作内容）；关闭串门的楼只能从外面看。自己的楼显示「当前 N 位访客」（只有人数，不显示是谁）。

**轻度社交。** 全程无自由文本：在门口按 **L** 点赞、**G** 打开问候轮（预设短语，按阅读者语言翻译）、**K** 敲接受敲门的楼主的门；每人卡片有问候、拉黑与举报；小地图可按楼号「去 HB-XXXX」或去任意亮灯的楼。楼内前台可**点赞**和**盖章**（每栋楼每天一个）。广场有本周目标温度计，达成时放烟花。办公室里的「❤️ 今日 N」标签与「你不在时」卡片展示访客、点赞与前台印章的数量（不显示是谁）；被拉黑的人列在「已拉黑」中可解除。

**暂停、离开、删除、导出。** **暂停**立即熄灯并保留地块（暂停 30 天后从地图消失，再过 30 天移除）；**离开 World** 移除大楼并释放地块，账号与小人保留，回来时重新建楼；**删除账号**（在「账号与数据」中凭邮件验证码）立即从 World 移除大楼与档案，7 天内从数据库删除账号、点赞、拉黑、举报与设备（备份中 30 天内删除），并删除本机 `world.json`。Pixel Crew 连续 7 天无消息时大楼从地图消失、30 天后移除，提前 3 天发邮件提醒（可在「账号与数据」关闭）。**下载我的数据**每天一次，导出 `officecrew-world-dados.json`，包含 World 保存的邮箱、日期、小人、可见性、设备、大楼、发出的点赞、拉黑与举报。

**真实数据。** World 只有在建筑真实时才成立：修改 Pixel Crew 发送虚构或夸大的楼层、智能体、状态、token 或小人会违反使用条款并导致封号（服务端校验每个数据包的合理性）。修改 Pixel Crew 用于其他目的始终自由（Apache-2.0）。协议细节见 [`shared/world/README.md`](shared/world/README.md)。

**用本地 World 服务器测试。** 在电脑上运行 World 服务（例如在 Docker 发布到 4848 端口）：

- Docker 之外：`OFFICECREW_WORLD_URL=http://127.0.0.1:4848 npm run dev`。
- Pixel Crew 在 Docker 中：本目录 `.env` 写 `OFFICECREW_WORLD_URL=http://host.docker.internal:4848` 与 `OFFICECREW_WORLD_DEV=1`，再 `npm run docker:up`，结尾会输出 World 状态行（或关闭原因）。`docker-compose.yml` 已通过 `extra_hosts: host-gateway` 映射 `host.docker.internal`（Docker Desktop 自带）。Linux 上 World 服务要监听容器可达的接口（`0.0.0.0` 或 Docker 网桥 IP），只监听主机 `127.0.0.1` 的端口经 `host-gateway` 不通。
- 无 TLS 仅在 `OFFICECREW_WORLD_DEV=1`（或 `--dev`）下允许，且只限 `127.0.0.1` 与 `host.docker.internal`；其他情况只能 `https://` 或 `wss://`。World 服务必须接受 URL 中使用的主机名作为游戏主机（否则返回 `421`）。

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

- **七端统一层**：`server/sources/` 读取各端自己的文件并映射到同一套状态机、token/工时/积分定义与按真实 `cwd` 分房规则。见[账户、用量与统一口径](#账户用量与统一口径)。
- **谁在办公室**：会话打开期间，Claude Code 在 `sessions/<pid>.json` 维护项目与状态（忙、空闲、等待你、等待后台 shell）；其他工具各自暴露会话文件或数据库。这些决定谁进场、做什么，并受 30 天窗口约束。
- **运行中的 shell**：transcript 中每个后台 `Bash`（或长时间前台命令）变成带标签与计时器的「shell」，直到收到完成、失败或中断通知。
- **社交生活**：圈子、性格与金币是浏览器中的模拟（`client/src/world/social/`），对真实智能体毫无影响。性格由小人的种子决定（任何浏览器里都是同一个人）；钱包存在浏览器 `localStorage`。
- **每个小人在做什么**：服务端跟随开放会话 transcript（`.jsonl`）末尾，把每次工具调用转成带图标的活动，语言跟随服务端设置（见[语言](#语言)）。任务、标题、模型与统计也来自这里。
- **子智能体**：`<会话>/subagents/` 中的 transcript（含工作流产生的）变成与调用者关联的小人。
- **GitHub**：PR、push、CI 与 release 来自同一批 transcript 行（命令及输出，或 Claude Code 自己记录的 `gitOperation`），不查询 GitHub API。
- **画面**：浏览器通过 SSE 接收状态并在 canvas 上绘制——小人、家具、地板与墙壁都是由代码生成的像素画；Logo、插画与墙上挂画则由 AI 生成。

<details>
<summary><b>代码结构与主要 API</b></summary>

```
shared/   协议类型、活动文案、五语言文案（简体中文源语言 + 四套译文）、World 协议
server/   纯 Node HTTP + SSE 服务、七端数据源、统一用量/积分/房间、办公室模型
client/   Vite：src/art（程序化像素画）、src/world（canvas 办公室）、src/ui（排行榜、历史、帮助、设置）
scripts/  构建、Docker、安装脚本、截图与品牌/断链门禁
mod/      Claude Code 插件与权限/消息插件（marketplace 清单在 .claude-plugin/）
electron/ 桌面端封装
```

| 路由 | 说明 |
| --- | --- |
| `GET /api/stream` | SSE，含 `snapshot`、`feed`、`notice` 事件。 |
| `GET /api/snapshot` | 当前办公室状态。 |
| `POST /api/refresh` | 立即重新同步会话与房间名并返回最新快照（顶栏手动刷新按钮）。 |
| `GET /api/agents/:id` | 智能体详情，含最多 200 条活动。 |
| `GET /api/agents/:id/terminal` | 终端 SSE（`init` / `append`）；仅本机访问。 |
| `PUT` / `DELETE /api/agents/:id/character` | 编辑小人 / 恢复随机；仅本机访问。 |
| `GET /api/sessions/recent` | 七端会话历史（7 / 30 / 90 天或自定义范围）；仅本机访问。 |
| `GET /api/sessions/:账号/:sessionId/terminal` | 历史会话对话 SSE（协议同终端）；仅本机访问。 |
| `GET /api/stats?day=YYYY-MM-DD`、`/api/stats/days` | 「我的今天」统计与有记录的日期。 |
| `GET /api/timeline/days`、`/api/timeline/:day` | 延时回放日期与某天 gzipped JSONL。 |
| `GET /api/health` | 健康状态：版本、演示、Docker、终端、审批、消息、各来源与账号用量状态。 |
| `POST /api/demo` | `{"enabled": true \| false}` 开关模拟智能体。 |
| `POST /api/rooms/rename` | 重命名房间（存 `rooms.json`）；仅本机访问。 |
| `GET /api/mod/summary` | 给 Claude Code 插件的摘要（版本、智能体数、谁需要你）。 |
| `/api/permissions…`、`/api/messages…`、`/api/mod/inbox…` | 办公室审批与消息；仅本机访问。 |
| `/api/codex/events`、`/api/codex/bridge/poll`、`/ack` | Codex hooks 与 Docker 消息桥。 |
| `/api/world/*` | World 状态、暂停/恢复/离开、上次上传、账号与数据导出（仅本机端口）。 |

更多服务端细节见 [`server/README.md`](server/README.md)。

</details>

<details>
<summary><b>Docker 挂载了什么、为什么</b></summary>

| 主机 | 容器 | 用途 |
| --- | --- | --- |
| `<账号>/sessions/` | `/claude/<账号>/sessions`（只读） | 开放会话与状态。 |
| `<账号>/projects/` | `/claude/<账号>/projects`（只读） | 会话与子智能体 transcript。 |
| `~/.codex/sessions/`、`archived_sessions/`、`thread-writer-locks/` | `/codex/...`（只读） | Codex 对话与开放会话锁。 |
| `~/.officecrew/usage/` | `/usage`（只读） | 插件（或 statusline tap）采集的用量。 |
| `officecrew-data` 卷 | `/data` | Pixel Crew 自有数据（名称、延时回放、每日统计）。 |
| `~/.officecrew/remote-tls/server/` | `/remote-tls`（只读） | 仅在运行 `remote:setup` 后存在：手机 HTTPS 服务端证书与密钥（绝不含 CA 私钥）。 |

账号目录**绝不整体挂载**（凭据与设置都在那里）；Codex 的 `auth.json`、`config.toml`、shell 快照、日志与数据库排除在外。容器以非特权用户运行、文件系统只读、无额外能力且 `no-new-privileges`。账号元数据（字母、邮箱、组织）由主机上的 `docker:up` 读取后传给容器。

</details>

## 隐私与安全

- **只读为准**：Pixel Crew 从不写入各工具的会话目录。例外是你主动运行的安装脚本：`mod:install` / `mod:uninstall` 通过 `claude plugin` 本身注册 marketplace 与插件（并带备份移除旧 tap 与 hook）；旧方式中 `usage:install` / `usage:uninstall` 只改 `settings.json` 的 `statusLine.command`，`hooks:install` / `hooks:uninstall` 只改 `hooks.PermissionRequest` 列表——总是先备份。
- **插件**：在每个会话内以你的权限运行，只做 [`mod/README.md`](mod/README.md) 列出的事，`claude plugin validate mod/officecrew` 可不运行就查看事件与调用。它只把 5 小时与每周百分比（及重置时间）写入 `~/.officecrew/usage/<账号>.json`；「需要你」提示行与 `/officecrew` 只与 `127.0.0.1` 上的 Pixel Crew 通信。不读对话、不调模型、不向外发送任何内容。消息插件 `officecrew-mensagens` 之所以独立，正因为它会动作：把你从办公室发的内容输入会话。
- **默认仅本机**：服务端只接受来自本机的连接，开放局域网是可选操作。**没有遥测**。唯一外部调用是每 6 小时一次匿名、无 token 的公开 GitHub API 新版本检查（`api.github.com/repos/nebulac666/pixel-crew/releases/latest`），不发送任何会话信息，GitHub 只看到你的 IP 与 `User-Agent` 中的版本号；`OFFICECREW_UPDATE_CHECK=0` 可关闭。[Pixel Crew World](#pixel-crew-world)（默认关闭）只有你注册登录后才会发送内容，且只发送[隐私清单](docs/world/privacidade.md)列出的字段，`OFFICECREW_WORLD=0` 全部关闭。[带登录的手机访问](#在手机上打开可选)也只在 `npm run remote:setup` 之后才存在。
- **不读凭据**：不读密码或访问 token。从账号的 `.claude.json` 只取邮箱、组织与 `/usage` 缓存；实时用量来自插件（或 statusline tap）。
- **脱敏**：已知格式的 token 与密码（`Bearer`、`-u 用户:密码`、`TOKEN=`、`sk-…`、`ghp_…`、`AKIA…` 密钥、JWT、URL 中的密码）在到达浏览器前一律变成 `***`。
- **防恶意站点**：服务端拒绝非 `localhost`/IP 的地址（防 DNS rebinding）与跨来源 `POST`（防 CSRF），也不允许页面被嵌入其他站点。
- **仅本机终端**：会话完整对话（以及已结束会话的标题历史）只在 Pixel Crew 仅本机可访问时离开服务端（Node 中 `OFFICECREW_HOST` 为本机；Docker 中 `OFFICECREW_BIND` 为本机）——端口暴露时无法开启；且每次请求必须来自 `localhost`/`127.0.0.1`，网络 IP 与 `OFFICECREW_ALLOWED_HOSTS` 中的代理主机名一律拒绝。到达浏览器前会脱敏并截断长文本；演示模式下对话是虚构的。`OFFICECREW_TERMINAL=0` 可永久关闭。唯一例外是[带登录的手机访问](#在手机上打开可选)，且须 `terminal` 在 `OFFICECREW_REMOTE_ALLOW` 中。
- **延时回放时间线**：只记录屏幕上已经显示过的一行摘要、状态、标题、账号用量，不含邮箱、完整命令或对话，写在 `~/.officecrew/timeline/`，7 天后删除。`OFFICECREW_TIMELINE=0` 关闭录制。
- **办公室审批（仅本机）**：批准或拒绝会作用于会话，因此与终端同样的保护（本机绑定、本机 `Host`、无代理或隧道），且只在你自行安装权限 hook 后存在。答复要求 JSON 与本机来源（浏览器里打开的网站无法发送），hook 只与 `127.0.0.1` 通信；拿不准时（Pixel Crew 停机、出错、超时）直接放行，由终端决定。完整命令或 diff 只发给从本机打开页面的用户。「始终允许」只应用 Claude Code 本身为该请求建议的规则。注意：**本机上任何能打开 `http://localhost:8181` 的程序或人都能答复**；与他人共用电脑时不要安装该 hook（`npm run mod:install -- --sem-permissoes`）。例外：[带登录的手机访问](#在手机上打开可选)也能答复（默认即允许），看到同样的命令或 diff。
- **发送消息（仅本机，附警告）**：消息像你亲自输入一样进入会话，因此智能体对你请求能做的事它都能做。同样遵循终端保护（本机绑定、本机 `Host`、JSON 与本机来源），但**本机上任何能访问 `http://localhost:8181` 的程序**——包括正在执行命令的智能体——都能给装了插件的会话留言。如果这不符合你的需求（共用电脑、无人值守的智能体），不要装该插件（`npm run mod:install -- --sem-mensagens`）或用 `OFFICECREW_MENSAGENS=0` 关闭。消息文本不保存，送达后立即从服务端消失。手机端需 `messages` 在 `OFFICECREW_REMOTE_ALLOW` 中。
- **交互式终端（主动开启，附警告）**：`OFFICECREW_PTY=1` 时办公室可在任意目录启动 Claude Code、向它输入（含 `!命令` 执行 shell）以及接管或结束其他终端里打开的会话。遵循与终端相同的保护，请求必须来自本机且来源为本机；即便如此，**本机上任何访问 `http://localhost:8181` 的程序**都能获得该能力。从外部结束进程前，Pixel Crew 会在会话注册表与系统中核对该 PID 仍是那个 Claude Code（启动时间与可执行文件一致）。共用电脑或无人值守智能体请保持关闭。
- **手机登录（主动开启）**：只在你运行 `remote:setup` 后存在。第二端口启用 HTTPS（只签发 `.local`、`localhost`、自有地址与内网 IP 的本地 CA）、用户名和密码（只存 scrypt 哈希）；会话是 HMAC 签名的 `HttpOnly`、`SameSite=Strict`、`Secure` cookie。该端口允许的操作来自 `OFFICECREW_REMOTE_ALLOW`，绝不取自 `Host` 头；hooks、插件、主机辅助、交互式终端、小人编辑器与房间重命名永不经过该端口。拿到密码的人即获得你允许的权限：请用强密码并只开放必要项。CA 私钥留在 `~/.officecrew/remote-tls/ca`，不进容器。
- **新智能体（主动开启）**：`OFFICECREW_PTY=1` 时办公室按你写的请求在所选目录启动 Claude Code 会话，风险同交互式终端。附件写入 `~/.officecrew/attachments/`（目录 700、文件 600）。Docker 中由主机辅助进程 `npm run codex:bridge` 启动会话，它也只从已知项目文件夹（Claude Code 的 `<账号>/projects`）、临时目录与附件目录读取交付文件。
- **小人编辑器（仅本机）**：保存或恢复随机会改变办公室并写入 `names.json`，遵循与终端相同保护；否则铅笔不显示且服务端返回 403。修改要求 JSON 与本机来源，`OFFICECREW_TERMINAL=0` 也会关闭它。
- **我的今天与排行榜统计**：只保存聚合数字（各状态时长、计数、token、积分、成本）以及项目、账号、小人名称，保留 30 天，不含任何对话内容。
- **七端来源**：Pixel Crew 只读取 WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 自己写下的会话文件和数据库，受进场窗口约束。Cursor、TRAE CN、豆包工作、DeepSeek 只读：不读凭据、不执行交互操作；TRAE CN transcript 加密，token 保持 0 不做估算。各端差异见[七端数据来源与差异](#七端数据来源与差异)。
- **Codex**：只读取对话（`sessions/`、`archived_sessions/`）与开放会话锁（`thread-writer-locks/`）；Docker 中只只读挂载这三个目录。绝不读 `auth.json`、`config.toml`、shell 环境（`shell_snapshots/`）、提示历史、日志或 Codex 数据库，也不显示 ChatGPT 账号 ID。`npm run codex:install` 只向 `hooks.json` 增加组（先备份，保留其他应用的 hook）并写 `~/.officecrew/codex-hook.json`；批准 hooks 始终由你在 `/hooks` 完成。hooks 只与 `127.0.0.1` 通信。给 Codex 发消息的风险与给 Claude Code 发消息相同：本机任何访问 Pixel Crew 的程序都能往会话队列留言。
- **屏幕上显示什么**：活动摘要（工具、文件、命令或查询）、会话标题、任务与统计（终端中是对话）。请勿在不信任的网络暴露端口。

## 开发

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 服务端 + Vite（<http://localhost:8181>），热重载。 |
| `npm run dev:client` | 仅 Vite（<http://localhost:5173>，可用 `?mock=1`；`/api` 代理到 8181）。 |
| `npm run demo` | `npm run dev` 并开启演示模式。 |
| `npm run build` / `npm start` | 构建并运行生产版本。 |
| `npm test` | 测试（Vitest）。 |
| `npm run typecheck` | 客户端、服务端与脚本的类型检查。 |
| `npm run i18n:check` | 强制 en / es / fr / pt-BR 四套词典 3142/3142 词条齐备。 |
| `npm run brand:check` | 检查品牌文案、顶栏像素字模、七端全名、README 完整性与全部本地相对链接。 |
| `npm run verify` | 依次运行 typecheck、i18n:check、brand:check、test、build（CI 同样执行此命令）。 |
| `claude plugin test mod/officecrew` | 插件测试（无需会话、账号或网络）；`mod/officecrew-mensagens` 同理。 |
| `claude plugin validate .` | 校验 marketplace（`.claude-plugin/marketplace.json`）；带 `mod/officecrew`、`mod/officecrew-permissoes` 或 `mod/officecrew-mensagens` 时校验插件并列出 mod 处理的事件与调用。 |
| `claude --plugin-dir mod/officecrew` | 不安装、直接从本目录加载插件开会话（修改后 `/reload-plugins`）。 |
| `npm run mod:status` | 按账号显示 marketplace、插件与已安装版本。 |
| `npm run demo:timeline` | 生成虚构时间线（演示模式模拟器）供延时回放使用。 |
| `npm run release` | 把 `package.json` 版本发布到 GitHub（tag 与 release，说明取自 `CHANGELOG.md`）。 |

不打开浏览器截图可用 `scripts/shot.mjs`（隔离的无头 Chromium，Playwright）。首次需下载浏览器（一次即可）：`npx playwright-core install chromium-headless-shell`。

```bash
node scripts/shot.mjs 'http://localhost:8181/?mock=1&speed=3' /tmp/pixel-crew.png --size 1400x900 --wait 4000
```

浏览器控制台中 `officecrew.world.debug` 提供场景调试工具（如 `officecrew.world.debug.setHour(21)` 看夜景）；打开时直接设定时刻可用 URL 参数 `?hora=21:30`。

**纯虚构数据录制延时回放**（例如录 GIF）：`npm run demo:timeline` 离线运行演示模式模拟器，录制一整天（默认昨天 9:00–19:00，上午忙、午餐闲、下午有峰值）到 `<tmp>/pixel-crew-demo/timeline/`。然后启动一个只读该目录、不显示真实会话的 Pixel Crew，打开延时回放：

```bash
npm run demo:timeline -- --data-dir /tmp/pixel-crew-demo        # 可选：--date、--start 8:30、--hours、--sessions、--seed
mkdir -p /tmp/pixel-crew-demo/vazio
OFFICECREW_DATA_DIR=/tmp/pixel-crew-demo OFFICECREW_TIMELINE=0 OFFICECREW_CLAUDE_DIRS=/tmp/pixel-crew-demo/vazio \
  OFFICECREW_PORT=4848 npm start                                 # 先 npm run build；打开 http://localhost:4848
```

`OFFICECREW_TIMELINE=0` 避免写入该目录；开启录制时超过 7 天的日期会被删除。

**发布版本**：每个版本在 [`CHANGELOG.md`](CHANGELOG.md) 中有独立小节。开发期间记在「未发布」下。发布步骤：

1. `npm version minor --no-git-tag-version`（仅修 bug 用 `patch`）升版本号。
2. 把「未发布」替换为版本号与日期（`## [1.0.0] - YYYY-MM-DD`），上方留新的空「未发布」，并更新文末链接；若 `package.json` 版本在 CHANGELOG 中没有对应小节，`npm test` 会失败。
3. 合并到 `main` 后运行 `npm run release`（需已认证的 [`gh`](https://cli.github.com/)；`-- --dry-run` 仅显示说明）。脚本创建 `v1.0.0` tag 与 release，此后用户会在界面看到「有新版本」角标。

## 故障排查

<details>
<summary><b>页面打不开，或提示「execution capability expired」</b></summary>

确认已运行 `npm run build` 且服务在跑。从带沙箱的 AI 工具启动时可能继承一次性沙箱凭据，用 `./start-clean.sh` 由外层双 fork + setsid 包裹启动。端口冲突时用 `OFFICECREW_PORT=8182 npm start`。日志在 `~/.officecrew/standalone.log`（Docker：`npm run docker:logs`）。

</details>

<details>
<summary><b>办公室是空的</b></summary>

只有最近 **30 天**内打开的会话会进场。检查 `http://localhost:8181/api/health` 的 `sources`，并看 **设置 › 工具文件夹** 的「已找到」徽章；若某目录没被检测到，设置对应的 `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`。

</details>

<details>
<summary><b>房间归属不对，或已删除的会话还在</b></summary>

房间按真实 `cwd` / `space_id` / `project_roots` 做最长路径匹配。在设置里把会话拖到正确项目，或把 `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS` 指向正确目录。删除、归档、改名与项目移动通过 200 ms 数据库与文件监听同步；核对 **设置 › 工具文件夹** 的「已找到」徽章。

</details>

<details>
<summary><b>用量显示 0 token</b></summary>

该来源不提供逐请求用量（如 TRAE CN transcript 加密）。按设计不做估算——见[账户、用量与统一口径](#账户用量与统一口径)。

</details>

<details>
<summary><b>插件不加载，或审批/消息收不到</b></summary>

运行 `npm run mod:status`：显示 Claude Code 版本（插件需 2.1.287+）与逐账号插件状态。安装前已打开的会话用 `/reload-plugins` 或重开。`"disableAllHooks": true` 或 `claude --safe-mode` 会阻止插件。旧方式用 `npm run hooks:status`；Codex hooks 需在 `/hooks` 批准，用 `npm run codex:status` 检查。

</details>

<details>
<summary><b>「端口 8181 已被占用」</b></summary>

已有另一个 Pixel Crew（Node 或 Docker）在运行。停掉它（`npm run docker:down`，或在原终端 Ctrl+C），或换端口：`OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`。

</details>

<details>
<summary><b>手机打不开</b></summary>

运行 `npm run remote:setup` 创建带登录的 HTTPS 端口，再重建容器（`npm run docker:up -- --no-build`）。手机需连同一 Wi-Fi，防火墙放行端口。`npm run remote:mdns` 广播 `https://<名称>.local`；直接用 IP 也可。

</details>

<details>
<summary><b>终端、消息或审批是灰的</b></summary>

服务端绑定在非本机地址，或设了 `OFFICECREW_TERMINAL=0`。这是安全锁：绑定 `127.0.0.1` 并通过 `http://localhost:8181` 打开。网络 IP、`OFFICECREW_ALLOWED_HOSTS` 里的名称和代理都会被拒绝。

</details>

<details>
<summary><b>Docker 中会话缺失，或关闭的会话赖着不走</b></summary>

检查 `npm run docker:up` 是否挂载了工具目录（`docker-compose.override.yml`）以及 `OFFICECREW_BIND` 为 `127.0.0.1`。macOS 上 `/Users` 以外的目录需在 Docker Desktop › Settings › Resources › File sharing 中共享。被强制退出的会话可能在 Docker 中残留，因为容器无法检查主机 PID；用 Node（`npm start`）运行会检查进程存活性。

</details>

<details>
<summary><b>World 一直是暗的或拒绝上传</b></summary>

同时设置 `OFFICECREW_WORLD=1` 与 `https://` 或 `wss://` 的 `OFFICECREW_WORLD_URL`；本地服务器用 `OFFICECREW_WORLD_DEV=1` 加 `http://127.0.0.1:<端口>` 或 `http://host.docker.internal:<端口>`。账号需已通过并创建小人；「你的大楼」卡片会显示确切拒绝原因（维护、旧版本、封禁、其他设备、未核验）。

</details>

<details>
<summary><b>npm install 因 Node 版本失败</b></summary>

需要 Node >= 22.15（推荐 `.nvmrc` 的 22.23.2）以稳定支持 `node:sqlite` 与 `zstdCompressSync`。

</details>

<details>
<summary><b>界面缺翻译</b></summary>

运行 `npm run i18n:check` 找出缺的键；新增可见文案必须用 `tr('中文原文')` 并补齐四套译文。

</details>

<details>
<summary><b>想从头开始</b></summary>

`npm run docker:down`，再 `docker volume rm officecrew_officecrew-data`（删除已保存的名称与统计），然后 `npm run docker:up`。Node 模式下停掉服务并删除 `~/.officecrew`。

</details>

## 免责声明

Pixel Crew 是独立项目，**与 Anthropic、OpenAI、腾讯、Cursor、TRAE、字节跳动、DeepSeek 或任何其他工具厂商没有关联、赞助或背书关系**。工具名称仅用于说明兼容性，商标归各自所有者。

为了显示智能体，Pixel Crew 只读取这些工具在本机写下的会话文件与数据库。其中部分格式没有官方文档，可能随工具版本变化：更新后 Pixel Crew 可能暂时部分或全部失效，需要适配。除上文明确说明的可选插件与交互能力外，项目不修改会话数据；社交生活、金币与性格特质是浏览器端的视觉模拟，不影响真实智能体。

## 致谢与许可

**Pixel Crew 站在巨人的肩膀上。** 本项目是 OfficeCrew（作者 musenli，Apache-2.0）的独立修改分支，后者又源自 Habblaud（作者 Márcio Junior，MIT）。原项目创造了像素办公室、社交模拟、终端与跨工具框架；Pixel Crew 将 **WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek** 重写为统一的进场、用量与实时同步层，并为七端补上历史提供者、每日排行榜、会话历史日历以及品牌/断链门禁。

- 完整保留 [Apache-2.0 许可](LICENSE)、[NOTICE](NOTICE) 与 `licenses/` 第三方署名（xterm.js、Pixelify Sans）
- 每个修改过的文件都带有 `Modified 2026 by nebulac666 for Pixel Crew` 声明；完整清单见 [MODIFICATIONS.md](docs/MODIFICATIONS.md)
- 保留内部技术标识（`OFFICECREW_*` 环境变量、Docker 服务名、插件名与 `~/.officecrew` 数据目录）以确保脚本和数据兼容；Pixel Crew 是独立项目，与原作者无关联或背书关系
- `client/public/assets` 中的图片由 AI 为本项目的生成，并由 `scripts/assets/` 中的脚本转成像素画

## 社交生活

当两个或更多智能体闲下来——空闲，或等待 shell 超过 40 秒——就不再各自闲逛，而是凑到一起。没人安排：每个小人有自己的**性格**、**朋友**和**对手**，决定它更愿意做什么、找谁、说什么。等待 shell 的小人只会离开工位去参加社交（独自时继续吃爆米花），并把沙漏一起带去；命令结束、或你给它发新请求时，它会通知大家「哎呀，叫我了！🏃」然后跑回工位。

<img src="docs/screenshots/social-lounge.gif" alt="休息室同时进行三场社交：沙发看电视、乒乓球赛与街机对决（动画）" style="max-width:100%;height:auto;border-radius:6px" />

### 社交圈子

| | 圈子 | 发生什么 |
| --- | --- | --- |
| 📺 | **休息室电视** | 足球、肥皂剧或动画片，配沙发上的爆米花。足球赛中球迷随屏幕闪烁的「GOL」欢呼（或为对方进球叹气）；肥皂剧时冒出小爱心和「不会吧！😱」。爱打盹的人可能在沙发上睡着。 |
| 🎮 | **电子游戏** | 两人各握手柄坐沙发，电视分屏（赛车或格斗），三局两胜，带垃圾话（「这延迟怎么回事?!」）和观众。 |
| 👾 | **街机** | 休息室两台街机前单局对决。 |
| 🏓 | **乒乓球** | 最多 5 分，球来回飞，比分出现在气泡里（「3 × 2 🏓」），桌后还有观众。 |
| ☕ | **厨房闲聊** | 各自拿咖啡（或水）坐到长桌：带同事名字的八卦（「看到晓雯的 commit 了吗？👀」）、笑话（全桌大笑）、工作话题（「周五部署？😈」）以及应景的感慨。 |
| 💬 | **聊天** | 两位同事站在大堂、厨房或休息室的角落说话。 |
| ✊ | **石头剪刀布赌金币** | 「Jo… Ken… Po!」，头顶出现手势，赢家庆祝、金币从输家飞过来；输家不服，好胜的人会要求再来一局，平局重来。路过的人可能停下来围观。 |
| 💄 | **洗手间镜子** | 涂口红或梳头，镜子映出脸，最后闪一下光。可独自或两人（「借我梳子用下？」）。 |

<img src="docs/screenshots/social-rps.png" alt="大堂里的石头剪刀布：手势与金币气泡，旁边有同事围观" style="max-width:100%;height:auto;border-radius:6px" /> · <img src="docs/screenshots/social-kitchen.png" alt="厨房长桌旁，四位同事端着咖啡聊天" style="max-width:100%;height:auto;border-radius:6px" />

<img src="docs/screenshots/social-mirror.png" alt="洗手台前两位同事对着镜子整理仪容" style="max-width:100%;height:auto;border-radius:6px" /> · <img src="docs/screenshots/social-drawer.png" alt="智能体详情中的社交生活区：正在参加的活动、金币、特质、口头禅、友谊与宿敌" style="max-width:100%;height:auto;border-radius:6px" />

### 性格

每个智能体按自己的种子抽到 **2 或 3 个特质**（任何浏览器里都是同一个人）：

🏆 好胜 · 🎲 爱赌 · 🎮 游戏 · 📺 影视 · 🗣️ 八卦 · 💄 爱美 · ☕ 咖啡因 · 😂 搞笑 · 🏓 运动 · 🙈 害羞 · 💰 节俭 · 😴 爱睡 · 🧘 淡定 · 📚 阅读

特质影响选择（爱看电视的开电视、爱运动的叫人打乒乓球）、叫谁（朋友找朋友、对手互相挑战）、说什么，甚至谁玩得更好。每个小人还有一句口头禅（「搞定！」「写代码啦！」）。悬停详情里的特质可查看其作用。

### 金币

虚构金币（🪙），只为让下注更有趣：

| 事件 | 金币 |
| --- | --- |
| **到办公室** | 🪙100（子智能体 🪙30） |
| **完成任务**（任务列表一项） | +🪙10 |
| **处理请求**（结束一轮） | +🪙5 |
| **子智能体交付结果** | +🪙15 |
| **石头剪刀布下注**（对手间或爱赌者之间） | 输家输多少，赢家得多少（不超过余额较少者） |

每次收益在头顶显示「+🪙10」，对局与下注进入动态流。余额、战绩与宣言保存在**当前浏览器**的 `localStorage`（每个浏览器有各自的经济，下注在此抽取），并在智能体离开 3 天后清除。

> 这一切都是 Pixel Crew 在演戏：真实智能体照常工作，不受任何影响。

---

<p align="center">
  <sub>献给想看见智能体究竟在做什么的人。</sub>
</p>

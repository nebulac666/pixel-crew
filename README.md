<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and MODIFICATIONS.md. -->

<p align="center">
  <img src="client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew 图标：一栋像素风小楼" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>别再让 AI 躲在终端里。</strong><br />
  把 WorkBuddy、Codex、Claude Code 等 7 款编程助手请进同一间像素办公室——<br />
  谁在写代码、谁在等你拍板、谁调了子智能体、谁今天摸鱼，一眼看完。
</p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white" />
  <img alt="零运行时依赖" src="https://img.shields.io/badge/%E8%BF%90%E8%A1%8C%E6%97%B6%E4%BE%9D%E8%B5%96-0-f08a3c" />
  <img alt="7 端统一" src="https://img.shields.io/badge/%E7%BB%9F%E4%B8%80%E9%80%82%E9%85%8D-7%20%E7%AB%AF-8e44ad" />
  <img alt="界面语言" src="https://img.shields.io/badge/%E7%95%8C%E9%9D%A2-%E4%B8%AD%20%C2%B7%20EN%20%C2%B7%20PT%20%C2%B7%20ES%20%C2%B7%20FR-4aa8e8" />
  <img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="docs/screenshots/office.gif" width="860" alt="Pixel Crew 办公室动画：小人在工位上打字，子智能体带着标记和气泡活动" />
</p>

---

## 为什么是 Pixel Crew

你同时开着好几个 AI 助手，派了子任务，离开屏幕十分钟回来——**谁干完了、谁卡住了、谁在等你回话、昨晚那笔 token 到底花在哪**，全靠翻一堆终端和数据库。

Pixel Crew 把这些散落的会话文件变成一间**有空间感的实时仪表盘**：

```
  +-------------------------------------------------------------------+
  |  Pixel Crew           会话 14 · 工作中 3 · 等待你 1       用量刷新 2 分钟前 |
  +---------------+------------------------+---------------------------+
  | 赚赚赚          |  日常生活               |  股票量化                  |
  |  [A股短线] 打字  |  [交接] 等你拍板        |  [因子回测] shell          |
  |  [研报] 子智能体 |  [积分自动领取] 空闲    |  [复盘] 休息中             |
  |  历史 1.2M · 今日 86K | 历史 412K · 今日 0 | 历史 980K · 今日 152K    |
  +---------------+------------------------+---------------------------+
  |                          每日看板 / 详情抽屉                          |
  |  历史 token 榜 · 历史工时榜 · 今日 token 榜 · 今日工时榜 · 今日摸鱼榜      |
  +-------------------------------------------------------------------+
```

**全部只读本机会话文件，不读凭据、不上传内容、默认只监听 `127.0.0.1`。**

## 五个让你回不去的细节

| | 能力 | 怎么做到 |
|---|---|---|
| **01** | **7 端同口径进场** | WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek 走同一套 30 天窗口、命名、房间归属、状态机与实时同步 |
| **02** | **算得清的 token 账** | 逐请求求和**含缓存命中**的总处理量（input + output + cache read + cache creation），不是只看输出；本地自然日归 30 天 / 7 天 / 当天 |
| **03** | **房间按真实项目汇总** | 房间用量 = 该 `cwd` 下**全部历史会话**（含已删/归档），而不是只算当前坐着的那一小人；父子调用拆分「本人 / 调用的子智能体」 |
| **04** | **每日看板与摸鱼榜** | 历史 token、历史工作时间、今日 token、今日工作时间四榜 + 今日摸鱼榜，冠亚季军标识，点击直达详情 |
| **05** | **真的实时** | 200ms 数据库监听 + 文件监听 + 5 分钟用量轮询；新增/删除/归档/改名/拖入项目即时同步，不留幽灵小人 |

## 数据口径（不含糊）

| 指标 | 口径 |
|---|---|
| `token` | 每条请求 `input + output + cache_read_input + cache_creation_input`，按 `message.id` 去重后求和 |
| 工作时长 | 相邻真实活动间隔 ≤ 30 分钟合并为一段，跨段累计；与 token 同窗口展示「历史 XX分钟 · 今日 XX分钟」 |
| 空闲起点 | 从**上次工作结束**算起（`lastWorkEndAt`），不是从会话创建算起；等待团队成员仍记为工作中 |
| 积分消耗 | 从 `session_usage.credit_json` 按请求时间归本地自然日，顶栏直接显示 `XX分` |
| 房间归属 | 真实 `cwd` / `space_id` / `project_roots` 最长路径匹配；会话拖入别的项目，小人立刻搬家 |
| 刷新节奏 | 会话 200ms DB watch / 文件 watch；用量统一 5 分钟刷新，右上角显示「多久前刷新」 |
| 不估算 | 读不到 token 的来源保持 0，绝不编造统计 |

## 两分钟跑起来

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

打开 **<http://127.0.0.1:8181>**。

`./start-clean.sh` 会清掉沙箱注入的临时变量并以 detached 方式脱离当前终端常驻，适合在带沙箱的 AI 工具里启动；也可以直接 `npm start` 或用 Docker：

```bash
npm run docker:up      # 只挂载检测到的工具目录（只读），跟随 Docker 自启
```

没有真实会话也能先看效果：`OFFICECREW_DEMO=1 npm run dev`。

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

> 7 端之外，各自独立的 CLI 数据目录（如 `~/.workbuddy-cli`、`~/.trae-cli`、`~/.doubao-cli`）也会在目录不同时接入，避免同一批会话出现两次。

## 常用功能

- **点开小人 / 房间**：看工具调用、对话原文、用量明细（本人 / 子智能体）、启动时间
- **每日看板**：四榜 + 今日摸鱼榜，前三名有冠亚季军标识，点击直达详情
- **办公室发消息 / 批准权限**：仅限本机回环地址启用；Codex 走 `codex queue`，Claude Code 可通过 `npm run mod:install` 装插件
- **主题与回放**：多套节日主题、白天黑夜、当日延时摄影回放
- **四语言全覆盖**：界面支持中 / 英 / 葡 / 西 / 法；四套词典 3133/3133 覆盖并有强制一致性测试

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
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_CURSOR_DIR` | 按平台自动 | 其余四家数据根 |
| `OFFICECREW_LANG` | 跟随系统 | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1`（仅本机） | `0` 关闭终端与发消息 |
| `OFFICECREW_WORLD` | `0` | `1` 开启线上世界（需同时配置 `OFFICECREW_WORLD_URL`） |

历史配置项与完整说明见 [上游原始英文文档](docs/upstream/README.en.md)。

## 开发

```bash
npm run typecheck   # 类型检查
npm test            # 2086 通过（194 个测试文件，0 失败）
npm run i18n:check  # 四套词典 3133/3133 覆盖
npm run build       # 构建 dist/
```

服务端 `server/`（Node 内置模块，零运行时依赖），前端 `client/`，共享协议 `shared/`；界面文案统一走 `tr('中文原文')`。

## 致谢与许可

**Pixel Crew 站在巨人的肩膀上。** 本项目是 [OfficeCrew](https://github.com/musenli-agent/officecrew)（作者 musenli，Apache-2.0）的独立改造分支，并承袭自 [Habblaud](https://github.com/marmottajr/habblaud)（作者 Márcio Junior，MIT）。原项目搭好了像素办公室、社交模拟、终端与跨工具框架；Pixel Crew 在此基础上把 WorkBuddy 等 7 端重写为统一口径的实时统计与同步适配。

- 完整保留上游 `LICENSE`（Apache-2.0）、`NOTICE` 与 `licenses/` 第三方许可（xterm.js、Pixelify Sans 等）
- 所有修改过的文件均带有显著 `Modified 2026 by nebulac666 for Pixel Crew` 声明，完整清单见 [MODIFICATIONS.md](MODIFICATIONS.md)
- 保留内部技术标识（`officecrew` 包名、`OFFICECREW_*` 环境变量、Docker 服务名）以确保上游脚本兼容；对外品牌独立为 Pixel Crew，与上游官方无关

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

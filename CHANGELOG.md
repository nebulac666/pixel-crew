# 更新日志

这里记录 Pixel Crew 每个版本更新了什么（从 1.0.0 起）。每个版本在本文件中都有对应的章节，章节内容会成为
GitHub release 的发布说明（`npm run release`），Pixel Crew 在 **设置 › 关于 › 查看更新内容** 中打开它。

格式遵循 Keep a Changelog，版本号遵循语义化版本（SemVer）：修复问题升最后一位（0.2.**1**），新增功能升中间一位（0.**3**.0）。

## [未发布]

暂无未发布变更。

## [1.0.2] - 2026-12-30

### 修复

- **DeepSeek / 豆包工作 token 重复计数**：按 DeepSeek 与火山方舟官方口径，`prompt_tokens` / `input_tokens` 已包含缓存命中，缓存字段只是明细；旧解析会把缓存命中再加一遍。现按来源区分：DeepSeek、豆包工作、TRAE CN 直接取官方 `total`（缺 `total` 时取 `input + output`），Cursor、Claude Code 分项相加，Codex、WorkBuddy 沿用 `total_tokens`。
- **五语言 README token 口径**：中文、English、Español、Français、Português 同步说明「含缓存命中但不重复计数」，与代码一致。
- **测试稳定性**：`desktop-history.test.ts` 中写死 `2026-12-27` 的 TRAE 摘要时间改为相对当前时间生成，避免跨天后掉出查询窗口；新增 DeepSeek 官方 `usage` 与豆包火山口径的用量解析用例。

## [1.0.1] - 2026-12-28

### 修复

- **DeepSeek 帮助口径**：帮助面板及英语 / 西班牙语 / 法语 / 葡萄牙语词典中的「8 小时内有活动进场」统一改为「最近 30 天内有活动进场」，与代码及五语言 README 一致。
- **World 配置说明**：源码注释与类型说明去除预置服务端地址，明确需同时设置 `OFFICECREW_WORLD=1` 与有效的 `OFFICECREW_WORLD_URL`。
- **锁定文件与更新日志**：`package-lock.json` 包名称改为 `pixel-crew`，替换上游遗留的 `CHANGELOG.md`（原含旧版本口径与上游发布说明）。

### 文档与截图

- **五语言 README 完整对齐**：以中文 README 为唯一基准同步 English / Español / Français / Português，补齐新增功能、修正已修改功能、删除已取消功能，并逐项说明七端差异；多语言 README 归入 `docs/readme/`。
- **项目自拍截图**：新增 `scripts/shots.mjs` 与 `scripts/world-shots.mjs`，实拍 31 张 Pixel Crew 自有截图并替换上游旧品牌图片，五语言 README 全部引用。
- **独立品牌**：移除用户可见的上游外链与失效语言徽章，合规归属声明仅保留于 `LICENSE`、`NOTICE`、`docs/MODIFICATIONS.md` 与源码归属注释。

### 稳定性与门禁

- **CI**：改用 `.nvmrc` 的 Node 22.23.2，最低版本提升至 22.15（满足 `node:sqlite` 与 `zstdCompressSync`），并恢复工作流中的多语言与品牌完整性门禁。
- **校验**：`brand-audit.mjs` 增加全级别标题锚点与本地链接完整性校验（269 条链接）；稳定 `watchWorkBuddyDb` 在高并发下的文件监听测试。

## [1.0.0] - 2026-12-28

### 新增

- **七端智能体接入**：WorkBuddy、Codex、Claude Code、Cursor、TRAE CN、豆包工作、DeepSeek，各自有独立的数据来源、识别方式与差异说明；桌面端与 CLI 变体按同一账号去重。
- **统一进场与房间**：七端统一按最近 30 天内有活动进场；房间取真实项目目录（`cwd`），删除、移动、改名即时同步离场或换房；会话存续期优先显示真实会话标题（48 字符），手动命名不被覆盖，空标题才用随机姓名。
- **统一用量与工时口径**：token 含缓存命中；工时按 30 分钟活动间隔切分；积分按本地自然日结算；空闲时长从 `lastWorkEndAt` 计算；连续 8 小时无新活动离场，回来后仍是同一个人。
- **父子与看板**：父小人汇总本人及子智能体的活动与用量；顶栏账号用量、每日看板与摸鱼榜共享同一套统计函数。
- **会话历史**：日历图标按日期查询（最近 7 / 30 / 90 天或自选起止），七端均进入会话历史日历与交付物索引。
- **帮助与文档**：帮助面板补齐七端独立章节；简体中文 / English / Português / Español / Français 五语言 README 与 3142 条界面文案全覆盖；31 张项目自拍截图与五语言一一对应。
- **Pixel Crew World**：默认关闭且不预置服务端地址，需同时设置 `OFFICECREW_WORLD=1` 与 `OFFICECREW_WORLD_URL` 才启用；使用条款、隐私政策与申诉入口指向本仓库。
- **桌面与运维**：桌面端打包（macOS / Windows / Linux）、后台常驻启动脚本 `start-clean.sh`、Docker 仅接入 Claude Code 与 Codex 两源、CI 与品牌及多语言完整性门禁。

### 合规

- 独立品牌 **Pixel Crew / nebulac666**，基于 OfficeCrew（Apache-2.0）改造；合规归属声明仅保留于 `LICENSE`、`NOTICE`、`docs/MODIFICATIONS.md` 与源码归属注释。

[未发布]: https://github.com/nebulac666/pixel-crew/compare/v1.0.2...HEAD
[1.0.2]: https://github.com/nebulac666/pixel-crew/releases/tag/v1.0.2
[1.0.1]: https://github.com/nebulac666/pixel-crew/releases/tag/v1.0.1
[1.0.0]: https://github.com/nebulac666/pixel-crew/releases/tag/v1.0.0

<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew logo: a pixel-art office building" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Your AI agents shouldn't hide in terminals.</strong><br />
  Bring <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek</b> into one live pixel office-<br />
  see who is coding, who is waiting for you, who spawned sub-agents, and who slacked off today.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <b>English</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zero runtime dependencies" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="Seven tools unified" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Apache-2.0 license" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Pixel Crew office overview: PixelCrew wordmark in the top bar, project and agent list on the left, rooms mapped to real projects with characters typing, waiting and taking breaks" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Pixel Crew office animation: characters typing at their desks, SUB-badged sub-agents at work, and speech bubbles showing live tool calls" />
</p>

---

## Contents

- [Why Pixel Crew](#why-pixel-crew)
- [Installation](#installation)
- [Optional workflow integrations](#optional-workflow-integrations)
- [What you see](#what-you-see)
- [Interacting from the office](#interacting-from-the-office)
- [Data definitions, no hand-waving](#data-definitions-no-hand-waving)
- [Supported tools & read boundaries](#supported-tools--read-boundaries)
- [More to explore](#more-to-explore)
- [Privacy & security](#privacy--security)
- [How it works](#how-it-works)
- [Configuration quick reference](#configuration-quick-reference)
- [Development & verification](#development--verification)
- [Troubleshooting](#troubleshooting)
- [Credits & license](#credits--license)

## Why Pixel Crew

Running WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek at the same time, delegating sub-tasks, then stepping away for ten minutes - **who finished, who is stuck, who is waiting for your call, and where yesterday's tokens went** used to mean digging through terminals and databases.

Pixel Crew reads only the local session files those tools already write and turns them into a **spatial live dashboard**: every real project is a room, every session is a named character that types, raises a hand, and takes a break. No plugins required, no session data modified, **bound to `127.0.0.1` by default**.

## Installation

### Requirements

- **Node.js >= 22.15** (built-in `node:sqlite` and `zstdCompressSync`; 22.23.2 from `.nvmrc` recommended)
- macOS / Linux / Windows, with at least one of the seven tools used locally
- Zero runtime dependencies (server code uses Node built-ins only)

### 60-second quick start

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Open **<http://127.0.0.1:8181>**.

### Ways to start

| Method | Command | When to use |
|---|---|---|
| Sandboxed launch | `./start-clean.sh` | Clears `NODE_OPTIONS` and one-time sandbox credentials so Node uses real filesystem access |
| Normal launch | `npm start` | Already built, no sandbox injection |
| Development | `npm run dev` | Restart on source changes |
| Demo mode | `OFFICECREW_DEMO=1 npm run dev` | Preview with simulated sessions when no real ones exist yet |
| Docker | `npm run docker:up` | Mounts only detected tool directories, read-only; `npm run docker:down` stops, `npm run docker:logs` follows logs |
| Desktop (experimental) | `npm run electron:dev` | Electron wrapper; packaging commands in `package.json` |

To keep the service **detached from the terminal** inside a sandboxed AI tool, wrap `start-clean.sh` with an outer double fork + setsid; `start-clean.sh` itself only clears the environment and `exec`s the server.

### Updating and uninstalling

```bash
git pull
npm install
npm run build
# Restart the service; data under ~/.officecrew is preserved
```

Settings > About checks for new versions every 6 hours (`OFFICECREW_UPDATE_CHECK=0` disables it). To uninstall, stop the service, run any `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` commands you need, then remove the project directory. `~/.officecrew` holds display names, timelapse and daily stats; remove it only if you want to drop that data too.

## Optional workflow integrations

The seven tools work without installing anything. These add-ons are optional and only write local files:

| Command | What it does |
|---|---|
| `npm run mod:install` | Installs the Pixel Crew plugin for Claude Code accounts (usage reminders, `/officecrew`, permission approval, office messages); `mod:status`, `mod:uninstall` |
| `npm run usage:install` | Hooks statusline to capture 5-hour and weekly plan usage in real time; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Installs PermissionRequest and notification hooks so you can approve/deny from the office; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Installs Codex integration; `npm run codex:bridge` bridges messages in Docker (`codex queue`); `codex:status`, `codex:uninstall` |
| `npm run remote:setup` | Configures a second port with login and HTTPS for phone access on your LAN; `npm run remote:mdns` advertises the address |

## What you see

- **One rulebook for seven tools** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek share the same 30-day admission window, naming, room assignment, state machine, real-time sync and session history calendar
- **Character states** — typing (running tools), waiting for approval (hand raised), waiting on teammates, idle (lounge), offline; bubbles show the current tool call and wait reason, sub-agents carry a `SUB` badge
- **Rooms and desks** — each real `cwd` / space is a room; drag a session to another project and the character moves immediately; rename, delete and archive sync instantly with no ghost characters
- **Token math you can audit** — per-request `input + output + cache_read_input + cache_creation_input` (cache hits included), bucketed by local calendar day into 30 days / 7 days / today
- **Room totals by real project** — room usage covers **all historical sessions under that `cwd`** (including deleted/archived ones), not just the character currently sitting there; details split "self / sub-agents"
- **Daily leaderboards and slacker board** — historical tokens, historical work time, today's tokens, today's work time, plus today's slacker board, with medal badges and click-through to details
- **Themes, day/night and timelapse** — seasonal themes, day and night lighting, daily timelapse recording (`OFFICECREW_TIMELINE=0` disables it); optional sound effects
- **GitHub in the office** — reads local GitHub events and surfaces merged PRs or failed CI as banners and desk notices
- **Actually real-time** — 200 ms DB + file watchers and 5-minute usage polling; additions, deletions, archives, renames and project moves sync immediately
- **No estimates, no fabrication** — sources without readable token data stay at 0; the UI ships in English, 简体中文, Português, Español and Français with 3142/3142 key coverage enforced by tests

## Interacting from the office

Every capability that **acts on sessions** (terminal, messages, permission approval, character editor, interactive terminal) is enabled only when the server binds to `127.0.0.1` and `OFFICECREW_TERMINAL` is not disabled. Exposing the port to the network turns them all off with no way to force them back on.

- **Open a character or room** — tool calls, transcripts, usage breakdown (self / sub-agents), start time
- **Read-only terminal** — inspect transcripts for WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek; secrets in commands are redacted before reaching the browser
- **Send messages / approve permissions** — loopback only; Codex uses `codex queue`, Claude Code uses `npm run mod:install` or `hooks:install`; `OFFICECREW_MENSAGENS=0` disables office messages alone
- **Interactive terminal (off by default)** — `OFFICECREW_PTY=1` enables taking over, spawning and ending Claude Code sessions (local only, not in Docker); `OFFICECREW_CLAUDE_BIN` selects the executable
- **Edit characters** — display name, letter, color, traits and catchphrase, saved in `~/.officecrew/names.json`
- **Dictation** — input box supports speech-to-text (requires local Whisper / ffmpeg; set `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN` if needed)
- **Interface language** — switch between English, 简体中文, Português, Español and Français in Settings

## Data definitions, no hand-waving

| Metric | Definition |
|---|---|
| `token` | Sum of `input + output + cache_read_input + cache_creation_input` per request, deduplicated by `message.id` |
| Work time | Adjacent real activities with <= 30 min gap merge into one segment; segments sum up, shown as "history XX min · today XX min" alongside tokens |
| Idle start | Measured from **last work end** (`lastWorkEndAt`), not session creation; waiting on teammates still counts as working |
| Credits spent | From `session_usage.credit_json` bucketed by request time into local calendar days, shown as `XX分` in the top bar (WorkBuddy only for now) |
| Room assignment | Longest-path match on real `cwd` / `space_id` / `project_roots`; dragging a session moves the character immediately |
| Refresh cadence | 200 ms DB / file watch for sessions; 5-minute usage polling with "refreshed X ago" in the top right |
| Plan usage | Claude Code 5-hour / weekly windows from local statusline capture or cache, marked stale after 30 min; never fabricated as 0% |
| No estimates | Sources with unreadable token data stay at 0, never guessed |

## Supported tools & read boundaries

| Tool | Admission & sync | Usage & history |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + sidebar space ownership + automation naming, 30-day sessions | Per-request tokens, credits spent, real state machine, sub-agents, read-only terminal |
| **Codex** | `~/.codex` rollout + longest `project_roots` match | Per-request tokens (with cache), parent/child thread merge, work time, usage and leaderboards |
| **Claude Code** | `~/.claude/projects` + custom titles, 30-day sessions | Per-request tokens (with cache), permission requests, sub-agents, read-only terminal |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | JSONL per-request tokens and work time |
| **TRAE CN** | `~/.trae-cn` sessions and workspace records | `session_memory` + command-execution + hook events; raw transcripts are encrypted, unreadable tokens stay 0 |
| **Doubao Work** | `Application Support/DoubaoWork` session directories | `trajectory.jsonl` per-request tokens and work time |
| **DeepSeek** | `~/.dsh` session directories (zstd decompression) | `session.v4.jsonl.zstd` per-request tokens and work time |

> Beyond these seven, separate CLI data directories (e.g. `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) are also admitted when their paths differ, so the same sessions never appear twice.
>
> **Honest limits**: Cursor, TRAE CN, Doubao Work and DeepSeek are read-only — no two-way messages, permission approval, fine-grained waiting-shell states or separate sub-agent characters; TRAE CN transcripts are encrypted so tokens stay at 0 without estimation; credits spent are available for WorkBuddy only.

## More to explore

- **Session history calendar** — query by date for the last 7 / 30 / 90 days or a custom range; shared index and deliverable list across all seven tools
- **Daily leaderboards** — four boards + today's slacker board, medal badges, click-through to details
- **Themes & timelapse** — seasonal themes, day/night, daily timelapse playback
- **Settings > Show office & agents** — hide specific rooms or characters (visuals, sidebar, feed and counts together, without changing local stats)
- **Settings > Tool folders** — actual paths with a "Found" badge; override in `~/.officecrew/paths.json` as well
- **Redaction before display** — tokens, secrets, JWTs and URL passwords in commands are replaced with `***`

## Privacy & security

- **Read-only source of truth** — only reads the session files and local databases those tools already write; **no credentials read, no content uploaded**
- **Local by default** — binds to `127.0.0.1`; exposing the port automatically disables terminal, approval and messaging capabilities
- **Redaction before display** — tokens, secrets, JWTs and URL passwords in commands are replaced with `***` before reaching the browser
- **Host / Origin guard** — accepts only `localhost`, `*.localhost`, IPs and names explicitly listed in `OFFICECREW_ALLOWED_HOSTS`
- **Optional remote access** — a second port with login and HTTPS exists only after you explicitly run `npm run remote:setup`; scope controlled by `OFFICECREW_REMOTE_ALLOW`
- **World off by default** — without both `OFFICECREW_WORLD=1` and `OFFICECREW_WORLD_URL`, not a single byte leaves the machine; the exact list of what can leave is in `docs/world/privacidade.md`

## How it works

```text
Local session files / databases (read-only)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ 200 ms DB watch + file watch + 5-minute usage polling
        ↓
  server/sources/  unified admission, naming, rooms, state machine,
                   tokens / work time / credits, self vs subagent totals
        ↓
  server/model/office.ts  office snapshot (rooms, desks, characters, activity, daily stats)
        ↓  SSE /api/stream
  client/  pixel office, detail drawer, daily leaderboards, history calendar
```

- `server/` uses Node built-ins only (zero runtime dependencies); `client/` is the frontend; `shared/` holds common code and dictionaries.
- Session paths are managed via `OFFICECREW_*_DIR` and Settings; `~/.officecrew` only stores display names, timelapse, stats and tool path overrides.
- All UI strings go through `tr('中文原文')`; `npm run i18n:check` enforces key parity across the four translations.

## Configuration quick reference

All variables use the `OFFICECREW_` prefix and can live in `.env`; tool folders edited in Settings are written to `~/.officecrew/paths.json`, and environment variables take precedence. Full server-side documentation is in `server/README.md`.

### Listening & security

| Variable | Default | Purpose |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Port and interface; non-loopback disables terminal and messages |
| `OFFICECREW_BIND` | Compose: `127.0.0.1` | Docker only: host interface for the published port; terminal enabled only on loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Extra accepted `Host`/`Origin` names (comma-separated) |
| `OFFICECREW_TERMINAL` | on (local only) | `0` disables terminal, approvals and messages (cannot enable when exposed) |
| `OFFICECREW_MENSAGENS` | follows terminal | `0` disables office messages only |
| `OFFICECREW_PTY` | off | `1` enables interactive terminal (local only, not in Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Seconds a permission hook waits for an office reply (5-1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Allowed phone actions: `permissions` / `messages` / `terminal` / `spawn` / `none` |

### Tool directories & admission windows

| Variable | Default | Purpose |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | WorkBuddy data root and admission window in days |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | auto / `30` | Comma-separated Claude Code account dirs and days |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | auto / `30` | Codex account dirs and days |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | platform default / `30` | Cursor data root and days |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | TRAE CN data root and days |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / platform default | TRAE hook events and workspaceStorage |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | platform default / `30` | Doubao Work data root and days |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | DeepSeek data root and days (`DSH_HOME` also honored) |
| `OFFICECREW_ACCOUNTS` | — | JSON to customize account names, letters and colors |

### Features & appearance

| Variable | Default | Purpose |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Own state (display names, timelapse, daily stats, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Usage files written by statusline tap or mod |
| `OFFICECREW_TIMELINE` | on | `0` disables timelapse recording |
| `OFFICECREW_LANG` | system language | Server text language: `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | off | `1` starts in demo mode |
| `OFFICECREW_CODEX` | on | `0` disables the Codex source |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` in PATH | Executables for message delivery and interactive terminal |
| `OFFICECREW_UPDATE_CHECK` | on | `0` disables the 6-hour version check |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | off / — | Needs `1` plus an `https://` or `wss://` URL to enable online World |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` means PIDs belong to the host and are not checked |

## Development & verification

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed (198 test files, 2 skipped)
npm run i18n:check  # 3142/3142 keys across en / es / fr / pt-BR
npm run brand:check # brand, relative links, wordmark bitmap and leftover-file checks
npm run build       # build dist/
```

- Layout: `client/` frontend, `server/` backend, `shared/` common code and dictionaries, `scripts/` build/install/gate scripts, `mod/` Claude Code plugins, `electron/` desktop wrapper, `docs/` documentation.
- All visible text goes through `tr('中文原文')`; `npm run brand:check` prevents brand regressions (top-bar pixel wordmark, five-locale READMEs, seven tool names and local links).
- CI lives in `.github/workflows/ci.yml`, installs Node from `.nvmrc` and runs typecheck, i18n:check, test, build and brand:check in order.

## Troubleshooting

| Symptom | Cause & fix |
|---|---|
| Page won't open | Ensure `npm run build` ran and the service is up; check port conflicts with `OFFICECREW_PORT=8182 npm start`, or inspect `~/.officecrew/standalone.log` |
| "execution capability expired" after launch | Inherited a one-time sandbox credential from an AI tool; use `./start-clean.sh` wrapped with an outer double fork + setsid |
| A tool's characters are missing | No sessions in the last 30 days, or its data directory wasn't detected; check the "Found" badge in Settings > Tool folders, or set the matching `OFFICECREW_*_DIR` |
| Terminal, messages or approvals are greyed out | Bound outside loopback (`OFFICECREW_HOST`/`OFFICECREW_BIND`) or `OFFICECREW_TERMINAL=0`; this is a safety lock — bind `127.0.0.1` to restore |
| Tokens show 0 | The source exposes no per-request usage (e.g. TRAE CN is encrypted); no estimation by design — see the tool table above |
| Room assignment looks wrong | Rooms use longest-path matching on real `cwd` / `space_id` / `project_roots`; drag the session to the correct project in Settings |
| Docker sees no sessions | Check that `npm run docker:up` mounted the tool directories and that `OFFICECREW_BIND` is `127.0.0.1` |
| `npm install` fails on Node version | Requires Node >= 22.15 (22.23.2 from `.nvmrc` recommended) for stable `node:sqlite` and `zstdCompressSync` |
| Missing UI translation | Run `npm run i18n:check` to find missing keys; new visible strings must use `tr('中文原文')` plus all four translations |

## Credits & license

**Pixel Crew stands on the shoulders of giants.** This is an independent modified fork of OfficeCrew by musenli (Apache-2.0), itself derived from Habblaud by Márcio Junior (MIT). The original project created the pixel office, social simulation, terminal and cross-tool framework; Pixel Crew rewrites **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek** into a unified admission, usage and real-time sync layer, and adds history providers and daily leaderboards for all seven.

- Upstream `LICENSE` (Apache-2.0), `NOTICE` and `licenses/` third-party attributions (xterm.js, Pixelify Sans) are preserved in full
- Every modified file carries a prominent `Modified 2026 by nebulac666 for Pixel Crew` notice; the complete list is in [MODIFICATIONS.md](../MODIFICATIONS.md)
- Internal identifiers (`OFFICECREW_*` env vars, Docker service name, plugin names and `~/.officecrew` data dir) are kept for script and data compatibility; Pixel Crew is an independent project, not affiliated with or endorsed by the original authors

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

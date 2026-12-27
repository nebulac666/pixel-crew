<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew logo: a pixel-art office building" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Your AI agents shouldn't hide in terminals.</strong><br />
  Put <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek</b> in one live pixel office —<br />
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

## Why Pixel Crew

Running WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek at the same time, delegating sub-tasks, then stepping away for ten minutes — **who finished, who is stuck, who is waiting for your call, and where yesterday's tokens went** used to mean digging through terminals and databases.

Pixel Crew reads only the local session files those tools already write and turns them into a **spatial live dashboard**: every real project is a room, every session is a named character that types, raises a hand, and takes a break. No plugins required, no session data modified, **bound to `127.0.0.1` by default**.

## 60-second quick start

**Requires** Node.js ≥ 22.15 (built-in `node:sqlite`), macOS / Linux / Windows, and at least one of the tools above used locally.

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Open **<http://127.0.0.1:8181>**.

- `./start-clean.sh` clears sandbox-injected environment variables, ideal for launching from sandboxed AI tools; wrap it with double fork + setsid to detach from the terminal, or just run `npm start`.
- Docker: `npm run docker:up` (mounts only detected tool directories, read-only).
- No real sessions yet? `OFFICECREW_DEMO=1 npm run dev` shows synthetic data.

## What you see

- **Seven tools, one rulebook** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek share one 30-day admission window, naming, room mapping, state machine, live sync and session history calendar
- **Token accounting that adds up** — per-request sum of `input + output + cache_read_input + cache_creation_input` (including cache hits), bucketed by local calendar day into 30d / 7d / today
- **Room totals by real cwd** — a room's usage aggregates **all historical sessions** under that path, including deleted or archived ones; details split into "self" and "sub-agents"
- **Daily leaderboard** — four rankings (all-time tokens, all-time work time, today's tokens, today's work time) plus a "today's slackers" board, with medals for the top three
- **Actually live** — 200 ms DB watch + file watch + 5-minute usage refresh; create / delete / archive / rename / move syncs immediately with no ghost characters
- **No estimates, no fabrication** — sources without readable token data stay at 0; the UI ships in English, 简体中文, Português, Español and Français with 3142/3142 key coverage enforced by tests

## Data definitions, no hand-waving

| Metric | Definition |
|---|---|
| `token` | Per-request `input + output + cache_read_input + cache_creation_input`, deduplicated by `message.id` |
| Work time | Adjacent real activities ≤ 30 minutes apart merge into one span, summed across spans; shown alongside tokens as "all-time Xm · today Ym" |
| Idle start | From **last work end** (`lastWorkEndAt`), not session creation; waiting for teammates still counts as working |
| Credit usage | From `session_usage.credit_json` by request time in local calendar days, shown in the top bar |
| Room mapping | Longest-path match on real `cwd` / `space_id` / `project_roots`; moving a session to another project moves the character immediately |
| Refresh cadence | 200 ms DB watch / file watch for sessions; 5-minute usage refresh with "last refreshed" in the top-right |
| Unknown stays 0 | Sources where tokens cannot be read stay 0 — never estimated |

## Supported tools & read boundaries

| Tool | Admission & sync | Usage & history |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + space rooms + automation names, 30-day sessions | Per-request tokens, credit consumption, real state machine, sub-agents, read-only terminal |
| **Codex** | `~/.codex` rollouts + `project_roots` longest-match | Per-request tokens (incl. cache), parent/child thread attribution, work time, leaderboard |
| **Claude Code** | `~/.claude/projects` + custom titles, 30-day sessions | Per-request tokens (incl. cache), permission requests, sub-agents, read-only terminal |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | JSONL per-request tokens and work time |
| **TRAE CN** | `~/.trae-cn` sessions and workspace records | `session_memory` + command-execution + hook events; encrypted transcripts stay at 0, never estimated |
| **Doubao Work** | `Application Support/DoubaoWork` session directories | `trajectory.jsonl` per-request tokens and work time |
| **DeepSeek** | `~/.dsh` session directories (zstd) | `session.v4.jsonl.zstd` per-request tokens and work time |

> Separate CLI data directories outside those seven tools (such as `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) are also picked up when distinct, so the same sessions never appear twice.
>
> **Honest limits**: Cursor, TRAE CN, Doubao Work and DeepSeek are read-only views — no two-way messaging, permission approvals, fine-grained waiting-shell states or separate sub-agent characters; TRAE CN transcripts are encrypted so tokens stay at 0; credit consumption is available for WorkBuddy only.

## More to explore

- **Click a character / room**: tool calls, raw conversation, usage breakdown (self / sub-agents), start time
- **Daily leaderboard**: four rankings + today's slackers, medals for the top three, click through to details
- **Message agents / approve permissions**: loopback-only; Codex uses `codex queue`, Claude Code via `npm run mod:install`
- **Themes & replay**: seasonal themes, day/night cycle, same-day timelapse replay
- **UI language switch**: English / 简体中文 / Português / Español / Français in Settings

## Privacy & security

- **Read-only facts**: session files and local databases only; no credentials, no uploads
- **Loopback by default**: exposing the port automatically disables terminal, approvals and messaging
- **Redaction before render**: tokens, keys, JWTs and URL passwords become `***` before reaching the browser
- **World off by default**: no network traffic unless both `OFFICECREW_WORLD=1` and `OFFICECREW_WORLD_URL` are set

## Configuration quick reference

All variables use the `OFFICECREW_` prefix and can live in `.env`:

| Variable | Default | Purpose |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Listen port and address |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` | Own data (display names, replay, daily stats) |
| `OFFICECREW_WORKBUDDY_DAYS` / `*_DAYS` | `30` | Admission window per tool |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CODEX_DIRS` | auto | Comma-separated account directories |
| `OFFICECREW_WORKBUDDY_DIR` | `~/.workbuddy` | WorkBuddy data root |
| `OFFICECREW_TRAE_DIR` | platform default | TRAE CN data root |
| `OFFICECREW_DOUBAO_DIR` | platform default | Doubao Work data root |
| `OFFICECREW_DEEPSEEK_DIR` | platform default | DeepSeek data root |
| `OFFICECREW_CURSOR_DIR` | platform default | Cursor data root |
| `OFFICECREW_LANG` | follows system | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1` (loopback only) | `0` disables terminal and messaging |
| `OFFICECREW_WORLD` | `0` | `1` enables online World (also requires `OFFICECREW_WORLD_URL`) |

Historical configuration options are archived in the [upstream OfficeCrew repository](https://github.com/musenli-agent/officecrew).

## Development & verification

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 passed, 198 files, 0 failed
npm run i18n:check # 3142/3142 keys across en / es / fr / pt-BR
npm run build      # builds dist/
```

Server `server/` (Node built-ins, zero runtime dependencies), client `client/`, shared protocol `shared/`. `npm run brand:check` guards against brand regressions including the topbar pixel wordmark and image assets.

## Credits & license

**Pixel Crew stands on the shoulders of giants.** This is an independent modified fork of [OfficeCrew](https://github.com/musenli-agent/officecrew) by musenli (Apache-2.0), itself derived from [Habblaud](https://github.com/marmottajr/habblaud) by Márcio Junior (MIT). The original project created the pixel office, social simulation, terminal and cross-tool framework; Pixel Crew rewrites **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek** into a unified admission, usage and real-time sync layer, and adds history providers and daily leaderboards for all seven.

- Upstream `LICENSE` (Apache-2.0), `NOTICE` and `licenses/` third-party attributions (xterm.js, Pixelify Sans) are preserved in full
- Every modified file carries a prominent `Modified 2026 by nebulac666 for Pixel Crew` notice; the complete list is in [MODIFICATIONS.md](../MODIFICATIONS.md)
- Internal identifiers (`officecrew` package name, `OFFICECREW_*` env vars, Docker service name) are kept for upstream script compatibility; Pixel Crew is an independent project, not affiliated with or endorsed by the original authors

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

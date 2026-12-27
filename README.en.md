<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and MODIFICATIONS.md. -->

<p align="center">
  <img src="client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew logo: a pixel-art office building" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Your AI agents shouldn't hide in terminals.</strong><br />
  Put WorkBuddy, Codex, Claude Code and four more tools in one live pixel office —<br />
  see who is coding, who is waiting for you, who spawned sub-agents, and who slacked off today.
</p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zero runtime dependencies" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="7 tools unified" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="docs/screenshots/office.gif" width="860" alt="Pixel Crew office animation" />
</p>

---

## Why Pixel Crew

Every project is a room, every session is a character. Characters type, raise a hand when they need your decision, delegate to sub-agents, and take a break when work ends. Everything runs **read-only on your machine**: no credentials read, nothing uploaded, bound to `127.0.0.1` by default.

## What's different

| | Feature | How |
|---|---|---|
| **01** | **Seven tools, one rulebook** | WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek share one 30-day admission window, naming, room mapping, state machine and live sync |
| **02** | **Token accounting that adds up** | Per-request sum **including cache reads and cache creation** (`input + output + cache_read + cache_creation`), bucketed by local calendar day into 30d / 7d / today |
| **03** | **Room totals by real cwd** | A room's usage aggregates **all historical sessions** under that path, including deleted or archived ones; details split into "self" and "sub-agents" |
| **04** | **Daily leaderboard** | Four rankings (all-time tokens, all-time work time, today's tokens, today's work time) plus a "today's slackers" board, with medals for the top three |
| **05** | **Actually live** | 200 ms DB watch + file watch + 5-minute usage refresh; create / delete / archive / rename / move syncs immediately with no ghost characters |

## Quick start

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Then open **<http://127.0.0.1:8181>**. `./start-clean.sh` clears sandbox-injected environment variables and detaches from the terminal so the service stays up. `npm run docker:up` is available for a read-only Docker setup. Try `OFFICECREW_DEMO=1 npm run dev` for synthetic data.

## Supported tools

| Tool | Admission & sync | Usage & history |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + space rooms + automation names | Per-request tokens, credit consumption, real state machine, sub-agents, read-only terminal |
| **Codex** | `~/.codex` rollouts + `project_roots` longest-match | Per-request tokens (incl. cache), parent/child thread attribution, work time, leaderboard |
| **Claude Code** | `~/.claude/projects` + custom titles | Per-request tokens (incl. cache), permission requests, sub-agents, read-only terminal |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | JSONL per-request tokens and work time |
| **TRAE CN** | `~/.trae-cn` sessions and workspace records | `session_memory` + command-execution + hook events; encrypted transcripts stay at 0, never estimated |
| **Doubao Work** | `Application Support/DoubaoWork` session directories | `trajectory.jsonl` per-request tokens and work time |
| **DeepSeek** | `~/.dsh` session directories (zstd) | `session.v4.jsonl.zstd` per-request tokens and work time |

## Privacy & security

- **Read-only facts**: session files and local databases only; no credentials, no uploads
- **Loopback by default**: exposing the port automatically disables terminal, approvals and messaging
- **Redaction before render**: tokens, keys, JWTs and URL passwords become `***` before reaching the browser
- **World off by default**: no network traffic unless both `OFFICECREW_WORLD=1` and `OFFICECREW_WORLD_URL` are set

## Development

```bash
npm run typecheck   # zero errors
npm test            # 2086 passed, 194 files, 0 failed
npm run i18n:check  # 3133/3133 keys in en / es / fr / pt-BR
npm run build
```

## Credits & license

**Pixel Crew stands on the shoulders of giants.** This is an independent modified fork of [OfficeCrew](https://github.com/musenli-agent/officecrew) by musenli (Apache-2.0), itself derived from [Habblaud](https://github.com/marmottajr/habblaud) by Márcio Junior (MIT). The original project created the pixel office, social simulation, terminal and cross-tool framework; Pixel Crew rewrites WorkBuddy and the other six integrations into a unified admission, usage and real-time sync layer.

- Upstream `LICENSE` (Apache-2.0), `NOTICE` and `licenses/` third-party attributions (xterm.js, Pixelify Sans) are preserved in full
- Every modified file carries a prominent `Modified 2026 by nebulac666 for Pixel Crew` notice; the complete list is in [MODIFICATIONS.md](MODIFICATIONS.md)
- Internal identifiers (`officecrew` package name, `OFFICECREW_*` env vars, Docker service name) are kept for upstream script compatibility; Pixel Crew is an independent project, not affiliated with or endorsed by the original authors

Full upstream documentation is archived under [`docs/upstream/`](docs/upstream/).

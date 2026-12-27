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
- [What the office looks like](#what-the-office-looks-like)
- [Installation](#installation)
- [Optional workflow integrations](#optional-workflow-integrations)
- [What you see](#what-you-see)
- [Interacting from the office](#interacting-from-the-office)
- [Data definitions, no hand-waving](#data-definitions-no-hand-waving)
- [Supported tools & read boundaries](#supported-tools--read-boundaries)
- [Social life](#social-life)
- [Pixel Crew World](#pixel-crew-world)
- [More to explore](#more-to-explore)
- [Privacy & security](#privacy--security)
- [How it works](#how-it-works)
- [Configuration quick reference](#configuration-quick-reference)
- [Development & verification](#development--verification)
- [Troubleshooting](#troubleshooting)
- [Disclaimer](#disclaimer)
- [Credits & license](#credits--license)

## Why Pixel Crew

Running WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek at the same time, delegating sub-tasks, then stepping away for ten minutes - **who finished, who is stuck, who is waiting for your call, and where yesterday's tokens went** used to mean digging through terminals and databases.

Pixel Crew reads only the local session files those tools already write and turns them into a **spatial live dashboard**: every real project is a room, every session is a named character that types, raises a hand, and takes a break. No plugins required, no session data modified, **bound to `127.0.0.1` by default**.

## What the office looks like

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Pixel Crew office overview" />
</p>

- **The building**: a lobby with elevators, a kitchen, restrooms and a lounge; each project with an open session gets a room along the hallway. Counters and usage sit at the top, rooms and agents on the left, the activity feed at the bottom.
- **Character details**: open a character to see its current activity, tasks with progress, sub-agents, timeline and stats; top-bar counters aggregate usage per account while the feed scrolls through live tool calls.
- **Collaboration in plain sight**: subagents are coworkers with their own names and `SUB` badges. They arrive by elevator, work in the project's room and, when they finish, walk over to the agent that called them to deliver the result (📦) before leaving.
- **Needs you**: when an agent is waiting for a permission or an answer in the terminal, it rushes to its desk and raises a hand, with a blinking alert and an on-screen notice (optionally with sound and a browser notification). You can approve, answer or send the next instruction right there.
- **Waiting on shell**: when the agent finishes its turn but leaves a command running (tests, build, deploy…), it stays at its desk with an hourglass flipping over its head and a bubble showing the command and elapsed time. It eats popcorn watching the terminal; after 3 min it crosses its arms and spins in its chair; after 10 min it gathers cobwebs; after 25 min it dozes off. When the command finishes, it celebrates with confetti - or gets a rain cloud if it failed.
- **The lights go out**: when you close a project's last session, the last character walks to the light switch, turns off the lights and leaves by elevator - and the room is taken apart, becoming a garden until a new project arrives. If the garden ended up between two rooms, the farthest room moves there, so the building has no gaps and shrinks on its own.
- **Day and night, on your phone**: window skies and lighting follow local time; the interface adapts to small screens with a room drawer and a bottom-up detail sheet.
- **Demo mode**: `OFFICECREW_DEMO=1 npm run dev` previews the office with fictional projects, people and accounts without touching real sessions.

> The two images above are Pixel Crew's own first-screen captures (with the PixelCrew top bar); the exact details of your office follow your local machine.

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

### Open on your phone (optional, with login and HTTPS)

```bash
npm run remote:setup             # generates a local CA, server cert, username and scrypt password hash in .env
npm run remote:mdns              # advertises https://<name>.local (optional)
npm run docker:up -- --no-build  # recreate the container to publish the new port (Docker)
npm run remote:setup -- --off    # disable the phone port
```

The second port has HTTPS, a username and password, and an `HttpOnly` / `SameSite=Strict` / `Secure` HMAC-signed cookie. Only the scrypt hash is stored; the CA key stays in `~/.officecrew/remote-tls/ca` and never enters the container. What is allowed on that port comes from `OFFICECREW_REMOTE_ALLOW` (default `permissions`; also `messages`, `terminal`, `spawn`, `none`). Plugin and host-helper routes, the character editor and room renaming never work through the phone port.

### What Docker mounts

`npm run docker:up` detects accounts on the host and generates an untracked `docker-compose.override.yml` that mounts **only session and transcript directories, read-only**: Claude Code `sessions/` and `projects/`; Codex `sessions/`, `archived_sessions/` and `thread-writer-locks/`; `~/.officecrew/usage/`. Account folders are never mounted whole (they hold credentials and settings), and Codex `auth.json`, `config.toml`, logs and SQLite databases are excluded. The container runs as an unprivileged user with a read-only filesystem, `cap_drop: ALL` and `no-new-privileges`.

### Updating and uninstalling

```bash
git pull
npm install
npm run build
# Restart the service; data under ~/.officecrew is preserved
```

Settings > About checks for new versions every 6 hours (`OFFICECREW_UPDATE_CHECK=0` disables it). To uninstall, stop the service, run any `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` / `remote:setup -- --off` commands you need, then remove the project directory. `~/.officecrew` holds display names, timelapse and daily stats; remove it only if you want to drop that data too.

## Optional workflow integrations

The seven tools work without installing anything. These add-ons only write local files:

| Command | What it does |
|---|---|
| `npm run mod:install` | Installs the Pixel Crew plugin for Claude Code accounts (usage reminders, `/officecrew`, permission approval, office messages); `mod:status`, `mod:uninstall` |
| `npm run mod:install -- --sem-permissoes` | Installs usage and messages without handling permission approval |
| `npm run mod:install -- --sem-mensagens` | Installs usage and approval without office messages |
| `npm run usage:install` | On Claude Code older than 2.1.287, taps the statusline for live 5-hour / weekly plan usage; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | On older Claude Code, installs the `PermissionRequest` hook for approvals and answers; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Installs Codex hooks (session, tool, approval, end of turn); `codex:status`, `codex:uninstall`; `npm run codex:bridge` bridges messages in Docker |
| `npm run remote:setup` | Configures a second port with login and HTTPS for phone access; `remote:mdns` advertises the address |

The plugin requires **Claude Code 2.1.287 or newer** (`claude --version`). Sessions already open load it with `/reload-plugins` (or when reopened). The legacy installers back up `settings.json` before editing it; `mod:install` removes the old tap and hook so nothing captures usage or answers twice. Codex hooks must be approved in `/hooks`; they run through the login shell, so the installer picks a Node 22+ (or pass `--node <path>`). All installers point to this folder: move the folder and run them again.

## What you see

- **One rulebook for seven tools** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek share the same 30-day admission window, naming, room assignment, state machine, real-time sync and session history calendar
- **Character states** — typing (running tools), waiting for approval (hand raised), waiting on teammates, idle (lounge), offline; bubbles show the current tool call and wait reason, sub-agents carry a `SUB` badge
- **Rooms and desks** — each real `cwd` / space is a room; drag a session to another project and the character moves immediately; rename, delete and archive sync instantly with no ghost characters
- **Token math you can audit** — per-request `input + output + cache_read_input + cache_creation_input` (cache hits included), bucketed by local calendar day into 30 days / 7 days / today
- **Room totals by real project** — room usage covers **all historical sessions under that `cwd`** (including deleted/archived ones), not just the character currently sitting there; details split "self / sub-agents"
- **Daily leaderboards and slacker board** — historical tokens, historical work time, today's tokens, today's work time, plus today's slacker board, with medal badges and click-through to details
- **Themes, day/night and timelapse** — seasonal themes, day and night lighting, daily timelapse recording (`OFFICECREW_TIMELINE=0` disables it); optional sound effects
- **GitHub in the office** — reads local GitHub events from transcripts and surfaces merged PRs or failed CI as banners and desk notices; no GitHub API or token needed
- **Actually real-time** — 200 ms DB + file watchers and 5-minute usage polling; additions, deletions, archives, renames and project moves sync immediately
- **No estimates, no fabrication** — sources without readable token data stay at 0; the UI ships in English, 简体中文, Português, Español and Français with 3142/3142 key coverage enforced by tests

## Interacting from the office

Every capability that **acts on sessions** (terminal, messages, permission approval, character editor, interactive terminal) is enabled only when the server binds to `127.0.0.1` and `OFFICECREW_TERMINAL` is not disabled. Exposing the port to the network turns them all off with no way to force them back on.

### Character states and details

Open a character for tool calls, transcripts, usage breakdown (self / sub-agents), start time, task list and its social-life section. Waiting for approval raises a hand with a blinking alert; waiting on a shell shows an hourglass and the elapsed time.

### Read-only terminal

Inspect transcripts for WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek. Bearer tokens, `TOKEN=`, `sk-…`, `ghp_…`, `AKIA…` keys, JWTs and URL passwords are replaced with `***` before reaching the browser, and long texts are truncated. The terminal is served only on loopback from `localhost` / `127.0.0.1`; network IPs and names from `OFFICECREW_ALLOWED_HOSTS` are refused.

### Approving permissions and answering questions

With `mod:install` (or legacy `hooks:install`), permission requests and questions are diverted to the office with the full command or diff: approve, deny or answer. When in doubt - server down, error, timeout - the hook exits without deciding and the terminal decides. Default timeout is 300 seconds (`OFFICECREW_PERMISSION_TIMEOUT`). On shared computers, install with `mod:install -- --sem-permissoes` instead.

### Sending messages

A message enters the session as if you had typed it: Codex uses `codex queue`, Claude Code uses the `officecrew-mensagens` plugin or `hooks:install`. Message text is not saved and disappears from the server on delivery. `OFFICECREW_MENSAGENS=0` disables office messages alone. Note that any program on this machine able to reach `http://localhost:8181` - including a running agent - can leave a message for a session with the plugin; don't install it on shared computers or with unsupervised agents.

### Interactive terminal (off by default)

`OFFICECREW_PTY=1` enables taking over, spawning and ending Claude Code sessions in any folder, including `!command` shell execution; `OFFICECREW_CLAUDE_BIN` selects the executable. Local only, not in Docker, with the same safeguards as the terminal. Before ending an external process, the server checks that the PID is still that Claude Code (same start time and executable). Leave it off on shared computers.

### Characters, rooms and languages

- **Edit characters**: display name, letter, color, traits and catchphrase, saved in `~/.officecrew/names.json`; "back to random" restores a random identity
- **Rename rooms**: `POST /api/rooms/rename` saves to `rooms.json` in the data folder; empty restores the folder name
- **Interface language**: switch between English, 简体中文, Português, Español and Français in Settings; server text language is `OFFICECREW_LANG`
- **Dictation**: the input box supports speech-to-text via local Whisper / ffmpeg; set `OFFICECREW_WHISPER_BIN` and `OFFICECREW_FFMPEG_BIN` if needed

### Themes, sounds, timelapse and demo

Settings offers seasonal themes, day/night, sound effects and timelapse playback; `OFFICECREW_TIMELINE=0` disables recording and timeline files are deleted after 7 days. Demo mode (`OFFICECREW_DEMO=1`) uses fictional data and never enters real stats.

### GitHub in the office and "My day"

GitHub events come from transcript lines (`git push`, `gh pr create|merge|checks`, `gh run watch|view`, `gh release create`, and Claude Code's `gitOperation`): opened/merged PRs and releases trigger a 12-second celebration effect; red CI raises an alarm until green CI appears or 10 minutes pass. Failed, blocked or interrupted commands produce no event. "My day" aggregates time per status, projects, accounts, hours, waits, tokens and cost, keeping only aggregate numbers for 30 days with no conversation content.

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

## Social life

When two or more agents have nothing to do - idle, or waiting on a shell for more than 40 seconds - they get together. Each character draws **2 or 3 personality traits** from its seed (it's the same person in any browser), plus friends and rivals, which decides what it prefers to do, with whom and what it says. An agent waiting on a shell only leaves its desk for a hangout and takes its hourglass along; when the command finishes, it runs back.

| | Hangout | What happens |
|---|---|---|
| 📺 | **TV in the lounge** | Soccer, a soap opera or cartoons with popcorn; soccer fans cheer at "GOL", nap lovers may fall asleep on the couch |
| 🎮 | **Video games** | Two on the couch with controllers, split-screen racing or fighting, best of 3, trash talk and fans |
| 👾 | **Arcade** | A single duel at the lounge's two arcade machines |
| 🏓 | **Ping-pong** | Up to 5 points, ball going back and forth, score in bubbles, fans behind the table |
| ☕ | **Kitchen chat** | Coffee or water at the long table: gossip with coworkers' names, jokes, work talk and time-of-day lines |
| 💬 | **Chat** | Two coworkers standing in a corner of the lobby, kitchen or lounge |
| ✊ | **Rock-paper-scissors for coins** | "Jo… Ken… Po!", hand signs over their heads, coins fly from loser to winner, ties go again |
| 💄 | **Bathroom mirror** | Lipstick or a comb with the face reflected in the mirror and a sparkle; solo or in pairs |

**14 personality traits**: 🏆 Competition · 🎲 Betting · 🎮 Games · 📺 TV & shows · 🗣️ Gossip · 💄 Vanity · ☕ Caffeine · 😂 Jokes · 🏓 Sports · 🙈 Shyness · 💰 Thrift · 😴 Naps · 🧘 Calm · 📚 Reading. Traits change what each one chooses, whom they call, what they say and even who plays better; each character also has a catchphrase, and hovering a trait shows its effect.

**Made-up coins 🪙** (purely visual, no effect on real agents): arrive with 🪙100 (subagents 🪙30), +🪙10 per completed task, +🪙5 per handled request, +🪙15 when a subagent delivers a result, plus rock-paper-scissors bets capped by the smaller balance. Coins, records, traits and the ledger live in **this browser's** `localStorage` and are forgotten 3 days after the agent leaves.

## Pixel Crew World

World is an online pixel-art city where every Pixel Crew becomes a building, lit up live while the agents work. **It is off by default with no predefined server**, enabled only by setting both `OFFICECREW_WORLD=1` and `OFFICECREW_WORLD_URL` (`https://` or `wss://`; with `OFFICECREW_WORLD_DEV=1` a local `http://127.0.0.1:<port>` or `http://host.docker.internal:<port>` is allowed). **Nothing leaves your computer until you create an account and sign in**; `OFFICECREW_WORLD=0` hides all routes and UI.

### Configuration and account

| Variable | Default | Purpose |
|---|---|---|
| `OFFICECREW_WORLD_URL` | — | World server address, `https://` or `wss://` only, no path; empty keeps World off |
| `OFFICECREW_WORLD` | off | `1` enables all World routes and UI |
| `OFFICECREW_WORLD_DEV` | off | `1` allows a local World server without TLS |

Sign up in the top-bar World window with e-mail, player name (3–20 chars, unique in the world), password (>= 12 chars; leaked passwords are refused), a 6-digit e-mail code, and acceptance of the [Terms of Use](../../docs/world/termos.md) and [Privacy Policy](../../docs/world/privacidade.md). Accounts join a waitlist and are approved in batches; an open client checks automatically every 30 minutes. The device token lives only in `<dataDir>/world.json` (mode 600) and appears only in the `Authorization: Bearer` header and WebSocket `hello` - never in the browser, snapshot, logs or URL.

### Privacy boundary

From the building, only this goes out: the theme, one floor per open room (with a random code that changes daily), and for each agent the tool, status, appearance, drawn name and the band of tasks completed that day. Paths, project names, titles, commands, messages, code, cost, model, branch and account identity never leave. The field-by-field list is in [privacidade.md](../../docs/world/privacidade.md); "See what was sent" in the UI shows the exact JSON and byte size of the last upload (`GET /api/world/last-uplink`).

### Building, city, visits and light social

- **Building**: once approved with a character created, the building goes up over WebSocket and follows the office live. The "Your building" card shows connection, floors, agents, last upload and refusal reasons; "unverified" buildings stay out of leaderboards and can be disputed.
- **Visibility**: live (floors, counters, status) or discreet mode (lit/dark and floor count only); close visits, hide country, show tokens only in bands (or off), leaderboard and knock notifications are opt-in.
- **City**: the top-bar World button swaps the office for the city; move with arrows/WASD or by clicking, with a minimap in the corner. Near a door, **Enter (E)** enters the owner's live office with made-up room names, view only and no work content.
- **Light social**: no free text anywhere - **L** likes the building by the door, **G** opens the greeting wheel (10 pre-made greetings translated for the reader), **K** knocks on doors of owners who accept it; one of 8 stamps per building per day at the front desk; a weekly city goal thermometer with fireworks when reached; the "While you were away" card shows counts of visits, likes and stamps, never who.
- **Pause, leave, delete, export**: pause turns the building off immediately while keeping the lot; leaving removes the building but keeps account and character; deleting an account requires an e-mail code and erases `world.json` locally; "Download my data" exports what the World holds about your account once a day.
- **Truthful data**: the World only works if buildings are real; inventing or inflating floors, agents, statuses, tokens or characters breaks the Terms of Use and gets the account banned. Protocol details: [`shared/world/README.md`](../../shared/world/README.md).

## More to explore

- **Session history calendar** — query by date for the last 7 / 30 / 90 days or a custom range; shared index and deliverable list across all seven tools
- **Daily leaderboards** — four boards + today's slacker board, medal badges, click-through to details
- **Themes & timelapse** — seasonal themes, day/night, daily timelapse playback
- **Settings > Show office & agents** — hide specific rooms or characters (visuals, sidebar, feed and counts together, without changing local stats)
- **Settings > Tool folders** — actual paths with a "Found" badge; override in `~/.officecrew/paths.json` as well
- **Redaction before display** — tokens, secrets, JWTs and URL passwords in commands are replaced with `***`

## Privacy & security

- **Read-only source of truth** — only reads the session files and local databases those tools already write; **no credentials read, no content uploaded**; the only writes come from installers you run, which back up `settings.json` first
- **Local by default** — binds to `127.0.0.1`; exposing the port automatically disables terminal, approval, messaging, character editing and room renaming, with no way to force them back on
- **Redaction before display** — Bearer tokens, `-u user:pass`, `TOKEN=`, `sk-…`, `ghp_…`, `AKIA…` keys, JWTs and URL passwords become `***` before reaching the browser
- **Host / Origin guard** — accepts only `localhost`, `*.localhost`, IPs and names explicitly listed in `OFFICECREW_ALLOWED_HOSTS`, blocking DNS rebinding and cross-origin POSTs; the page cannot be embedded
- **Local-only terminal** — transcripts and ended-session titles leave the server only with a loopback bind and a `localhost` / `127.0.0.1` request; network IPs and proxy hostnames are refused; `OFFICECREW_TERMINAL=0` turns it off for good
- **Approval and messaging caveat** — any program on this machine able to reach `http://localhost:8181` (including a running agent) can approve requests or leave messages; on shared computers or with unsupervised agents, don't install those plugins or use `OFFICECREW_MENSAGENS=0`
- **Timelapse and stats** — timelapse stores only one-line summaries, statuses, titles and account usage already shown on screen, with no e-mails, full commands or conversations, and deletes them after 7 days; "My day" keeps aggregate numbers for 30 days
- **Phone with login, opt-in** — exists only after `npm run remote:setup`: HTTPS, username/password with scrypt hash and signed cookie, allowlist via `OFFICECREW_REMOTE_ALLOW`; the CA key never leaves this machine
- **World, off by default** — needs both `OFFICECREW_WORLD=1` and `OFFICECREW_WORLD_URL`; the closed list of fields that can leave is in [privacidade.md](../../docs/world/privacidade.md)
- **No telemetry, version check only** — an anonymous request every 6 hours to the public GitHub releases API (no session data, no token); `OFFICECREW_UPDATE_CHECK=0` disables it

## How it works

```text
Local session files / databases (read-only)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ 200 ms DB + file watch + 5-minute usage polling
        ↓
  server/sources/  unified admission, naming, rooms, state machine,
                   tokens / work time / credits, self vs subagent totals
        ↓
  server/model/office.ts  office snapshot (rooms, desks, characters, activity, daily stats)
        ↓  SSE /api/stream
  client/  pixel office, detail drawer, daily leaderboards, history calendar, social simulation
```

### Code structure

| Directory | Contents |
|---|---|
| `shared/` | Protocol types, shared helpers, activity labels, four locale dictionaries, World protocol |
| `server/` | Pure Node HTTP + SSE server, seven tool sources, office model, installers |
| `client/src/art` | Procedurally generated pixel art (characters, furniture, floors, walls) |
| `client/src/world` | Canvas office simulation, shell waits, social hangouts, city and visits |
| `client/src/ui` | Top bar, sidebar, detail drawer, settings, help, leaderboards |
| `scripts/` | Build, Docker, installers, screenshots, brand gate |
| `mod/`, `.claude-plugin/` | Claude Code plugins and marketplace manifest |
| `electron/` | Desktop wrapper |

### Main API

| Route | Description |
|---|---|
| `GET /api/stream` | SSE with `snapshot`, `feed` and `notice` events |
| `GET /api/snapshot` | Current office state |
| `GET /api/agents/:id` | Agent details with up to 200 activities |
| `GET /api/agents/:id/terminal` | Terminal SSE (`init` / `append`); local access only |
| `PUT` / `DELETE /api/agents/:id/character` | Edit character / back to random; local only |
| `GET /api/sessions/recent` | Last 7 days of history; `/api/sessions/:account/:sessionId/terminal` for a transcript |
| `GET /api/stats?day=YYYY-MM-DD`, `/api/stats/days` | "My day" stats and recorded days |
| `GET /api/timeline/days`, `/api/timeline/:day` | Timelapse days and a day's gzipped JSONL |
| `GET /api/health` | Version, demo, Docker, terminal, approvals, messages, sources and usage status |
| `POST /api/demo` | `{"enabled": true \| false}` toggles simulated agents |
| `POST /api/rooms/rename` | Rename a room (`rooms.json`); local only |
| `GET /api/mod/summary` | Summary for the Claude Code mod (version, agents, who needs you) |
| `/api/permissions…`, `/api/messages…`, `/api/mod/inbox…` | Office approvals and messages; local only |
| `/api/codex/events`, `/api/codex/bridge/poll`, `/ack` | Codex hooks and Docker message bridge |
| `/api/world/*` | World status, pause/resume/leave, last uplink, account and data export (local port only) |

More server details in [`server/README.md`](../../server/README.md).

## Configuration quick reference

All variables use the `OFFICECREW_` prefix and can live in `.env`; tool folders edited in Settings are written to `~/.officecrew/paths.json`, and environment variables take precedence. Full server-side documentation is in [`server/README.md`](../../server/README.md).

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
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Phone username and scrypt password hash written by `remote:setup` |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | generated by `remote:setup` | Phone HTTPS port and bind address |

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
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Executables for dictation |
| `OFFICECREW_UPDATE_CHECK` | on | `0` disables the 6-hour version check |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | off / — | Needs `1` plus an `https://` or `wss://` URL to enable online World |
| `OFFICECREW_WORLD_DEV` | off | `1` allows a local World server without TLS |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` means PIDs belong to the host and are not checked |

## Development & verification

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed (198 test files, 2 skipped)
npm run i18n:check  # 3142/3142 keys across en / es / fr / pt-BR
npm run brand:check # brand, relative links, wordmark bitmap and leftover-file checks
npm run build       # build dist/
```

- All visible text goes through `tr('中文原文')`; `npm run i18n:check` enforces key parity across the four translations.
- `npm run brand:check` audits 216 source/built files, the top-bar pixel wordmark, five-locale READMEs, seven tool names and every local relative link.
- CI lives in `.github/workflows/ci.yml`, installs Node from `.nvmrc` and runs typecheck, i18n:check, test, build and brand:check in order.

## Troubleshooting

<details>
<summary><b>The page won't open, or says "execution capability expired"</b></summary>

Ensure `npm run build` ran and the service is up. When launched from an AI tool sandbox, it may inherit a one-time sandbox credential; use `./start-clean.sh` wrapped with an outer double fork + setsid. On a port conflict, use `OFFICECREW_PORT=8182 npm start`. Logs are in `~/.officecrew/standalone.log` (Docker: `npm run docker:logs`).

</details>

<details>
<summary><b>The office is empty</b></summary>

Only sessions opened in the last 30 days show up. Check `http://localhost:8181/api/health` (`sources`), and look for the "Found" badge in Settings > Tool folders; if a directory wasn't detected, set the matching `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`.

</details>

<details>
<summary><b>Usage shows 0 tokens</b></summary>

That source exposes no per-request usage (for example TRAE CN transcripts are encrypted). No estimation by design - see the tool table above.

</details>

<details>
<summary><b>Terminal, messages or approvals are greyed out</b></summary>

The server is bound outside loopback or `OFFICECREW_TERMINAL=0`. This is a safety lock: bind `127.0.0.1` and open `http://localhost:8181`. Network IPs, names from `OFFICECREW_ALLOWED_HOSTS` and proxies are refused.

</details>

<details>
<summary><b>The plugin doesn't load, or approvals / messages don't arrive</b></summary>

Run `npm run mod:status`: it reports the Claude Code version (2.1.287+ required) and per-account plugin status. In sessions opened before install, run `/reload-plugins` or reopen. `"disableAllHooks": true` or `claude --safe-mode` blocks plugins. Legacy installs use `npm run hooks:status`; Codex hooks need approval in `/hooks` and can be checked with `npm run codex:status`.

</details>

<details>
<summary><b>"Port 8181 is already in use"</b></summary>

Another Pixel Crew (Node or Docker) is already running. Stop it (`npm run docker:down`, or Ctrl+C in the original terminal) or use another port: `OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`.

</details>

<details>
<summary><b>It doesn't open on my phone</b></summary>

Run `npm run remote:setup` to create the login-protected HTTPS port, then recreate the container (`npm run docker:up -- --no-build`). Keep the phone on the same Wi-Fi and allow the port through the firewall. `npm run remote:mdns` advertises `https://<name>.local`; connecting by IP also works.

</details>

<details>
<summary><b>In Docker, sessions are missing or a closed session stays</b></summary>

Check that `npm run docker:up` mounted the tool directories (`docker-compose.override.yml`) and that `OFFICECREW_BIND` is `127.0.0.1`. On macOS, folders outside `/Users` must be shared in Docker Desktop > Settings > Resources > File sharing. A force-quit session can linger in Docker because the container cannot check host PIDs; running with Node (`npm start`) checks process liveness.

</details>

<details>
<summary><b>Room assignment looks wrong</b></summary>

Rooms use longest-path matching on real `cwd` / `space_id` / `project_roots`. Drag the session to the correct project in Settings, or point `OFFICECREW_*_DIRS` to the right directory.

</details>

<details>
<summary><b>World stays dark or refuses an upload</b></summary>

Set both `OFFICECREW_WORLD=1` and an `https://` or `wss://` `OFFICECREW_WORLD_URL`; for a local server use `OFFICECREW_WORLD_DEV=1` with `http://127.0.0.1:<port>` or `http://host.docker.internal:<port>`. The account must be approved with a character created; the "Your building" card shows the exact refusal reason (maintenance, old version, banned, other device, unverified).

</details>

<details>
<summary><b>npm install fails on the Node version</b></summary>

Requires Node >= 22.15 (22.23.2 from `.nvmrc` recommended) for stable `node:sqlite` and `zstdCompressSync`.

</details>

<details>
<summary><b>Missing UI translation</b></summary>

Run `npm run i18n:check` to find missing keys; new visible strings must use `tr('中文原文')` plus all four translations.

</details>

<details>
<summary><b>I want to start from scratch</b></summary>

`npm run docker:down`, then `docker volume rm officecrew_officecrew-data` (deletes saved names and stats) and `npm run docker:up`. In Node mode, stop the service and remove `~/.officecrew`.

</details>

## Disclaimer

Pixel Crew is an independent project, **not affiliated with, sponsored or endorsed by Anthropic, OpenAI, Tencent, Cursor, TRAE, ByteDance, DeepSeek or any other tool vendor**. Tool names are used only to describe compatibility and remain trademarks of their owners.

To show the agents, Pixel Crew only reads the local session files those tools write (some formats are undocumented and may change after a tool update). Except for the optional plugins and interactive capabilities explicitly described above, the project does not modify session data; social life, coins and personality traits are a browser-side visual simulation with no effect on real agents.

## Credits & license

**Pixel Crew stands on the shoulders of giants.** This is an independent modified fork of OfficeCrew by musenli (Apache-2.0), itself derived from Habblaud by Márcio Junior (MIT). The original project created the pixel office, social simulation, terminal and cross-tool framework; Pixel Crew rewrites **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek** into a unified admission, usage and real-time sync layer, and adds history providers and daily leaderboards for all seven.

- Upstream `LICENSE` (Apache-2.0), `NOTICE` and `licenses/` third-party attributions (xterm.js, Pixelify Sans) are preserved in full
- Every modified file carries a prominent `Modified 2026 by nebulac666 for Pixel Crew` notice; the complete list is in [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Internal identifiers (`OFFICECREW_*` env vars, Docker service name, plugin names and `~/.officecrew` data dir) are kept for script and data compatibility; Pixel Crew is an independent project, not affiliated with or endorsed by the original authors

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>

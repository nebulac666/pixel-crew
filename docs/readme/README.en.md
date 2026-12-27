<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Pixel Crew logo: a pixel-art office building" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <b>The live pixel office for WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek agents.</b><br />
  Each real project becomes a room, and each agent becomes a named pixel-art character that shows, in real time, what it's doing.
</p>

<p align="center"><a href="../../README.md">简体中文</a> · <b>English</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-ready-2496ed?logo=docker&logoColor=white" />
  <img alt="Zero runtime dependencies" src="https://img.shields.io/badge/runtime%20dependencies-0-f08a3c" />
  <img alt="Seven tools unified" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Interface in Simplified Chinese, English, Spanish, French and Portuguese" src="https://img.shields.io/badge/interface-ZH%20%C2%B7%20EN%20%C2%B7%20ES%20%C2%B7%20FR%20%C2%B7%20PT-4aa8e8" />
</p>

<p align="center">
  <img src="../../docs/screenshots/overview.png" width="860" alt="Pixel Crew office overview: PixelCrew top bar, project and agent list on the left, rooms mapped to real projects with characters typing, waiting and taking breaks" style="max-width:100%;height:auto;border-radius:6px" />
</p>

<p align="center">
  <img src="../../docs/screenshots/office.gif" width="860" alt="Pixel Crew office animation: characters typing at their desks, SUB-badged sub-agents at work, and speech bubbles showing live tool calls" style="max-width:100%;height:auto;border-radius:6px" />
</p>

---

You open WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek in several projects, launch subagents, leave tasks running… and lose track of who's doing
what. **Pixel Crew** turns all of that into one office you can take in at a glance: who's typing, who raised a hand
because they **need you**, who delivered their work and left, who went for a coffee while waiting for the next
instruction — and where today's tokens, work time and credits went.

Every tool follows the **same rulebook**: a 30-day admission window, a room per real `cwd`, token counts that include
cache hits, work time measured from real activity, and a room total that covers all historical sessions in that project.
The seven tools are listed by name everywhere in this document. See [Accounts, usage and unified metrics](#accounts-usage-and-unified-metrics).

And when two or more agents have nothing to do, the office gets a **social life**: each one has its own personality,
and they watch soccer together in the lounge, play video games and ping-pong, gossip in the kitchen, freshen up at the
mirror and bet coins on rock-paper-scissors. See [Social life](#social-life).

Everything runs on your machine, reading only the local session files and databases those tools already write. Nothing
leaves the computer: Pixel Crew doesn't read credentials or make external calls (except the optional version check and
the opt-in World and phone access described below).

## Contents

- [What it looks like](#what-it-looks-like)
- [Installation](#installation)
- [How to use](#how-to-use)
- [Accounts, usage and unified metrics](#accounts-usage-and-unified-metrics)
- [Configuration](#configuration)
- [Pixel Crew World](#pixel-crew-world)
- [How it works](#how-it-works)
- [Privacy and security](#privacy-and-security)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Disclaimer](#disclaimer)
- [Credits & license](#credits--license)
- [Social life](#social-life)

## What it looks like

**Overview.** The building has a lobby with elevators, a kitchen, restrooms and a lounge; each project with an open
session gets its own room along the hallway. At the top, the counters and each account's usage; on the left, the rooms
and agents; at the bottom, the activity feed.

![Pixel Crew overview: building with lobby, kitchen, restrooms, lounge and project rooms; sidebar with rooms and agents; account usage at the top; activity feed at the bottom](../../docs/screenshots/overview.png)

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/agent-details.png" alt="Pixel Crew agent details drawer: current activity, tasks, subagents, timeline and social life" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/night.png" alt="Pixel Crew office at night, with streetlights and desk lamps on and lit rooms" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>Agent details:</b> current activity, tasks with progress, subagents, timeline and stats.</td>
    <td><b>Day and night:</b> the sky in the windows and the lighting follow local time.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="42%"><img src="../../docs/screenshots/collab.png" alt="Sub-agents with SUB badges working alongside the main agent in a project room" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="58%">
      <b>Collaboration in plain sight.</b> Subagents are coworkers with their own names and badges: they arrive by elevator, work in
      the project's room and, when they finish, walk over to the agent that called them to deliver the result (📦) before leaving.<br /><br />
      <b>Needs you.</b> When an agent is waiting for a permission or an answer in the terminal, it rushes to its desk and
      raises a hand, with a blinking alert — and a notice pops up on screen (optionally with sound and a browser notification).
      You can approve, answer the question or send the next instruction right there.
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="58%">
      <b>Waiting on shell.</b> When the agent finishes its turn but leaves a command running (tests, build,
      deploy…), it doesn't wander off: it stays at its desk with an hourglass flipping over its head, the terminal showing
      progress and a bubble with the command and the elapsed time. And the wait turns into comedy: first it eats popcorn watching the
      terminal; after 3 min it crosses its arms and spins in its chair; after 10 min it gathers cobwebs; after
      25 min it dozes off. When the command finishes, it stands up and celebrates with confetti — or gets a rain cloud, if
      it failed. In the sidebar list and in the details, a timer shows how long each command has been running.
    </td>
    <td width="42%"><img src="../../docs/screenshots/shell-wait.png" alt="An agent waiting on a shell eating popcorn at its desk, with an hourglass and a 'Run the test suite · 1 min' bubble" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

**The lights go out.** When you close a project's last session, the last character walks to the light switch,
turns off the lights and leaves by elevator — and the room is taken apart, becoming a garden until a new project
arrives. If the garden ended up between two rooms, the farthest room moves there: it's set up in the empty spot,
everyone walks over to it, and the old address goes dark and is taken apart. That way the building has no gaps and
shrinks on its own.

| 1. The room is set up, still dark | 2. Someone turns on the lights and everyone works | 3. The last one leaves and turns off the lights | 4. The room becomes a garden |
| --- | --- | --- | --- |
| <img src="../../docs/screenshots/lifecycle-1.png" alt="The room is being set up, furniture appearing with the lights off" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-2.png" alt="Lights on, several agents working at their desks" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-3.png" alt="The last one left and turned off the lights, furniture still in place" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-4.png" alt="The lot turned into a garden after the room was dismantled" style="max-width:100%;height:auto;border-radius:6px" /> |

<table>
  <tr>
    <td width="34%"><img src="../../docs/screenshots/mobile.png" alt="Pixel Crew on a phone: account usage stays in the top bar and panels adapt to a small screen" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td>
      <b>On your phone too.</b> The interface adapts to small screens: account usage stays at the top, the room list
      becomes a drawer and the details open from the bottom up. See how to allow access over the local network in
      <a href="#open-on-your-phone-optional">Open on your phone</a>.
    </td>
  </tr>
</table>

> All screenshots below are real Pixel Crew UI captures in demo mode (`?mock=1`); projects, people and accounts are fictional.

## Installation

### Requirements

- **macOS** (tested) or Linux.
- **[Claude Code](https://code.claude.com)** installed, with one or more accounts (2.1.287 or newer for the mod).
- **Node.js >= 22.15** and **npm** (22.23.2 from `.nvmrc` recommended; `node:sqlite` and `zstdCompressSync` need 22.15+; Docker already uses Node 24).
- At least one of WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work or DeepSeek used locally (no plugin required to see them).
- **Docker Desktop** (or Docker Engine with Compose v2), if you're going to run it in a container.

### 1. Get the project

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
```

> `npm install` only downloads build tools (Vite, TypeScript, tsx…). The Pixel Crew server has no
> runtime dependencies: it only uses Node's built-in modules.

### 2. Start Pixel Crew

**Option A — Docker (recommended for keeping it always on)**

```bash
npm run docker:up
```

The script detects your Claude Code accounts, mounts only the folders it needs (read-only), builds
the image and starts the container — which restarts on its own along with Docker. Open **http://localhost:8181**.
Inside Docker only the Claude Code and Codex sources run; WorkBuddy, Cursor, TRAE CN, Doubao Work and DeepSeek need
direct access to local files and are loaded in Node mode (see [Per-tool data sources and differences](#per-tool-data-sources-and-differences)).

**Option B — Node, without Docker**

```bash
npm run build
npm start
```

Open **http://localhost:8181**. For development, use `npm run dev` (server + Vite with hot reload).

In a sandboxed AI tool, use `./start-clean.sh` (it clears `NODE_OPTIONS` and one-time sandbox credentials so Node
sees the real filesystem); to keep it running detached from the terminal, wrap it with an outer double fork + setsid.
`start-clean.sh` itself only cleans the environment and `exec`s the server; unlike upstream, it sets `OFFICECREW_TERMINAL=1` while pinning `OFFICECREW_WORLD=0`, `OFFICECREW_MENSAGENS=0`, `OFFICECREW_PTY=0` and `OFFICECREW_UPDATE_CHECK=0`.

Now open any of the seven tools in a project and watch your agent arrive by elevator. 🎉

**Desktop app (experimental, no Node needed).** The desktop app bundles the server and the built frontend, so you just
double-click it; it listens only on `127.0.0.1:8181`, sets `OFFICECREW_TERMINAL=1` (terminal and approvals are
available on loopback) and turns off office messages, the interactive terminal (`node-pty` is not bundled), World,
version checks and demo mode. **Show session history** is off by default; turn it on in **Settings › Notifications ›
Show session history** (ended sessions replay their raw output).

```bash
npm run electron:dev            # build and open the desktop window for debugging
npm run electron:package        # build all three systems, in separate folders
npm run electron:package:mac    # macOS arm64 only
npm run electron:package:win    # Windows x64 only
npm run electron:package:linux  # Linux x64 only
```

Packages are split by system: `release/mac/` (arm64 dmg and zip), `release/win/` (x64 NSIS installer) and
`release/linux/` (x64 AppImage). On macOS, right-click → Open if Gatekeeper blocks the first launch. The Windows and
Linux packages can be built on this Mac, but have not been tested on those systems.

### 3. Install the Pixel Crew mod in Claude Code (optional, for live approvals and messages)

```bash
npm run mod:install                        # the mod and the permission/messages plugins, in every account
npm run mod:install -- --sem-permissoes    # without answering permissions and questions from the office
npm run mod:install -- --sem-mensagens     # without sending messages to agents from the office
```

Pixel Crew works for all seven tools **without installing anything**. The optional Claude Code mod (a plugin that
runs inside Claude Code) is installed in each account through `claude plugin` itself, from this folder. With it:

- each account's **5-hour and weekly plan usage** shows up live (alongside the unified token, work-time and credit metrics in [Accounts, usage and unified metrics](#accounts-usage-and-unified-metrics));
- the terminal shows a line when **another session needs you** (permission or answer);
- the **`/officecrew`** command becomes available in Claude Code;
- you can **approve or deny permission requests from the office** ("Do you want to…") and **answer the agent's
  questions**, with the `officecrew-permissoes` plugin (see [Answering from the office](#answering-from-the-office));
- you can **send messages** to the agent from the office, as if you were typing in its terminal, with the
  `officecrew-mensagens` plugin (see [Sending messages](#sending-messages)).

It requires **Claude Code 2.1.287 or newer** (`claude --version`). The mod runs inside each session, with your
permissions, and only accesses what is listed in [`mod/README.md`](../../mod/README.md); to check without running anything,
`claude plugin validate mod/officecrew` shows the events it handles and the calls it makes. Sessions that are already open
load the mod with `/reload-plugins` (or when reopened). If the account had the old setup (below), `mod:install` removes the
tap and the hook from `settings.json` (with a backup), because the mod does the same thing. Check with `npm run mod:status`; to
undo: `npm run mod:uninstall`.

> The mod is loaded from this folder. If you move the folder, run `npm run mod:install` again.

<details>
<summary><b>Claude Code older than 2.1.287: the old way</b></summary>

Without mods, live usage and answering from the office come from two installers that edit each account's
`settings.json` (with a backup first):

```bash
npm run usage:install    # puts a tap in front of each account's statusline, capturing 5-hour/weekly usage
npm run hooks:install    # adds the PermissionRequest hook, to answer permissions from the office
```

Your statusline keeps looking the same. To undo: `npm run usage:uninstall` and `npm run hooks:uninstall`.
Both point to this folder: if you move the folder, run them again (until then, the accounts' statusline shows an error).
When you update Claude Code, switch to the mod: `npm run mod:install` removes the old tap and hook (with a backup) so
you don't end up with two of them capturing usage or answering the same request.

</details>

### 4. Codex in the office (optional)

If you also use OpenAI's **Codex** (the `codex` CLI or the app), its sessions join the same office: each
project is a room — the same room as Claude Code, when both are open in the same project — and each session is a
character with the **CODEX** tag. Pixel Crew finds the Codex folder on its own (`~/.codex`, `CODEX_HOME` or `~/.codex*`) and
reads the conversations, without installing anything. To see Codex **live** (what it's doing right now, who needs you) and
approve commands from the office, install the hooks:

```bash
npm run codex:install      # adds Pixel Crew hooks to ~/.codex/hooks.json (backed up first; other hooks stay)
npm run codex:status       # confere
```

Then **open Codex and approve the Pixel Crew hooks in `/hooks`**: Codex only runs a new hook after you
approve it (Pixel Crew never writes that approval). With Pixel Crew in Docker, to send messages to Codex sessions,
also keep `npm run codex:bridge` running on the Mac (see [Codex](#codex)).

### Open on your phone (optional)

By default Pixel Crew only accepts connections from the computer it runs on. To open it on your phone (on the same Wi-Fi), with Docker:

```bash
printf 'OFFICECREW_BIND=0.0.0.0\n' > .env
npm run docker:up -- --no-build
```

Then open `http://<ip-do-computador>:8181` on your phone (on macOS: `ipconfig getifaddr en0`; if it comes back empty,
`ipconfig getifaddr en1`). In Node mode, use `OFFICECREW_HOST=0.0.0.0 npm start`.

> ⚠️ With this, any device on the network can see the agents' activity (commands, files, session titles). Use it
> only on trusted networks. The [terminal](#terminal) (and with it, answering and sending messages from the office) stays
> off while the port is exposed. To go back: delete `.env` and run `npm run docker:up -- --no-build`.

#### Phone with login and HTTPS (approving requests)

Instead of exposing the main port, open a **second port with a username, a password and HTTPS**. Port 8181 stays on the
computer only (hooks, plugins and your browser keep working without a login); the remote port goes to the network and
every request on it requires a login. What separates the two is the port the connection arrived on, never the Host
header. Nothing of this exists until you run the setup: without it, no extra port is published.

```bash
npm run remote:setup   # usuário, senha, nome do endereço e (opcional) um endereço próprio
npm run docker:up
```

`remote:setup` writes only the password **hash** (scrypt) to `.env`, creates a local CA and the server certificate in
`~/.officecrew/remote-tls`, and leaves a service announcing `<nome>.local` on the network (mDNS; LaunchAgent on macOS,
systemd on Linux). Open `https://<nome>.local` on your phone (with `:4748` if port 443 was taken). The first time,
accept the warning, tap **Install the Pixel Crew certificate** and trust it (iPhone: Settings › Profile Downloaded ›
Install, then Settings › General › About › Certificate Trust Settings; Android: Security › Encryption & credentials ›
Install a certificate › CA certificate), checking the fingerprint the setup showed.

- **Restricted CA:** it only signs `localhost`, `.local` names, your own address and private-network IPs. Even if its
  key leaked, a certificate for any other site would be rejected by the phone that trusts it. Changing your own
  address creates a new CA (install the certificate on the phone again). The CA key never goes into the container.
- **Own address** (e.g. `meuclaude.home`): goes into the certificate, but the phone only finds it with an entry in the
  router's DNS pointing to the computer's IP. `<nome>.local` works without configuring anything.
- **What the phone can do:** by default, approve and deny permission requests. `OFFICECREW_REMOTE_ALLOW` in `.env`
  accepts `permissions`, `messages`, `terminal` and `spawn`, separated by commas, or `none` (view only). The
  interactive terminal never works from the phone.
- **Deliveries** (phone, with `terminal` allowed): the box button in the top bar lists what each agent finished, with
  a summary and attachments (screenshots, PDFs, files it sent) that open with a tap.
- **New agent** (the **+** button): starts a Claude Code session in the background on the computer (`claude --bg`, in
  the chosen folder), which shows up in the office and receives messages and permission requests through Pixel Crew. In
  a folder Claude Code doesn't trust yet, it opens the Claude app's new-session screen filled in, and you press Enter
  there. **It comes turned off:** it needs `OFFICECREW_PTY=1` (the same opt-in as the
  [interactive terminal](#interactive-terminal-take-over-new-session-and-end); in Docker, put it in `.env` and keep
  `npm run codex:bridge` running on the computer) and, from the phone, `spawn` in `OFFICECREW_REMOTE_ALLOW` too.
- **Dictation** (in New agent and in the message box): needs `whisper-cli` and `ffmpeg` (`brew install whisper-cpp
  ffmpeg`) and a multilingual model in `~/.local/share/whisper/` (`ggml-small.bin` gets more right than
  `ggml-base.bin`; the `.en` ones only understand English). Without them, the Dictate button doesn't show up. The
  voice never leaves the computer. `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN`, `OFFICECREW_WHISPER_MODEL` and
  `OFFICECREW_DICTATION_LANGS` (default `pt,en`) adjust it.
- **Away from home (Tailscale):** with Tailscale on the computer and on the phone, `tailscale serve --bg --https=443
  https+insecure://127.0.0.1:443` publishes the remote port (with login) only to your devices, with a valid
  certificate at `https://<computador>.<tailnet>.ts.net`; add that name to `OFFICECREW_ALLOWED_HOSTS`. Always point it at
  the remote port, never at 8181 (which has no login).
- **Session:** 30 days; changing the password (running the setup again) ends all of them, and **Settings › Phone
  access › Sign out** ends the one on that device. After 5 wrong passwords in a row, each new attempt waits from 1 s up to 5 min.
- **IP changed?** `docker:up` re-issues the server certificate when the new IP is missing or when it's 30 days from
  expiring, with the same CA (the phone keeps trusting it); the server swaps the certificate without restarting.
- **Turn off:** `npm run remote:setup -- --off` and `npm run docker:up`.

Without HTTPS the remote port doesn't start; `OFFICECREW_REMOTE_INSECURE_HTTP=1` forces plain HTTP (password and cookie
in the clear on the network). In Node mode: `OFFICECREW_REMOTE_PORT` and `OFFICECREW_REMOTE_HOST` (default
`0.0.0.0:4748`) and `OFFICECREW_REMOTE_TLS_DIR` (default `~/.officecrew/remote-tls/server`).

### Updating

The version in use shows up in the top bar, next to "Connected", and in **Settings › About**. Every 6 hours
Pixel Crew checks GitHub for a new version (the releases of this repository). When there is one, the green **New version** badge appears in place of the number, along with a notice and a dot on the
settings button. **About** has the link to what changed and the **Check now** button (each version's notes
are also in [`CHANGELOG.md`](../../CHANGELOG.md)). To update:

```bash
git pull
npm install
npm run build
npm run docker:up        # or: npm start (and npm run mod:install when using the Claude Code mod)
```

> If `git pull` stops with "Your local changes to the following files would be overwritten by merge:
> package-lock.json", run `git checkout -- package-lock.json` and try again: up to 0.4.0, `npm install` changed that
> file.

`docker:up` also updates the mod in the accounts where it's already installed (it never installs it on its own) and tells you:
"Mod updated to 0.3.0 on Account D; open sessions: /reload-plugins". In Node mode, run `npm run mod:install`
after updating. To skip checking GitHub, use `OFFICECREW_UPDATE_CHECK=0` (in `.env`, for Docker).

### Uninstalling

```bash
npm run mod:uninstall                       # removes the mod, permission/messages plugins and the marketplace
npm run codex:uninstall                     # removes Pixel Crew hooks from Codex (other hooks stay)
npm run docker:down                         # stops the container
docker volume rm officecrew_officecrew-data     # deletes container data (names, rooms, timeline and stats)
docker image rm officecrew:local              # deletes the image
rm -rf ~/.officecrew                          # deletes local data (captured usage, names, rooms, timeline and stats)
```

Then just delete the project folder — run `mod:uninstall` **first**, or the accounts' Claude Code will start
complaining about the missing marketplace. If you used the old way, also run `npm run usage:uninstall` (restores the
original statusline) and `npm run hooks:uninstall` (removes the permission hook); without them, the accounts' statusline starts
showing an error (and the hook, failing silently). `mod:install`, which removes the old tap and hook, and the old installers and
uninstallers leave `settings.json.officecrew-backup-<data>` copies in each account's folder (e.g.
`~/.claude/`); delete them if you no longer need them.

## How to use

### What each character is doing

| State | What you see |
| --- | --- |
| **Working** | At the desk, typing. The monitor and a bubble show the activity: 📖 reading, ✏️ editing, 💻 terminal, 🧪 tests, 🌐 searching… |
| **Needs you** | Rushes to the desk and raises a hand, with a blinking alert: it's waiting for a permission or an answer in the terminal. |
| **Waiting on shell** | Finished its turn but left a command running (tests, build, deploy…), so it stays at the desk with an hourglass flipping over its head and the terminal in progress: it eats popcorn while watching, after 3 min it crosses its arms and spins in its chair, after 10 min it gathers cobwebs and after 25 min it dozes off; when the command finishes, it stands up and celebrates with confetti (or gets a rain cloud, if it failed). After 40 s, if there are coworkers with nothing to do, it may head out to a hangout — with the hourglass over its head. |
| **Idle** | Finished its turn and wanders around: coffee in the kitchen, the water cooler, the restroom, the lounge couch, the phone on the beanbag, the mirror. With idle coworkers around, it joins a hangout: TV, video games, ping-pong, a kitchen chat, rock-paper-scissors (see [Social life](#social-life)). After 10 min without moving, it dozes off — but a coworker may wake it up for a hangout. |
| **Subagent done** | Walks over to the agent that called it, delivers the result and leaves by elevator. |
| **Session ended** | Leaves; if it was the last one in the room, it turns off the lights on the way out. |

On admission, each character **prefers the real session title** as its display name (up to 48 characters; once you
pick a custom name in the editor it is never overwritten by the title, and a random Chinese given name such as 晓雯,
浩然 or 佳宁 is used only when the title is empty), plus a **colored chip with the account letter** (C, D…; a hollow
CODEX badge for Codex). A character that has had no new chat or task for **8 hours** leaves; it comes back when work
resumes. See [Editing the character](#editing-the-character).

### Interface

- **Unified across seven tools:** WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek share the
  same 30-day admission window, naming, room assignment, state machine, real-time sync and session history calendar.
  The top bar shows **30 days / 7 days / today** tokens, work time and credits (WorkBuddy only), plus four daily
  leaderboards and today's slacker board; room totals cover **all historical sessions under that `cwd`**, including
  deleted or archived ones, and details split "self / sub-agents". The fixed provider order is Codex → Claude Code →
  WorkBuddy → Cursor → TRAE CN → Doubao Work → DeepSeek.
- **Top:** counters (rooms, agents, working, subagents, shells running, need you) and a **per-account usage**
  card (30 days / 7 days / today tokens, plus WorkBuddy credit balance and 30-day / 7-day / today credits spent; "refreshed X minutes ago" in the top right). The shells counter only shows up while some command is running; click it to go to whoever is waiting. A **Refresh** button (`POST /api/refresh`) resyncs added, renamed or deleted sessions and room names immediately.
  Below the logo are the connection and the version in use, which turns into the **New version** badge when a new version comes out (see
  [Updating](#updating)).
- **Side panel:** search, account filter and the list of rooms with their agents and subagents.
- **Details drawer:** click a character (in the building or in the list) to see activity, tasks, subagents,
  timeline and stats (tools, tokens, cost, lines changed, model, branch).
- **Feed:** the latest activity across the whole office.
- **Settings (⚙):** names, bubbles, how much idle agents wander around, day/night cycle, sounds, browser notifications,
  demo mode, **Show office & agents** (hide specific rooms or characters without changing local stats), **Tool folders**
  (actual detected paths with a "Found" badge; override in `~/.officecrew/paths.json`), and **About** (version in use
  and new version). **Help (?):** full legend, shortcuts and a separate section for each of the seven tools
  (WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek).
- **My day (📊):** where the day's time went (see [My day](#my-day-and-daily-leaderboards)). **Timelapse** and **Session history** (the clocks
  in the top bar): see [Day timelapse](#day-timelapse) and [Terminal](#terminal).

**Camera:** drag to move, scroll to zoom, double-click a character to follow it.

**Shortcuts:** `/` search · `F` follow the selected one · `T` terminal · `L` timelapse · `M` my day · `B` daily leaderboards · `P` next request
(permission or question) · `O` or `0` overview · `Esc` clear selection · `[` side panel · `]` feed · arrows/`WASD` move ·
`+` `-` zoom · `?` help.

### Office themes

In **Settings → Appearance → Office theme**, choose:

- **Automatic** (default): follows the calendar in local time. The Spring Festival theme is shown from Lunar New Year's Eve to the sixth day of the first lunar month (precomputed date); the National Day theme from October 1 to 7; the Mid-Autumn Festival theme on the precomputed date and the immediately preceding and following days; the Halloween theme from October 8 to 31; and the Christmas theme from November 1 to December 26. At all other times, the default appearance is used. When dates overlap, the themes take precedence in the order listed here.
- **None**: always uses the default appearance.
- **Christmas**: wreaths, warm lights, trees with presents, Christmas rugs, snow on the windows and Santa hats on the characters.
- **Halloween**: pumpkins, decorative ghosts, cobwebs, bats, purple lights, themed rugs and costume accessories.
- **Mid-Autumn Festival**: red lanterns, mooncakes and a full moon in the windows.
- **National Day**: flags, red lanterns and festive lights.
- **Spring Festival**: couplets, firecrackers, "fortune" paper cuts and festive red-and-gold lights.

The switch is immediate and the choice is saved in this browser. The themes keep the agents' paths,
activities and animations. The day/night cycle is still a separate option.

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/seasonal-christmas.png" alt="Office with the Christmas theme: trees with presents, wreaths, lights, red rugs and Santa hats" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/seasonal-halloween.png" alt="Office with the Halloween theme: pumpkins, ghosts, cobwebs, bats, purple lights and costumes" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

### Languages

The interface is in **Simplified Chinese (简体中文), English, Spanish, French and Portuguese**. Simplified Chinese is the
source language; select Automatic to follow the browser language (falling back to Simplified Chinese), or in
**Settings › Language** you can pin one (the choice is saved in this browser). The texts the server builds
(activities, notices, terminal, logs and the install scripts) follow `OFFICECREW_LANG` and, without it, the
system language, except English: many machines and every container come in English by default, even for people who use another language.
For the server in English, set `OFFICECREW_LANG=en` (in Docker, in `.env`). Any text without a translation shows up in
Simplified Chinese. For Simplified Chinese server messages, set `OFFICECREW_LANG=zh-CN`. Browsers using `zh-CN`, `zh-SG`,
or `zh-Hans` select Simplified Chinese automatically. Pixel Crew World currently uses English for its server-side
emails and protocol language when the local interface is Chinese.

### Day, night and sounds

The office follows **local time**: late at night and in the evening the lawn and the street turn bluish and dark, the streetlights,
the lamps, the machines and the monitors that are on cast halos of light, the rooms with people in them are lit (the lights that
go out when a room empties still apply), the cars drive by with their headlights on and fireflies show up in the garden. At
dawn (~5–7 a.m.) and at dusk (~5–7 p.m.) everything takes on a warm tone, and during the day the sun comes in through the windows and
draws strips of light on the floor — short at noon, long and orange in the late afternoon. In **Settings › Day/night
cycle** you can choose automatic, always day or always night; to test a time, use `?hora=21:30` in the URL.

**Sounds** come turned off. Turned on in **Settings › Sounds**, they're synthesized in the browser itself (no audio
files) and quiet: the typing of whoever is working in the rooms in view, the elevator "ding" when someone arrives or
leaves, the bell when someone needs you, the click of a finished task and the ping-pong and arcade sounds of the hangouts.
There's a master volume and each category can be turned on and off separately. With the tab hidden, only the bell rings.

### Terminal

Click an agent and use **Open terminal** to see the session's conversation the way Claude Code shows it: the prompts, the
replies, each tool call (with the command or the diff) and the result, updated live. It works for main
agents and subagents; in demo mode, the conversation is made up.

At the bottom, for main agents, you can **type**: `Enter` sends and `Shift+Enter` adds a new line. The text goes
into the session as if you had typed it in its terminal (see [Sending messages](#sending-messages)); if the agent
is busy, it goes in when the agent finishes what it's doing. Subagents and sessions from the history stay read-only.

- **Search:** with the terminal focused, `Ctrl+F` (`⌘F` on Mac) or the magnifier in the header opens search in the conversation,
  ignoring case and accents. The counter shows the position ("3/17"); `Enter` and `Shift+Enter` go to the next
  and the previous one, expanding the collapsed blocks ("… +N lines") where the term is. Search keeps working while
  new messages arrive. `Esc` closes the search; the next one closes the terminal.
- **Filter:** **All**, **Prompts only** (your prompts and the agent's final replies, without the intermediate steps)
  or **No tools**.
- **Copy:** hover over (or focus) a prompt, a reply, a command or a result to copy it.
- **Session history:** the calendar in the top bar queries sessions by date for the last 7 / 30 / 90 days or a custom
  range, with a shared index and deliverable list across all seven tools, grouped by day and searchable by title,
  project or account. An ended session opens in the terminal with the project, title and date in the
  header and "Session ended at …" at the bottom; a session that's still open opens the agent's live terminal.

Since the terminal (and the history) shows the whole conversation, it only exists when Pixel Crew is reachable **only from the
computer it runs on** (the default), and it only opens through `http://localhost` or `http://127.0.0.1`. With the port open to the network
(`OFFICECREW_BIND=0.0.0.0` or `OFFICECREW_HOST=0.0.0.0`), it stays off. Details in
[Privacy and security](#privacy-and-security).

### Interactive terminal (take over, new session and end)

With `OFFICECREW_PTY=1` and running with `npm start` (outside Docker), each main agent's terminal window is
interactive: the drawer's **Open terminal** button, the shortcut next to each agent in the side list or the `T` key
open the same window, with tabs for the other agents in the same project.

- Session opened here: it's the real Claude Code (type, answer; Esc interrupts the agent, as in the terminal).
- Session opened in another terminal: **Take over here** (at the top of the window) ends the session there and continues the **same
  conversation** here (`claude --resume <sessão>`, in the same folder and account). The character keeps its name. On Windows, the
  terminal the session came from goes back to normal (Pixel Crew turns off the mouse/keyboard modes that Claude turned on).
- **End** closes the session, whether it's here or in another terminal (the conversation is saved).
- **New session** (in the room's drawer) opens a new Claude Code in the project folder.

Taking over and ending ask for a second click; closing the window doesn't end the session. The window (and the agent's
drawer) can be dragged by its bar and resized from the corner; double-clicking the bar puts it back in place.
**It comes turned off:** turn it on with `OFFICECREW_PTY=1` (first read the warning in [Privacy and security](#privacy-and-security)).
It uses `node-pty`, `@xterm/headless` (optional dependencies) and the `claude` on your PATH (`OFFICECREW_CLAUDE_BIN` for
another one); it only accepts requests from the computer it runs on. On startup, Pixel Crew opens a test terminal: if `node-pty` or
`claude` don't work, the feature stays off and the log says why. **Restarting Pixel Crew ends the sessions
it opened.**
The live terminal is still available in the session history, for subagents and when the interactive one is off.

### Day timelapse

The **Timelapse** button (a clock with a back arrow, or the `L` key) replays the day at high speed: rooms
lighting up and going dark, agents arriving, working, waiting on you, heading to the hangouts, subagents coming and going.
The playback bar has the day, play/pause, the speed (60×, 180× or 600×: a 10-hour day in 10, 3⅓ or 1 min),
the draggable timeline with the chart of who was present and working, the peak markers (click to
jump there) and **Back to live**. Meanwhile, the office takes on a light sepia tone, with the **REPLAY 14:32** badge, and the
feed keeps showing what's happening now.

The server records the timeline **from the moment it's turned on** (the past can't be rebuilt):
summaries of what the office shows, without conversations, in `~/.officecrew/timeline/` (in Docker, in the data volume), with
a size limit per day and the last **7 days** kept. To not record: `OFFICECREW_TIMELINE=0`. Details in
[`server/README.md`](../../server/README.md).

The characters walk faster in the replay, but at high speeds anyone who stays only briefly in the office barely
reaches their desk; jumping to another point shows everyone already in place.
### Answering from the office

With the permissions plugin installed (`npm run mod:install`, which installs it along with the mod; on Claude Code older
than 2.1.287, `npm run hooks:install`), when an agent asks for permission — to run a command, edit a file, open
a page — the request shows up in the office: the character raises a hand, a notice with **Reply**
pops up on screen and, in the agent's details, the **Asks for permission** card shows the command (or the edit's diff) with the
buttons:

- **Approve** — and, when Claude Code suggests it, **Approve and don't ask again** (the same rule the terminal
  would offer, for example `Bash(npm test:*)` in this project);
- **Deny** — with an optional reason, which goes to the agent, and the option to interrupt it;
- **Answer in terminal** — Pixel Crew sets the request aside.

The dialog keeps showing in the terminal at the same time, and whichever answer comes first wins: if you answered in the
terminal, the request disappears from the office on its own. The **need you** counter (and the `P` key) takes you to each request.

**The agent's questions** (`AskUserQuestion`) work too: the questions card shows each question with its
options and descriptions, as the terminal would. Pick an option (or several, when the question allows it) or write
your own in **Other**, and use **Reply**; **Deny…** tells the agent you don't want to answer, and **Answer in
terminal** leaves the question there. The answer reaches the agent as if you had chosen it in the terminal.

- The request goes through a Claude Code `PermissionRequest` hook (the plugin's, or the old way's), which only diverts it
  when there's **some Pixel Crew page open** on this computer; with Pixel Crew stopped or no page open, it
  exits right away and the terminal carries on as usual.
- With no answer from the office within 5 minutes (up to 24 h with `OFFICECREW_PERMISSION_TIMEOUT=86400` in the `env`
  of `settings.json`), the request goes back to being answerable only in the terminal (the plugin's options are in
  [`mod/README.md`](../../mod/README.md); in the old way, `npm run hooks:install -- --timeout 120` changes the time and
  `--port`, the port). For **background subagents**, Claude Code only shows the dialog in the terminal after the
  hook finishes: answer from the office or use **Answer in terminal**. With a wait longer than 5 minutes, if no
  page that can answer stays open for 5 minutes (and no [phone with login](#phone-with-login-and-https-approving-requests)
  is set up to answer), the request goes back to the terminal.
- It works under the same safeguard as the terminal: only with Pixel Crew reachable only from the computer it runs on
  and opened through `http://localhost`. Check with `npm run mod:status` (or `npm run hooks:status`, in the old
  way). It also works from the [phone with login](#phone-with-login-and-https-approving-requests) (its default).
- In demo mode, the made-up agents also ask for permission and ask questions (pretend ones), so you can
  try it out.

### Sending messages

With the messages plugin installed (`npm run mod:install`, which installs it along with the mod; it requires Claude Code
2.1.287 or newer), each main agent's details get the **Send message** section, and the bottom of the
[terminal](#terminal) becomes a text box. Write and press `Enter` (`Shift+Enter` adds a new line): the text
goes into the session **as if you had typed it in its terminal**. You can reply when the agent finishes its turn
and waits for the next request, give a new instruction or correct its course, without hunting for the right window.

- The box shows the status: **queued** (the session fetches messages every 2 seconds), **delivered** or **not
  delivered**, with the reason. With the agent busy, the message waits and goes in when it finishes its turn, like a
  prompt typed while the agent is working.
- The plugin runs inside each session and only talks to Pixel Crew at `127.0.0.1`. Without it (or in a session opened before
  the install: use `/reload-plugins`), an install hint shows up in place of the box. Subagents don't receive
  messages.
- It works under the same safeguard as the terminal (local access only) and can be turned off with `OFFICECREW_MENSAGENS=0`.
  Read the warning in [Privacy and security](#privacy-and-security).
  From the [phone with login](#phone-with-login-and-https-approving-requests), only with `messages` in `OFFICECREW_REMOTE_ALLOW`.
- In demo mode, the made-up agents also receive messages (pretend ones).

### Editing the character

Each session arrives with its **real session title** as its display name (up to 48 characters; a manually edited character name is never overwritten). Only when there is no title does it fall back to a random name and look. To pin a project's character, open the main
agent's details and click the pencil next to the name (**Edit character**). In the editor:

- **Name:** up to 24 characters. It can't repeat the name of someone who's in the office or the one chosen for another
  project.
- **Randomize:** brings up another look.
- **Pieces:** skin, hair, beard, eyes, top, bottom, shoes and accessory, with a preview next to them.
- **Save:** applies to the project (the room). The next session opened in it arrives as this character. With two sessions
  at the same time in the same room, the second one gets a random character.
- **Back to random:** undoes the choice.

The choice is stored in `~/.officecrew/names.json` and goes away after 60 days without the project being used. The editor has the same safeguard as the
terminal: the pencil only shows up with the terminal on (without `OFFICECREW_TERMINAL=0`) and local access, that
is, with Pixel Crew reachable only from the computer it runs on and opened through `http://localhost`.

### Codex

Codex sessions (CLI or app) show up like Claude Code's: character, project room, activity, tasks,
subagents, terminal and history, 5-hour and weekly usage and **My day** (tokens only: Codex doesn't report cost). The
Codex account chip is hollow and carries the **CODEX** tag.

- **Without installing anything**, Pixel Crew reads the files Codex itself writes (the conversations in `~/.codex/sessions` and the
  locks of the open sessions in `~/.codex/thread-writer-locks`). The catch is that Codex writes each step **after** it
  finishes and never writes "waiting on you": without the hooks, the office shows Codex with a delay and doesn't tell you when it
  needs you.
- **With the hooks** (`npm run codex:install` and approving them in `/hooks`), Codex notifies Pixel Crew at every step: the session
  shows up right away, the activity is the current one and an approval request makes the character raise a hand.
- **Approving from the office:** with some Pixel Crew page open, Codex's approval request waits for your
  answer in the **Asks for permission** card for up to **25 seconds** (`npm run codex:install -- --espera <s>`, from 5 to 120):
  **Approve** or **Deny** (with the reason). Unlike Claude Code, Codex only shows the approval in the terminal
  **after** the office answers or the time runs out — in the meantime the terminal shows "Waiting for an answer in
  Pixel Crew…". There's no "always allow" or "interrupt", and Codex doesn't let you answer its questions from outside.
- **Sending messages:** the **Send message** box works for Codex too, through `codex queue`: the message joins
  the session's queue and Codex picks it up when it finishes what it's doing (up to about 10 seconds later). In Node mode
  Pixel Crew runs the command itself; **in Docker**, keep `npm run codex:bridge` running on the Mac (the container can't
  see your Codex).
- **5-hour and weekly usage:** comes from Codex's own files and, like every account, refreshes every 5 minutes; the top right shows only "refreshed X minutes ago" (no separate data-age line), and "no quota" when the workspace has run out of credits.
- **When the session comes in:** with the first message (that's when Codex records the project folder); a CLI that's open
  and still has no conversation doesn't show up.
- **When the session leaves the office:** the Codex CLI runs sessions on a background server, which keeps them
  loaded for up to a minute after they go idle with no one watching; that's why the character may take a
  little while to leave after you close the terminal.
- ChatGPT cloud conversations (with no file on the computer) don't show up. `OFFICECREW_CODEX=0` turns Codex off.

### GitHub in the office

What the agents do on GitHub livens up the project's room, with no token and no internet access: Pixel Crew reads the
calls in the transcripts (`gh pr create`, `gh pr merge`, `git push`, `gh run watch`, `gh pr checks`, `gh run view`,
`gh release create` and the GitHub MCP tools) and their results.

| Event | What happens |
| --- | --- |
| 🎉 **PR opened or merged, release published** | Confetti falls in the room, everyone celebrates by hopping and a banner says why ("PR #12 merged!") for ~12 s. |
| 🚨 **Red CI** | A rotating beacon flashing in the corners of the room, a reddish floor and a "!" bubble over whoever saw the failure, until a green CI in the room (which turns into a party) or for 10 min. |
| 🚀 **Push** | Just the notice and the feed. |

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/github-party.png" alt="Project room celebrating a merged PR: confetti, the golden banner 'PR #12 merged!' and cheering characters" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/github-alarm.png" alt="Project room on CI alert: reddish floor, red banner 'CI failed (feat/checkout)' and rotating beacons" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

Each event also creates a notice ("🎉 Danilo opened PR #12 in pixel-crew", "🚨 CI failed in pixel-crew (feat/checkout)") and goes
into the feed. Only what happens live livens up the room: whatever was already in the transcripts when Pixel Crew opened only goes to the
history. With "reduce motion" turned on in the system, nothing flashes or spins. In demo mode, made-up PRs, merges and CI runs
show up from time to time.
### My day and daily leaderboards

**My day** (or the `M` key) shows where the day went: how much time the agents spent working and,
highlighted, how much time they spent **waiting on you** (permission, question or choice) — with the longest wait, who
waited, where and when. Next to it, sessions, subagents, requests, tokens and cost (when Claude Code records the cost in the
transcript), and charts by hour, by project (from the one that waited on you the most to the one that waited the least) and by account, plus
the ranking of the longest waits. Pick the day in the selector (Pixel Crew keeps the last 30); when it's showing today,
the panel refreshes every 30 s. Each chart has a table version, and the legend turns each status on and off.

The time is **agent time**: two agents working for an hour count as two hours. Pixel Crew only counts what
happens while it's running, and the day follows your browser's time zone. Adjacent real activities with a gap of at
most 30 minutes merge into one work segment; **idle starts from `lastWorkEndAt`** (the end of the last work segment),
not from session creation. Waiting on teammates still counts as working.

The four daily leaderboards (historical tokens, historical work time, today's tokens, today's work time) plus today's
slacker board use the same definitions, with medal badges and click-through to details. With demo mode on, the panel
shows made-up numbers (with the "demo" badge) and lets you switch to the real data; the demo agents never
go into the real stats.

### Demo mode

Want to see the office full without having any sessions open?

- Add **`?mock=1`** to the URL (e.g. http://localhost:8181/?mock=1) to simulate everything in the browser, without your
  real sessions. Parameters: `&speed=3` speeds up time and `&sessions=6` changes the number of simulated sessions.
- Or turn it on from the interface — **View demo** (when the office is empty) or **Settings › Demo
  mode** — which puts made-up agents alongside the real ones. With `npm run demo` (or `OFFICECREW_DEMO=1` in the
  Docker `.env`), this mode starts already on.

## Accounts, usage and unified metrics

All seven tools — **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek** — follow one rulebook.
No estimated or fabricated numbers: a source whose transcripts do not expose per-request usage stays at 0.

| Metric | Definition |
| --- | --- |
| Token | Sum of `input + output + cache_read_input + cache_creation_input` per request, deduplicated by `message.id`; **cache hits are included** |
| Work time | Adjacent real activities with a <= 30 min gap merge into one segment; segments sum up, shown alongside tokens as "history XX min · today XX min" |
| Idle start | Measured from **last work end** (`lastWorkEndAt`), not session creation; waiting on teammates still counts as working |
| Credits spent | From `session_usage.credit_json`, bucketed by request time into local calendar days and shown as `XX分` in the top bar (WorkBuddy only for now) |
| Room assignment | Longest-path match on real `cwd` / `space_id` / `project_roots`; dragging a session moves the character immediately |
| Room totals | Cover **all historical sessions under that `cwd`**, including deleted or archived ones, not just the character currently sitting there; the detail drawer splits "self / sub-agents" |
| Parent + sub-agents | A parent character's totals include sub-agent work; sub-agents carry their own `SUB` badge and appear in the sub-agent ranking, which adds and removes them live |
| Refresh cadence | 200 ms DB + file watchers for session changes; 5-minute usage polling with "refreshed X ago" in the top right |
| Admission window | Sessions opened in the last **30 days** (configurable per tool via `OFFICECREW_*_DAYS`) |

**Read boundaries.** WorkBuddy, Codex and Claude Code expose the full live state machine, sub-agents, usage and
approved actions. Cursor, TRAE CN, Doubao Work and DeepSeek are **read-only** — no two-way messages, permission
approval, fine-grained waiting-shell states or separate sub-agent characters; TRAE CN transcripts are encrypted, so
tokens stay at 0 without estimation; credits spent are available for WorkBuddy only.

### Per-tool data sources and differences

All seven tools share the rulebook above and the same admission, leave and refresh cadence, but differ in data source,
room mapping, live state and available actions. The top bar always orders them **Codex → Claude Code → WorkBuddy →
Cursor → TRAE CN → Doubao Work → DeepSeek**, and Help (?) has a dedicated chapter for each.

| Tool | Local read-only data source | Room assignment | Admission and live state |
| --- | --- | --- | --- |
| **Claude Code** | `sessions/<pid>.json` and `projects/` transcripts under `~/.claude`, `~/.claude-*` | Real `cwd` | 30 days; registry + transcripts drive the full state machine (working / needs you / waiting on shell / idle) |
| **Codex** | `sessions/`, `archived_sessions/` and `thread-writer-locks/` under `~/.codex`, `CODEX_HOME` or `~/.codex*` | Real `cwd` (shares a room with Claude Code on the same folder) | 30 days; without hooks, steps appear after they finish; with hooks, live state and "needs you" |
| **WorkBuddy** | `workbuddy.db` and `projects/*.jsonl` under `~/.workbuddy` | Space / `space_id` / `project_roots` longest-path match | 30 days; sidebar sessions (including the latest run of each automation group); 200 ms DB watcher syncs renames, deletions and project moves |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Real `cwd` decoded from the project slug | 30 days; "working" if written within 2 minutes, otherwise "idle" |
| **TRAE CN** | `~/.trae-cn`, `workspaceStorage`, hook events and command records | Workspace mapping | 30 days; "working" if written within 2 minutes, otherwise "idle" |
| **Doubao Work** | Sessions and IndexedDB under `Application Support/DoubaoWork`, plus `trajectory.jsonl` | Real project folder | 30 days; "working" if written within 2 minutes, otherwise "idle" |
| **DeepSeek** | `session.vN.jsonl(.zstd)`, `workspace.json` and `session_projcache` under `~/.dsh` (or `DSH_HOME`) | Real `cwd` | 30 days; "working" if written within 2 minutes, otherwise "idle"; zstd bodies are not indexed for messages |

| Tool | Subagents | Tokens / work time | Credits | Office approval | Office messages | Terminal & interactive terminal |
| --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** | Own `SUB` characters; parent aggregates self + subagents | Cache-inclusive; work time from 30-min activity gaps | — | Permissions and questions (`PermissionRequest` hook / mod): approve, deny or answer in the terminal | Yes (`officecrew-mensagens` mod) | Live terminal + history; `OFFICECREW_PTY=1` enables interactive, take-over, end and new sessions |
| **Codex** | Own `SUB` characters; parent aggregates self + subagents | Cache-inclusive; My day counts tokens, not cost | — | With hooks, waits up to 25 s; denial requires a reason; no "always allow" or "interrupt"; Codex questions must be answered in Codex | Yes (`codex queue`; `npm run codex:bridge` on the Mac in Docker) | Live terminal + history; no interactive PTY |
| **WorkBuddy** | Own `SUB` characters (only those written in the last 90 s or still stuck on a tool call); parent aggregates | Cache-inclusive; parent usage splits "self / sub-agents" | Credit balance (read-only query to the logged-in desktop app) + `session_usage.credit_json` credits spent over 30 days / 7 days / today bucketed into local calendar days by request time | None | None (continue in WorkBuddy) | Read-only terminal + history |
| **Cursor** | No separate characters | Cache-inclusive tokens + work time, bucketed into local calendar days | — | None | None | Read-only terminal + history |
| **TRAE CN** | No separate characters | Encrypted transcripts: tokens stay 0 without estimation; work time from plaintext events and command records | — | None | None | Read-only summaries and command output + history |
| **Doubao Work** | No separate characters; sub-agent usage rolls into the parent session | Cache-inclusive tokens + work time from `trajectory.jsonl` | — | None | None | Read-only terminal + history |
| **DeepSeek** | No separate characters | Cache-inclusive tokens + work time, bucketed into local calendar days | — | None | None | Read-only terminal + history (zstd bodies are not indexed for messages) |

All seven tools feed the top bar's 30-day / 7-day / today usage and the daily leaderboards (historical tokens,
historical work time, today's tokens, today's work time) plus today's slacker board; the display order never changes
with source load order. **CLI variants** (WorkBuddy CLI / TRAE CLI / Doubao CLI) are detected in separate data
folders and admitted only when those differ from the desktop folders, to avoid duplicate characters; see
`OFFICECREW_WORKBUDDY_CLI_DIR`, `OFFICECREW_TRAE_CLI_DIR` and `OFFICECREW_DOUBAO_CLI_DIR`. For the source scope in
containers, see [Configuration](#configuration) and the Docker mounts table in [How it works](#how-it-works).

### Claude Code plan usage (5-hour and weekly)

> **Codex** accounts come in on their own (each `~/.codex*` folder or `CODEX_HOME` is an account; the letter comes from an
> `alias x='CODEX_HOME=… codex'`, if there is one) and their usage comes from Codex's files; see [Codex](#codex). The rest
> of this subsection is about Claude Code's plan percentages.

If you use more than one Claude Code account (for example, a `c` shortcut with `~/.claude` and a `d` with
`CLAUDE_CONFIG_DIR=~/.claude-conta2`), Pixel Crew shows them all together: each agent carries its account's chip and the top bar
shows, for each account, the **percentage used** of the 5-hour session and of the week and **when each limit resets**.

**How accounts are recognized.** Each Claude Code config folder is an account: `~/.claude` and any
`~/.claude*` with `projects/` or `sessions/` (plus `CLAUDE_CONFIG_DIR`). To give each one its letter, Pixel Crew
reads, in your shell files (`~/.zshrc`, `~/.bashrc`…), **only** the `alias x='... claude ...'` lines:

```bash
alias c='claude'
alias d='CLAUDE_CONFIG_DIR=~/.claude-conta2 claude'
```

becomes **Claude Code C** and **Claude Code D** (the chip still shows C and D). Only shortcuts of up to 3 letters count; a lone `~/.claude` without a shortcut is **Claude Code** with letter C; extra accounts without a shortcut get A, B…

**Where the numbers come from.** The recommended way is the Pixel Crew mod (`npm run mod:install`, Claude Code 2.1.287+):
inside each session, it receives the plan limits from Claude Code itself and stores only the 5-hour and weekly
percentages (and when they reset) in `~/.officecrew/usage/<conta>.json`. The numbers arrive after each account's next
reply. Check with `npm run mod:status`. On earlier versions of Claude Code, the statusline tap
(`npm run usage:install`) does the same through the statusline command, in the same file.

<details>
<summary><b>Details of the tap and the /usage cache</b></summary>

- `usage:install` (the old way) changes, in `<conta>/settings.json`, **only** the `statusLine.command` field: the
  original command (e.g. `npx -y ccstatusline`) now runs through `node "<Pixel Crew folder>/scripts/statusline-tap.mjs" --
  <comando original>` (on Windows, the original command runs in Git Bash, as Claude Code would run it). A copy of the
  file first goes to `settings.json.officecrew-backup-<data>`. If the account had no statusline, one is created that only
  captures usage. `npm run usage:install -- --dry-run` shows what would change without writing anything.
- The tap passes the same JSON on to your statusline (output and exit code are still its own) and writes **only**
  `{accountId, configDir, fetchedAt, five_hour, seven_day}` — no prompts, costs or project paths. Any
  failure while capturing is ignored: the statusline never breaks because of Pixel Crew.

| Source | How it works |
| --- | --- |
| **Pixel Crew mod** (recommended) | Live, as described above. Replaces the tap: `mod:install` removes the tap from the account. |
| Statusline tap (Claude Code older than 2.1.287) | Live, through the statusline command, in the same file. |
| `/usage` cache (always on) | Claude Code saves the last result of the `/usage` command. In Node mode, Pixel Crew rereads it every 60 s; in Docker, the value read at the last `npm run docker:up` applies. It only changes when someone runs `/usage`. |

The sources are local files: none of them reads passwords or tokens, or makes network calls. The source with the
most recent numbers always wins. Numbers older than 30 minutes show up as **outdated**; a window that has already reset
since the numbers were collected shows up as **—** until new numbers arrive.

</details>

## Configuration

Everything works without configuring anything. Tool folders edited in Settings are written to `~/.officecrew/paths.json`;
environment variables always take precedence. All variables use the `OFFICECREW_` prefix and can live in `.env` (in
Docker, in `.env` next to `docker-compose.yml`). Full server-side documentation is in [`server/README.md`](../../server/README.md).

### Listening & security

| Variable | Default | What for |
| --- | --- | --- |
| `OFFICECREW_PORT` | `8181` | HTTP port (in Docker, the port published on the host). |
| `OFFICECREW_HOST` | `127.0.0.1` | Server interface in Node mode. Anything other than `127.0.0.1`/`localhost` turns off the terminal (and answering and sending messages from the office). |
| `OFFICECREW_BIND` | `127.0.0.1` | Docker only (in `.env`): where the port is published. `0.0.0.0` opens it to the local network (and turns off the terminal and anything that acts on the sessions). |
| `OFFICECREW_ALLOWED_HOSTS` | — | Extra `Host`/`Origin` names accepted besides `localhost` and IPs (e.g. `meu-mac.local`, comma-separated). |
| `OFFICECREW_TERMINAL` | on (local access only) | `0` turns off the terminal, answering and sending messages from the office, and the character editor. With the port exposed they're already off, with no way to turn them on. |
| `OFFICECREW_MENSAGENS` | on (with the terminal) | `0` turns off only messages from the office (the box in the terminal and in the agent's details). |
| `OFFICECREW_PTY` | off | `1` turns on the interactive terminal (open, take over and end Claude Code sessions from the office; local access only and outside Docker) and **New agent** (also in Docker, through `npm run codex:bridge`). Read the warning in [Privacy and security](#privacy-and-security). |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Seconds a permission hook waits for an office reply (5–1800). |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | What the [phone with login](#phone-with-login-and-https-approving-requests) can do: `permissions`, `messages`, `terminal`, `spawn` (comma-separated) or `none`. The other `OFFICECREW_REMOTE_*` are written by `npm run remote:setup`. |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Phone username and scrypt password hash written by `remote:setup`. |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | generated by `remote:setup` | Phone HTTPS port and bind address. |
| `OFFICECREW_REMOTE_NAME` / `OFFICECREW_REMOTE_DOMAIN` / `OFFICECREW_REMOTE_HTTP_PORT` | generated by `remote:setup` | mDNS name `<name>.local`, custom certificate domain, and HTTP redirect port when the remote port is 443. |

### Tool directories & admission windows

| Variable | Default | What for |
| --- | --- | --- |
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | WorkBuddy data root and admission window in days. |
| `OFFICECREW_WORKBUDDY_CLI_DIR` / `OFFICECREW_TRAE_CLI_DIR` / `OFFICECREW_DOUBAO_CLI_DIR` | platform default | Separate data roots for WorkBuddy CLI / TRAE CLI / Doubao CLI; admitted only when different from the desktop folders. |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | automatic detection / `30` | Claude Code account folders (comma-separated) and days. Settings › Tool folders writes the same list to `~/.officecrew/paths.json`; env vars still win. |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | automatic detection / `30` | Codex folders (comma-separated) and days. |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | platform default / `30` | Cursor data root and admission window in days. |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | TRAE CN data root and days. |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / platform default | TRAE hook events and workspaceStorage. |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | platform default / `30` | Doubao Work data root and days. |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` (or `DSH_HOME`) / `30` | DeepSeek data root and days. |
| `OFFICECREW_ACCOUNTS` | — | JSON to customize account names, letters and colors, matched by the account folder name. E.g. `[{"id":".claude-conta2","name":"Work","short":"T","color":"#5cc97b"}]`. |

### Features & appearance

| Variable | Default | What for |
| --- | --- | --- |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Where Pixel Crew keeps its own data (character and room names, the timelapse timeline, the My day stats and `paths.json`). |
| `OFFICECREW_ATTACHMENTS_DIR` | `~/.officecrew/attachments` | Folder for New agent attachments (directory 700, files 600). |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Where the mod (or the statusline tap) writes usage. |
| `OFFICECREW_TIMELINE` | on | `0` turns off timeline recording. In Docker it's always on unless disabled in `.env`. |
| `OFFICECREW_LANG` | system language | Language of the texts the server builds (activities, notices, logs): `zh-CN`, `en`, `pt-BR`, `es`, `fr`. The interface follows the browser or the choice in Settings › Language. See [Languages](#languages). |
| `OFFICECREW_DEMO` | off | `1` turns on demo mode at startup. |
| `OFFICECREW_CODEX` | on | `0` turns off the Codex source. |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` from PATH | The Codex binary that delivers messages (`codex queue`) and the Claude Code executable that the interactive terminal and New agent run. |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Executables for dictation (a local Whisper model in `~/.local/share/whisper/`). |
| `OFFICECREW_UPDATE_CHECK` | on | `0` turns off the new-version check (an anonymous request to the repository's releases on GitHub every 6 h). |
| `OFFICECREW_UPDATE_REPO` | from `package.json` | Overrides the repository (`owner/name`) queried for new versions. |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | off / — | Needs `1` plus an `https://` or `wss://` URL to enable online World. |
| `OFFICECREW_WORLD_DEV` | off | `1` allows a local World server without TLS. |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` means PIDs belong to the host and are not checked. |

**In Docker**, `OFFICECREW_PORT`, `OFFICECREW_BIND`, `OFFICECREW_ALLOWED_HOSTS`, `OFFICECREW_DEMO`, `OFFICECREW_TERMINAL`,
`OFFICECREW_MENSAGENS`, `OFFICECREW_CODEX`, `OFFICECREW_UPDATE_CHECK`, `OFFICECREW_LANG`, `OFFICECREW_PTY`, the `OFFICECREW_WORLD*` and the
`OFFICECREW_REMOTE_*` apply (in `.env` or in the environment), as do `OFFICECREW_CLAUDE_DIRS`, `OFFICECREW_CODEX_DIRS`, `OFFICECREW_USAGE_DIR` and
`OFFICECREW_ACCOUNTS` (read by `docker:up` on the host); the rest are fixed inside the container. Options: `npm run docker:up -- --no-build` (starts without rebuilding),
`npm run docker:down` (stops) and `npm run docker:logs` (follows the logs).

## Pixel Crew World

Pixel Crew World is an online pixel-art city where every Pixel Crew becomes a building, lit up live while the agents work,
and everyone walks around with a character. **It's off by default and no server is predefined**; **nothing leaves
your computer until you create an account** and sign in; `OFFICECREW_WORLD=1` plus `OFFICECREW_WORLD_URL` turns it on. Access is granted
through a waiting list.

**World demo screenshots (fictional city and people)**

| | | |
| --- | --- | --- |
| <img src="../../docs/screenshots/world-cidade.png" alt="The city at dusk and my building" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>The city at dusk and my building</sub> | <img src="../../docs/screenshots/world-cartao.png" alt="A neighbor's building card" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>A neighbor's building card</sub> | <img src="../../docs/screenshots/world-visita.png" alt="Visiting a neighbor by pressing E" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Visiting a neighbor by pressing E</sub> |
| <img src="../../docs/screenshots/world-visita-painel.png" alt="Agent card during a visit" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Agent card during a visit</sub> | <img src="../../docs/screenshots/world-social.png" alt="The greeting wheel" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>The greeting wheel</sub> | <img src="../../docs/screenshots/world-praca.png" alt="The square at night with fireworks" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>The square at night with fireworks</sub> |
| <img src="../../docs/screenshots/world-sem-conta.png" alt="No account" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>No account</sub> | <img src="../../docs/screenshots/world-lista-de-espera.png" alt="Waitlist" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Waitlist</sub> | <img src="../../docs/screenshots/world-personagem.png" alt="Character editor" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Character editor</sub> |
| <img src="../../docs/screenshots/world-predio.png" alt="Your building card" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Your building card</sub> | <img src="../../docs/screenshots/world-enviado.png" alt="What was sent" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>What was sent</sub> |


**How to configure it.** No server is predefined: set `OFFICECREW_WORLD=1` and an `https://` or `wss://`
`OFFICECREW_WORLD_URL` (with `OFFICECREW_WORLD_DEV=1`, local `http://127.0.0.1:<port>` or `http://host.docker.internal:<port>` is allowed). The section shows up in the **Pixel Crew World** window (the city button in the top bar) and only works from this computer (never through the phone port); the
account stays only here, in `~/.officecrew/world.json` (permission 600; in Docker, in the `/data` volume).

| Variable | Default | What for |
| --- | --- | --- |
| `OFFICECREW_WORLD_URL` | (none) | World server address, `https://` or `wss://` only (no path). Required: without it the World stays off. |
| `OFFICECREW_WORLD` | off | `1` turns on everything about the World (routes and interface); `0` keeps it off and nothing leaves your computer. |
| `OFFICECREW_WORLD_DEV` | off | `1` accepts a local world server without TLS: `http://127.0.0.1:<port>` (`npm run dev` already does) or, from inside Docker, `http://host.docker.internal:<port>`. |

**Privacy.** Nothing about your work leaves your computer. From the building, only this goes out: the theme, one floor
per open room (with a random code that changes every day) and, for each agent, main or subagent, the tool, the status,
the appearance, a drawn name and the band of tasks completed that day. Paths, project names, titles, commands,
messages, code, cost, model, branch and your Claude account never leave. The full list, field by field (in Portuguese):
[docs/world/privacidade.md](../../docs/world/privacidade.md). **See what was sent**, on the Your building card, shows the
exact JSON of the last upload, with its size in bytes and the world's reply.

**Account and waitlist.** Sign up with e-mail, **player name** (3 to 20 characters, unique in the world: it stays
reserved for you while you wait on the list and becomes your character's name) and password (12 characters or more;
leaked passwords are refused), a 6-digit code by e-mail and accepting the Terms of Use and the Privacy Policy. Every
account joins a waitlist, and access is granted in batches: an open Pixel Crew checks on its own every 30 minutes. Up to 3
computers per account (**Devices**, with revoke).

**Character.** The player name chosen at sign-up (it can be changed later, once every 30 days), the same appearance
editor as the agents, 2 or 3 personality traits and an intro line from the list (there's no free text in the world
besides the name). You can create it while still on the waitlist.

**Building.** With the account approved and the character created, the building goes up on its own (over a WebSocket)
and follows the office live. The **Your building** card shows the connection, floors, agents, the last upload and, when
the world refuses an upload or stops the building (old version, another computer, suspended or banned account), the
reason; a suspended or banned account gets **Appeal on GitHub** (opens an issue at `https://github.com/nebulac666/pixel-crew/issues`). A building marked as "unverified" (implausible numbers,
under review) stays out of leaderboards and highlights and shows **Dispute on GitHub**. When the world is under
maintenance, the card says so, and Pixel Crew tries again on its own.

**Visibility.** Live (floors, counters and each character's status) or **discreet mode** (only lit or dark and the
number of floors); closed to visits; hide the country; the building's **tokens** only in bands (up to 100 thousand, 1
million…), never the number or the cost, and they can be turned off; leaderboard and compactions only if you turn them
on; knocks on the door (**Let me know when someone knocks**) only if you turn it on.

**City.** The **World** button in the top bar swaps the office for the city: walk with the arrows/WASD or by clicking,
each building's card shows floors, agents and status, and the minimap sits in the corner; paused or out of the world,
your building stays dark, but you can still walk around the city. In demo mode (`?mock=1&world=approved&scene=city`,
only fictional buildings and people): *the city* and
*a building's card*.

**Visits.** Near a building's door, **Enter (E)** takes you inside: the owner's live office, with rooms under made-up
names and the agents in their current status, view only (no terminal, messages or permissions, and nothing about the
work); a building closed to visits can only be seen from outside. On yours, you see "N visitors now" (only the count,
never who). In demo mode: *the visit* and
*the visit panel*.

**Social.** In the city, with no free text anywhere: **L** likes the building by the door, **G** opens the greeting
wheel (ready-made phrases, translated for whoever reads them) and **K** knocks on the door of owners who accept it; each
person's card has Greet, Block and Report, and the minimap takes you to a building by its code ("Go to HB-XXXX") or to
any lit building. Inside a building, **Like** and **Leave a stamp** at the front desk (one per building per day). In the
square, the thermometer of the city's weekly goal and, when it's reached, fireworks. In the office, the "❤️ N today"
chip and the "While you were away" card with the visits, likes and stamps left at the front desk (never who); people you
blocked are listed in **Blocked**, with **Unblock**. In demo mode:
*the greeting wheel* and
*the square with the fireworks*.

**Pause, leave, delete.** **Pause** turns the building off right away and keeps the lot (after 30 days paused, it
disappears from the map; 30 days later, it's removed). **Leave the world** removes the building and frees the lot; the
account and the character stay, and coming back creates a new building. **Delete account** (in **Account and data**,
with the code that arrives by e-mail) takes the building and the profile out of the world right away, deletes the
account, likes, blocks, reports you made and devices from the database within 7 days (and from backups within 30) and
deletes `world.json` from this computer. With no word from Pixel Crew for 7 days, the building disappears from the map
and, 30 days later, is removed; an e-mail warns 3 days before (can be turned off in **Account and data**).

**Export.** **Download my data** (in **Account and data**) saves `officecrew-world-dados.json` with what the world keeps
about your account: e-mail, dates, character, visibility, devices, building, likes given, blocks and reports you made.
Once a day.

**Truthful data.** The World only works if the buildings are real: changing Pixel Crew to send invented or inflated
floors, agents, statuses, tokens or characters breaks the Terms of Use and gets the account banned (the server checks
the plausibility of every packet). Changing Pixel Crew for anything else stays free (Apache-2.0). How Pixel Crew talks to the World
(in Portuguese): [shared/world/README.md](../../shared/world/README.md).

**Testing with a local world server.** For World development, with the world server running on the same computer (for
example, in Docker, published on port 4848):

- Outside Docker: `OFFICECREW_WORLD_URL=http://127.0.0.1:4848 npm run dev`.
- With Pixel Crew in Docker: in this folder's `.env`, `OFFICECREW_WORLD_URL=http://host.docker.internal:4848` and
  `OFFICECREW_WORLD_DEV=1`; then `npm run docker:up`, which ends with the World line
  (`Pixel Crew World: on: http://host.docker.internal:4848`, or why it stayed off). `docker-compose.yml` already maps
  `host.docker.internal` to the host (`extra_hosts` with `host-gateway`; Docker Desktop already has the name). On
  Linux, the world server must listen on an interface the container can reach (`0.0.0.0` or the Docker bridge IP): a
  port published only on the host's `127.0.0.1` doesn't answer through `host-gateway`.
- Without TLS, only with `OFFICECREW_WORLD_DEV=1` (or `--dev`) and only for `127.0.0.1` and `host.docker.internal`;
  otherwise, only `https://` or `wss://`. The world server must accept the name used in the URL as its game host
  (otherwise it answers `421`).

How the section looks, in demo mode (`?mock=1&world=logged_out`, `waiting` or `approved`; in Portuguese):
*no account*, *waitlist*,
*character*, *Your building* and
*what was sent*.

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

- **Unified seven-tool layer:** `server/sources/` reads each tool's own files and maps them onto one state machine,
  one token/work-time/credit definition and one room per real `cwd`. See [Accounts, usage and unified metrics](#accounts-usage-and-unified-metrics).
- **Who's in the office:** while a session is open, Claude Code keeps `sessions/<pid>.json` with the
  project and the status (busy, idle, waiting on you or waiting on a background shell); other tools expose their own
  session files or databases. That's what decides who shows up and what each one does, within the 30-day window.
- **Running shells:** in the transcripts, each background `Bash` (or long foreground command) becomes a
  "shell" with a label and a timer, until the notification arrives that it finished, failed or was interrupted.
- **Social life:** the hangouts, the personalities and the coins are a simulation in the browser (`client/src/world/social/`),
  with no effect at all on the real agents. The personality comes from each agent's seed (it's the same in any
  browser); the wallets are kept in the browser's `localStorage`.
- **What each one is doing:** the server follows the end of the transcripts (`.jsonl`) of the open sessions and turns
  each tool call into an activity, with an icon, in the server's language (see [Languages](#languages)). Tasks, title, model and
  stats come from there too.
- **Subagents:** the transcripts in `<sessão>/subagents/` (including those from workflows) become characters linked to the
  agent that called them.
- **GitHub:** PRs, pushes, CI and releases come from the same transcript lines (the command and its output, or the
  `gitOperation` that Claude Code itself records); nothing is queried on GitHub.
- **The drawing:** the browser receives the state over SSE and draws everything on a canvas — characters, furniture, floors and walls
  are pixel art **generated by code**; the logo, the illustrations and the pictures on the walls, on the other hand, were generated with AI.

<details>
<summary><b>Code structure and API</b></summary>

```
shared/   protocol types, activity labels, five-language texts (Simplified Chinese source + four translations), World protocol
server/   pure Node HTTP + SSE server, seven tool sources, unified usage/credits/rooms, office model
client/   Vite: src/art (procedural pixel art), src/world (canvas office), src/ui (leaderboards, history, help, settings)
scripts/  build, docker-up, installers, screenshots and the brand/link gate
mod/      the Pixel Crew mod and permission/message plugins (Claude Code plugins; marketplace in .claude-plugin/)
electron/ desktop wrapper
```

| Route | Description |
| --- | --- |
| `GET /api/stream` | SSE with the `snapshot`, `feed` and `notice` events (format in `shared/types.ts`). |
| `GET /api/snapshot` | Current state of the office. |
| `POST /api/refresh` | Immediately resync sessions and room names and return the latest snapshot (Top bar Refresh button). |
| `GET /api/agents/:id` | An agent's details, with up to 200 activities. |
| `GET /api/agents/:id/terminal` | Terminal SSE (`init` and `append` events); local access only. |
| `PUT /api/agents/:id/character` | Edit the character: `{name, seed, parts}` saves the main agent's name and look as the project's (the room's) character; local access only. |
| `DELETE /api/agents/:id/character` | "Back to random": deletes the project's character and the agent goes back to its random name; local access only. |
| `GET /api/sessions/recent` | Session history across all seven tools (7 / 30 / 90 days or custom range); local access only. |
| `GET /api/sessions/:conta/:sessionId/terminal` | SSE of the conversation of a session from the history (same protocol as the terminal); local access only. |
| `GET /api/stats?day=AAAA-MM-DD` | My day stats (time per status, projects, accounts, hours, waits, tokens and cost). |
| `GET /api/stats/days` | Days with stats (the last 30). |
| `GET /api/timeline/days` | Days recorded for the timelapse, with size and the time of the first and last entries. |
| `GET /api/timeline/:dia` | A day's timeline (`AAAA-MM-DD`), in JSONL (gzipped). |
| `GET /api/health` | Health: version, demo, Docker, terminal, answering and sending messages from the office, sources and usage status of each account. |
| `POST /api/demo` | `{"enabled": true \| false}` turns the simulated agents on or off. |
| `POST /api/rooms/rename` | `{"id": sala, "name": nome}` renames the room (empty goes back to the folder name); the name is stored in `rooms.json`, in the data folder. Local access only. |
| `GET /api/mod/summary` | For the Claude Code mod: version, how many agents, how many are working and who needs you (without the demo and, with `?account=&session=`, without its own session). |
| `/api/permissions…` | Answering from the office: the permission hook registers the request (permission or question) and waits; the page fetches the details and decides or answers. Local access only. |
| `/api/messages…` and `/api/mod/inbox…` | Sending messages: the page puts the message in the queue and follows its delivery; the `officecrew-mensagens` plugin fetches it, delivers it to the session and confirms. Local access only. |
| `POST /api/codex/events` | Events from the Codex hooks (session opened, tool, approval, end of turn). Local access only. |
| `/api/codex/bridge/poll` and `/ack` | `npm run codex:bridge` fetches the messages for Codex and confirms delivery. Local access only. |

More server details in [`server/README.md`](../../server/README.md).

</details>

<details>
<summary><b>What Docker mounts and why</b></summary>

| Host | Container | What for |
| --- | --- | --- |
| `<conta>/sessions/` | `/claude/<conta>/sessions` (read-only) | Open sessions and their status. |
| `<conta>/projects/` | `/claude/<conta>/projects` (read-only) | Transcripts of the sessions and subagents. |
| `~/.codex/sessions/`, `archived_sessions/`, `thread-writer-locks/` | `/codex/...` (read-only) | Codex conversations and open-session locks. |
| `~/.officecrew/usage/` | `/usage` (read-only) | Usage captured by the mod (or by the statusline tap). |
| `officecrew-data` volume | `/data` | Pixel Crew's own data (character names, the timelapse timeline and the My day stats). |
| `~/.officecrew/remote-tls/server/` | `/remote-tls` (read-only) | Only after `npm run remote:setup`: the server certificate and key of the [phone with login](#phone-with-login-and-https-approving-requests) (never the CA key). |

The account folder is **never** mounted whole (credentials and settings live there). The container runs as an unprivileged
user, with a read-only file system, no extra capabilities and with `no-new-privileges`. The accounts'
metadata (letter, email, organization) is read on the host by `docker:up` and passed to the container. Only the Claude
Code and Codex sources run inside Docker; WorkBuddy, Cursor, TRAE CN, Doubao Work and DeepSeek are read in Node mode.

</details>

## Privacy and security

- **Read-only:** Pixel Crew never writes to the tools' session folders. The exceptions are the installers, which you run:
  `npm run mod:install` / `mod:uninstall` uses `claude plugin` itself (which registers the marketplace and the plugins
  in `settings.json` and in `<conta>/plugins/`) and, on install, removes the old tap and hook with a backup; in the old
  way, `npm run usage:install` / `usage:uninstall` changes only the `statusLine.command` in `settings.json` and
  `npm run hooks:install` / `hooks:uninstall`, only the `hooks.PermissionRequest` list — always with a backup first.
- **The mod:** runs inside each Claude Code session, with your permissions (like every mod), and only does what is
  listed in [`mod/README.md`](../../mod/README.md) — `claude plugin validate mod/officecrew` shows the events and the calls,
  without running anything. It only writes the 5-hour and weekly usage percentages (and when they reset) to
  `~/.officecrew/usage/<conta>.json`; for the "needs you" line and `/officecrew`, it only talks to Pixel Crew at
  `127.0.0.1`. It doesn't read the conversation, doesn't call the model and doesn't send anything off the computer. It's loaded from this
  folder: whatever is in it (including after a `git pull`) is what runs. The messages plugin
  (`officecrew-mensagens`) is separate precisely because it acts: it types into the session what you sent from the office.
- **Local only, by default:** the server only accepts connections from the computer it runs on; opening it to the local network is optional.
  There's no telemetry. The only external call is the new-version check: every 6 hours, an anonymous request,
  with no token, to the public GitHub API (`api.github.com/repos/nebulac666/pixel-crew/releases/latest`). It doesn't send anything
  about your sessions; GitHub only sees your IP and the version in use, which goes in the `User-Agent`.
  `OFFICECREW_UPDATE_CHECK=0` turns off the request.
  [Pixel Crew World](#pixel-crew-world) (off by default) only sends something to the world server after you create an
  account and sign in, and only what is listed in [what leaves your computer](../../docs/world/privacidade.md) (in Portuguese);
  `OFFICECREW_WORLD=0` turns it all off.
  So is the [phone with login](#phone-with-login-and-https-approving-requests), which only exists after `npm run remote:setup`.
- **No credentials:** Pixel Crew doesn't read passwords or access tokens. From each account's `.claude.json` it only uses the
  email, the organization and the `/usage` cache; live usage comes from the mod (or the statusline tap).
- **Masked secrets:** tokens and passwords in known formats (`Bearer`, `-u usuário:senha`, `TOKEN=`, `sk-…`,
  `ghp_…`, `AKIA…` keys, JWTs, passwords in URLs) become `***` before they reach the browser.
- **Protected against malicious sites:** the server refuses addresses that aren't `localhost`/IP (DNS rebinding) and
  `POST` requests coming from other origins (CSRF), and doesn't let the page be embedded in other sites.
- **Local-only terminal:** the full conversation of the sessions (and the history of the ended sessions, with their
  titles) only leaves the server with Pixel Crew reachable only from the computer it runs on (`OFFICECREW_HOST` local in Node;
  `OFFICECREW_BIND` local in Docker) — there's no way to
  turn it on with the port exposed — and each request has to come through `localhost`/`127.0.0.1`: network IPs and names from
  `OFFICECREW_ALLOWED_HOSTS` (proxies, tunnels) are refused. Secrets are masked and long texts truncated before
  they reach the browser; in demo mode, the conversation is made up. `OFFICECREW_TERMINAL=0` turns it off for good.
  The one exception is the [phone with login](#phone-with-login-and-https-approving-requests), and only with `terminal` in `OFFICECREW_REMOTE_ALLOW`.
- **Timelapse timeline:** only the summaries that already show up on screen (one-line activity, status, titles,
  account usage, with no emails, full commands or conversations), written to `~/.officecrew/timeline/` and deleted after
  7 days. `OFFICECREW_TIMELINE=0` turns off recording.
- **Answering from the office, local only:** approving or denying acts on the sessions, so it follows the same safeguard as the
  terminal (local bind, local `Host`, no proxies or tunnels) and only exists with the permission hook (the one from the
  `officecrew-permissoes` plugin or the old way's) installed by you. Answers require JSON and a local origin (a site
  open in the browser can't send them), the hook only talks to `127.0.0.1` and, when in doubt — Pixel Crew down,
  an error, a timeout — it exits without deciding: the terminal decides. The full command or the diff only leaves the server for
  whoever opened the page from the computer it runs on. "Always allow" only applies a rule that Claude Code itself suggested
  for that request. Note: any program or person that can open `http://localhost:8181` on this machine
  can also answer; on computers shared with other users, don't install the hook
  (`npm run mod:install -- --sem-permissoes`).
  Exception: the [phone with login](#phone-with-login-and-https-approving-requests) answers too (that is its default) and sees the same command or diff.
- **Sending messages, local only — and with a warning:** the message goes into the session as if you had typed it, so
  whatever the agent can do with a request of yours applies. It follows the same safeguard (local bind, local `Host`, JSON and local origin,
  so a site open in the browser can't send one), but **any program on this machine** that talks to
  `http://localhost:8181` — including an agent running a command — can leave a message for another session
  that has the plugin. If that doesn't work for you (shared computer, agents running unsupervised), don't
  install the plugin (`npm run mod:install -- --sem-mensagens`) or turn it off with `OFFICECREW_MENSAGENS=0`. The text of the
  messages isn't saved: it disappears from the server as soon as it's delivered.
  From the [phone with login](#phone-with-login-and-https-approving-requests), only with `messages` in `OFFICECREW_REMOTE_ALLOW`.
- **Interactive terminal, opt-in — and with a warning:** with `OFFICECREW_PTY=1`, the office opens Claude Code in
  any folder, types into it (including `!comando`, which runs in the shell) and ends or takes over sessions open in other
  terminals. It follows the same safeguard as the terminal (local bind, local `Host`, no proxies or tunnels) and each request
  has to come from the computer it runs on, with a local origin (a site open in the browser can't send one). Even so,
  **any program on this machine** that talks to `http://localhost:8181` — including an agent running a command —
  gets that power. Before ending a process from outside, Pixel Crew checks in the session registry and in the system that
  that PID is still that Claude Code (same start time and executable). On shared computers or with agents
  running unsupervised, leave it off.
- **Phone with login, opt-in:** only exists after `npm run remote:setup`. A second port with HTTPS (a local CA that only
  signs `.local` names, `localhost`, your own address and private IPs), a username and a password (only the scrypt
  hash is stored); the session is an `HttpOnly`, `SameSite=Strict`, `Secure` cookie signed with HMAC. On that port,
  what is allowed comes from `OFFICECREW_REMOTE_ALLOW` (by default, only answering permission requests), never from the
  Host header; the routes of the hooks, the plugins and the host helper, the interactive terminal, the character editor
  and renaming rooms never work through it. Whoever has the password gets what you allowed: choose a strong one and
  allow only what you need. The CA key stays in `~/.officecrew/remote-tls/ca` and never goes into the container.
- **New agent, opt-in:** with `OFFICECREW_PTY=1`, the office starts Claude Code sessions with the request you wrote, in
  the folder you choose — the same warning as the interactive terminal applies. Attachments are written to
  `~/.officecrew/attachments/` (folder 700, files 600). In Docker, whoever starts the sessions is the host helper
  (`npm run codex:bridge`), which also reads the delivery files only from known project folders (the ones Claude Code
  has in `<conta>/projects`), the temporary folder and the attachments.
- **Character editor, local only:** saving or going back to random changes the office and writes to `names.json`, so it
  follows the same safeguard as the terminal (local bind, local `Host`, no proxies or tunnels): without it, the pencil doesn't show up
  and the server answers `403`. Changes require JSON and a local origin. `OFFICECREW_TERMINAL=0` turns it off too.
- **My day stats and daily leaderboards:** only aggregate numbers (time per status, counts, tokens, credits, cost)
  with project, account and agent names, kept in `OFFICECREW_DATA_DIR/stats/` for 30 days — nothing from the conversation.
- **All seven sources:** Pixel Crew only reads the session files, databases and transcripts that WorkBuddy, Codex,
  Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek write themselves, within the configured admission window.
  Cursor, TRAE CN, Doubao Work and DeepSeek are read-only: no credentials, no interactive actions. Trae transcripts
  are encrypted, so their tokens stay at 0 without estimation. See
  [Per-tool data sources and differences](#per-tool-data-sources-and-differences).
- **Codex:** Pixel Crew only reads the conversations (`sessions/`, `archived_sessions/`) and the locks of the open sessions
  (`thread-writer-locks/`); in Docker, only those three folders are mounted, read-only. It never reads `auth.json`,
  `config.toml`, the shell environment (`shell_snapshots/`), the prompt history, the logs or the Codex databases, and doesn't
  show the ChatGPT account ids. `npm run codex:install` only adds groups to `hooks.json` (with a backup; those from
  other apps stay where they are) and writes `~/.officecrew/codex-hook.json`; approving the hooks is always up to you, in
  `/hooks`. The hooks only talk to `127.0.0.1`. Messages to Codex carry the same warning as those to Claude Code: any
  program on this machine that talks to Pixel Crew can leave a message in a session's queue.
- **What shows up on screen:** activity summaries (tool, file, command or query), session titles,
  tasks and stats (and, in the terminal, the conversation). Don't expose the port on networks you don't
  trust.

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Server + Vite at http://localhost:8181, with hot reload. |
| `npm run dev:client` | Vite only, at http://localhost:5173 (open it with `?mock=1`; `/api` is proxied to port 8181). |
| `npm run demo` | `npm run dev` with demo mode on. |
| `npm run build` / `npm start` | Builds and runs the production version. |
| `npm test` | Tests (Vitest). |
| `npm run typecheck` | Type checking for the client, the server and the scripts. |
| `npm run i18n:check` | Enforces 3142/3142 key parity across en / es / fr / pt-BR. |
| `npm run brand:check` | Audits brand wording, the top-bar pixel wordmark, seven tool names, README completeness and every local relative link. |
| `npm run verify` | Runs typecheck, i18n:check, brand:check, test and build in order (also used by CI). |
| `claude plugin test mod/officecrew` | Mod tests (no session, account or network); same for `mod/officecrew-mensagens`. |
| `claude plugin validate .` | Validates the marketplace (`.claude-plugin/marketplace.json`); with `mod/officecrew`, `mod/officecrew-permissoes` or `mod/officecrew-mensagens`, validates the plugin and lists the mod's events and calls. |
| `claude --plugin-dir mod/officecrew` | Opens a session with the mod from this folder, without installing it (edit and run `/reload-plugins`). |
| `npm run mod:status` | Shows, per account, the marketplace, the plugins and the installed versions. |
| `npm run demo:timeline` | Generates a made-up timeline (demo mode simulator) for the timelapse. |
| `npm run release` | Publishes the `package.json` version on GitHub (tag and release with the notes from `CHANGELOG.md`). |

To take screenshots without opening your browser, `scripts/shot.mjs` uses an isolated headless Chromium (Playwright).
The first time, download the browser (just once): `npx playwright-core install chromium-headless-shell`.

```bash
node scripts/shot.mjs 'http://localhost:8181/?mock=1&speed=3' /tmp/officecrew.png --size 1400x900 --wait 4000
```

In the browser console, `officecrew.world.debug` has tools for testing scenes (e.g.
`officecrew.world.debug.setHour(21)` to see the night). To set the time right when it opens, use `?hora=21:30` in the URL.

**Timelapse with made-up data only** (e.g. to record a GIF): `npm run demo:timeline` runs the demo mode
simulator offline and records a whole day (by default, yesterday from 9 a.m. to 7 p.m., with a busy morning, a quieter lunch and a
peak in the afternoon) in `<tmp>/officecrew-demo/timeline/`. Then start a Pixel Crew that only reads that folder and doesn't show your
sessions, and open the Timelapse:

```bash
npm run demo:timeline -- --data-dir /tmp/officecrew-demo        # opções: --date, --start 8:30, --hours, --sessions, --seed
mkdir -p /tmp/officecrew-demo/vazio
OFFICECREW_DATA_DIR=/tmp/officecrew-demo OFFICECREW_TIMELINE=0 OFFICECREW_CLAUDE_DIRS=/tmp/officecrew-demo/vazio \
  OFFICECREW_PORT=4848 npm start                                 # after npm run build; open http://localhost:4848
```

`OFFICECREW_TIMELINE=0` avoids writing to that folder; with recording on, days older than 7 days are deleted.

**Publishing a version:** every version has its own section in [`CHANGELOG.md`](../../CHANGELOG.md), with what went in. While
working, note the changes under "Não lançado" (Unreleased). To release:

1. Bump the number with `npm version minor --no-git-tag-version` (or `patch`, for a bug-fix-only version).
2. Replace "Não lançado" with the version and the date (`## [0.3.0] - AAAA-MM-DD`), leave an empty "Não lançado" above it and
   update the links at the end. `npm test` fails if the `package.json` version doesn't have a section.
3. Merge into `main` and run `npm run release` (it needs an authenticated [`gh`](https://cli.github.com/); `-- --dry-run`
   only shows the notes). The script creates the `v0.3.0` tag and the release with the section's text. From then on, Pixel Crew
   users see the **New version** badge.

## Troubleshooting

<details>
<summary><b>The office is empty</b></summary>

Only **open** Claude Code sessions show up. Check whether there's one running and whether the account was detected at
`http://localhost:8181/api/health`. If the account folders are somewhere else, use
`OFFICECREW_CLAUDE_DIRS=/path/to/account1,/path/to/account2`.

</details>

<details>
<summary><b>Usage shows "no data" or "outdated"</b></summary>

Run `npm run mod:install` (or, on Claude Code older than 2.1.287, `npm run usage:install`) and check with
`npm run mod:status` (or `npm run usage:status`). The numbers arrive after the next reply in an open session
of that account; in a session opened before the install, run `/reload-plugins` or reopen the session. A **—** in place
of the percentage means the window has reset since the last collection.

</details>

<details>
<summary><b>The mod doesn't load in a session</b></summary>

Run `npm run mod:status`: it shows the Claude Code version (the mod needs 2.1.287 or newer) and, per account,
whether the marketplace points to this folder and whether the plugins are installed and enabled. In a session opened before the
install, run `/reload-plugins`; `/plugin` shows, below the tabs, the loaded mods (e.g.
`1 mod active · officecrew`). Mods don't run with `"disableAllHooks": true` in the account's `settings.json` or with
`claude --safe-mode`.

</details>

<details>
<summary><b>"Port 8181 is already in use"</b></summary>

Another Pixel Crew (Node or Docker) is already running. Stop it (`npm run docker:down`, or Ctrl+C in the
`npm start` terminal) or use another port: `OFFICECREW_PORT=4848 npm run docker:up` (Docker) or `OFFICECREW_PORT=4848 npm start`
(Node).

</details>

<details>
<summary><b>It doesn't open on my phone</b></summary>

Check that you created `.env` with `OFFICECREW_BIND=0.0.0.0` and recreated the container (`npm run docker:up -- --no-build`), that
the phone is on the same Wi-Fi and that the computer's firewall allows connections on port 8181. By IP it works right away;
to open it by a name (e.g. `meu-mac.local`), add `OFFICECREW_ALLOWED_HOSTS=meu-mac.local` (in Docker, in the same
`.env`).

</details>

<details>
<summary><b>The terminal doesn't open</b></summary>

The terminal only exists with Pixel Crew reachable only from the computer it runs on. Check that `.env` doesn't have
`OFFICECREW_BIND=0.0.0.0` (or, in Node mode, that you didn't use `OFFICECREW_HOST=0.0.0.0`) or `OFFICECREW_TERMINAL=0`, and open it through
`http://localhost:8181` (through the network IP or a name from `OFFICECREW_ALLOWED_HOSTS` it's refused). In Docker, a container
created before this feature needs to be recreated: `npm run docker:up`. The startup log (`npm run docker:logs`)
says whether the terminal is on and, if it isn't, why.

</details>

<details>
<summary><b>The permission request (or the question) doesn't show up in the office</b></summary>

Run `npm run mod:status`: it says, per account, whether the `officecrew-permissoes` plugin is installed and enabled (and whether
the old hook was left alongside it, which would make two of them answer) and whether Pixel Crew is handling requests. In the old way,
`npm run hooks:status` says whether the hook is installed and pointing to this folder. The request is only diverted with some
Pixel Crew page opened through `http://localhost` (or `127.0.0.1`) and with the terminal on (same safeguard). Sessions
opened before the install load the plugin with `/reload-plugins` (or when reopened). In the old way, if Pixel Crew
uses another port, reinstall with `npm run hooks:install -- --port <porta>`. For the agent's questions, the plugin
must be from 0.6.0 or newer: run `npm run mod:install` after updating.

</details>

<details>
<summary><b>Codex doesn't show up in the office (or shows up with a delay)</b></summary>

The startup log (`npm run docker:logs`) says how many Codex accounts Pixel Crew found; if it's none, point to the
folder with `OFFICECREW_CODEX_DIRS` (and run `npm run docker:up` again: in Docker, only the folders that existed at
`docker:up` are mounted). Without the hooks, Codex shows up through its files, which are only written after each step:
run `npm run codex:install`, **approve the hooks in `/hooks` in Codex** and check with `npm run codex:status`. Codex runs
the hooks through the login shell, which may have an old Node; `codex:install` picks a Node 22+ and tells you which one (or use
`--node <caminho>`). A freshly opened CLI session only shows up with the **first message**: before that, Codex doesn't
say which folder it's in (it only creates the session lock), and without the folder there's no room.

</details>

<details>
<summary><b>The message box doesn't show up (or stays queued)</b></summary>

The box only shows up for main agents whose session has the `officecrew-mensagens` plugin connected: run
`npm run mod:status` (it says, per account, whether the plugin is installed and whether Pixel Crew has messages turned on) and, in
sessions opened before the install, `/reload-plugins`. Without the plugin, the agent's details show the install
hint. Messages follow the terminal's safeguard and `OFFICECREW_MENSAGENS=0` turns them off; the startup log
(`npm run docker:logs`) says whether they're on and, if they aren't, why. A message that stays **queued** and fails
with "the session didn't fetch the message" means the session stopped asking Pixel Crew (it closed, or the plugin was
turned off).

</details>

<details>
<summary><b>In Docker, a closed session stays in the office</b></summary>

This happens if Claude Code was force-quit without deleting its own entry in `sessions/` (in Docker there's no way to
check whether the process still exists). Running with Node (`npm start`), Pixel Crew checks the processes and this doesn't
happen.

</details>

<details>
<summary><b>In Docker, an account outside /Users doesn't show up</b></summary>

Docker Desktop only shares some Mac folders with containers (by default `/Users`, `/Volumes`, `/private` and
`/tmp`). Add the folder in *Settings › Resources › File sharing*.

</details>

<details>
<summary><b>The page won't open, or says "execution capability expired"</b></summary>

Ensure `npm run build` ran and the service is up. When launched from a sandboxed AI tool, it may inherit a one-time
sandbox credential; use `./start-clean.sh` wrapped with an outer double fork + setsid. On a port conflict, use
`OFFICECREW_PORT=8182 npm start`. Logs are in `~/.officecrew/standalone.log` (Docker: `npm run docker:logs`).

</details>

<details>
<summary><b>Room assignment looks wrong, or a deleted session still appears</b></summary>

Rooms use longest-path matching on real `cwd` / `space_id` / `project_roots`. Drag the session to the correct project
in Settings, or point `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS` to the right directory. Deletions, archives, renames
and project moves sync via 200 ms DB + file watchers; check the "Found" badge in Settings › Tool folders.

</details>

<details>
<summary><b>Usage shows 0 tokens</b></summary>

That source exposes no per-request usage (for example TRAE CN transcripts are encrypted). No estimation by design —
see [Accounts, usage and unified metrics](#accounts-usage-and-unified-metrics).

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

`npm run docker:down`, then `docker volume rm officecrew_officecrew-data` (deletes the saved names) and
`npm run docker:up`.

</details>

## Disclaimer

Pixel Crew is an independent project, **not affiliated with, sponsored or endorsed by Anthropic, OpenAI, Tencent,
Cursor, TRAE, ByteDance, DeepSeek or any other tool vendor**. Tool names are used only to describe compatibility and
remain trademarks of their owners.

To show the agents, Pixel Crew only reads local session files and databases that those tools write on your machine.
Some of these formats aren't documented and may change between tool versions: after an update, Pixel Crew may stop
working, fully or partially, until it's adjusted.

## Credits & license

**Pixel Crew stands on the shoulders of giants.** This is an independent modified fork of OfficeCrew by musenli
(Apache-2.0), itself derived from Habblaud by Márcio Junior (MIT). The original project created the pixel office,
social simulation, terminal and cross-tool framework; Pixel Crew rewrites WorkBuddy, Codex, Claude Code, Cursor,
TRAE CN, Doubao Work and DeepSeek into a unified admission, usage and real-time sync layer, and adds history providers,
daily leaderboards, session history calendar and a brand/link gate.

- [Apache-2.0](../../LICENSE), [NOTICE](../../NOTICE) and `licenses/` third-party attributions (xterm.js, Pixelify Sans) are preserved in full
- Every modified file carries a `Modified 2026 by nebulac666 for Pixel Crew` notice; the complete list is in [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Internal identifiers (`OFFICECREW_*` env vars, Docker service name, plugin names and `~/.officecrew` data dir) are kept for script and data compatibility; Pixel Crew is an independent project, not affiliated with or endorsed by the original authors
- The images in `client/public/assets` (logo, illustrations, pictures and posters) were generated with AI for this project and converted into pixel art by the scripts in `scripts/assets/`

## Social life

When two or more agents have nothing to do — idle, or waiting on a shell for more than 40 seconds — they stop
wandering around alone and get together. Nobody plans anything: each character has a **personality**, **friends** and
**rivals**, and that decides what it prefers to do, with whom and what it says. Someone waiting on a shell only leaves the desk
for a hangout (alone, it sticks with the popcorn) and takes the hourglass along; when the command finishes — or when you send
a new request to someone — it lets the group know ("Oops, they're calling me! 🏃") and runs back to its desk.

<p align="center"><img src="../../docs/screenshots/social-lounge.gif" alt="Lounge with three hangouts at once: watching TV on the couch, ping-pong and an arcade duel (animated)" style="max-width:100%;height:auto;border-radius:6px" /></p>

### The hangouts

| | Hangout | What happens |
| --- | --- | --- |
| 📺 | **TV in the lounge** | Soccer, a soap opera or cartoons, with popcorn on the couch. During soccer the fans cheer along with the "GOL" flashing on the screen (or groan at the other team's goal); during the soap opera, little hearts and "No way! 😱". Nap lovers end up falling asleep on the couch. |
| 🎮 | **Video games** | Two on the couch with controllers, the TV in split screen (racing or fighting), best of 3, trash talk ("What's with this lag?!") and fans. |
| 👾 | **Arcade** | A duel at the lounge's two machines, a single match. |
| 🏓 | **Ping-pong** | Up to 5 points, with the ball going back and forth, the score in the bubbles ("3 × 2 🏓") and fans behind the table. |
| ☕ | **Kitchen chat** | Each one grabs a coffee (or water) and sits at the table: gossip with coworkers' names ("Did you see 晓雯's commit? 👀"), jokes (the group cracks up), work talk ("Deploy on a Friday? 😈") and topics about the day and the time ("TGIF! 🎉"). |
| 💬 | **Chat** | Two coworkers standing in a corner of the lobby, the kitchen or the lounge. |
| ✊ | **Rock-paper-scissors for coins** | "Jo… Ken… Po!", the hand signs appear over their heads, the winner celebrates and the coins fly from one to the other; the loser gets upset and, if competitive, asks for a rematch. A tie goes again. Anyone walking by may stop to watch. |
| 💄 | **Bathroom mirror** | Lipstick or a comb, with the face reflected in the mirror and a sparkle at the end. Works alone or in pairs ("Can I borrow your comb?"). |

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/social-rps.png" alt="Rock-paper-scissors in the lobby: gestures and coin bubbles, with coworkers watching" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/social-kitchen.png" alt="Four coworkers chatting with coffee around the long kitchen table" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>Rock-paper-scissors for coins.</b> The bet comes from the personality (betting lovers bet big, penny-pinchers bet little) and never goes over the balance of whoever has less.</td>
    <td><b>Kitchen chat.</b> Whoever is more sociable talks more; the reactions depend on the topic (a big laugh at a joke, 👀 at gossip).</td>
  </tr>
  <tr>
    <td><img src="../../docs/screenshots/social-mirror.png" alt="Two coworkers freshening up in front of the bathroom mirrors" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td><img src="../../docs/screenshots/social-drawer.png" alt="Social life section in the agent drawer: current gathering, coins, traits, catchphrase, friends and rivals" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>At the mirror.</b> Vanity lovers stop by the restroom whenever they can — and show up reflected.</td>
    <td><b>In the agent's details.</b> What it's doing, the wallet, the score, the personality, friendships and rivalries (with the head-to-head record) and the statement.</td>
  </tr>
</table>

### Personalities

Each agent has 2 or 3 traits, drawn from its seed (it's always the same person, in any browser):

🏆 Competition · 🎲 Betting · 🎮 Games · 📺 TV & shows · 🗣️ Gossip · 💄 Vanity · ☕ Caffeine · 😂 Jokes · 🏓 Sports ·
🙈 Shyness · 💰 Thrift · 😴 Naps · 🧘 Calm · 📚 Reading

The traits change what each one chooses (TV lovers turn on the TV, sports lovers call people over for ping-pong), whom
they call (friends look for each other; rivals challenge each other in games), what they say and even who plays better. Each one also has a
catchphrase ("Done and done!", "Let's code!"). Hover over a trait in the agent's details to see what it does.

### Coins

Made-up coins (🪙), just to make the bets more fun:

| | |
| --- | --- |
| **Arrived at the office** | 🪙100 (subagents, 🪙30) |
| **Task done** (item on the task list) | +🪙10 |
| **Request handled** (end of turn) | +🪙5 |
| **Subagent delivered the result** | +🪙15 |
| **Bets** (rock-paper-scissors; matches between rivals or with betting lovers) | whatever the loser loses goes to the winner |

Each gain shows up as "+🪙10" over the head; matches and bets go into the activity feed. The balance, the score
and the statement are saved in the browser (each browser has its own economy: the bets are drawn there) and are
forgotten three days after the agent leaves.

> All of this is just Pixel Crew putting on a show: nothing changes in the Claude Code agents, which keep working normally.

---

<p align="center">
  Made with ☕ and lots of <a href="https://code.claude.com">Claude Code</a> agents.
</p>

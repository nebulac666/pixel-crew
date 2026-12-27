# Modifications (Apache-2.0 section 4(b))

Pixel Crew is a modified fork of [OfficeCrew](https://github.com/musenli-agent/officecrew)
by musenli, licensed under the Apache License, Version 2.0. Original copyright and
`NOTICE` attributions (including Habblaud, MIT, xterm.js and Pixelify Sans) are retained.

Every modified source and documentation file carries a prominent "Modified 2026 by
nebulac666 for Pixel Crew" notice. The complete list follows.

## Modified files

- `CONTRIBUTING.md`
- `NOTICE`
- `README.en.md`
- `README.md`
- `client/src/net/store.ts`
- `client/src/ui/drawer.ts`
- `client/src/ui/format.test.ts`
- `client/src/ui/help.ts`
- `client/src/ui/hovertip.ts`
- `client/src/ui/icons.ts`
- `client/src/ui/index.ts`
- `client/src/ui/rows.ts`
- `client/src/ui/styles.css`
- `client/src/ui/topbar.ts`
- `client/src/ui/usage-source.test.ts`
- `client/src/ui/usage.ts`
- `client/src/world/index.ts`
- `client/src/world/sim/sim.test.ts`
- `client/src/world/sim/sim.ts`
- `docs/upstream/README.es.md`
- `docs/upstream/README.fr.md`
- `docs/upstream/README.pt-BR.md`
- `package.json`
- `server/http/app.ts`
- `server/http/http.test.ts`
- `server/http/sse.ts`
- `server/http/static.ts`
- `server/http/terminal.ts`
- `server/index.ts`
- `server/messages/codex.test.ts`
- `server/model/model.test.ts`
- `server/model/office.ts`
- `server/model/rooms.ts`
- `server/sources/codex/files.ts`
- `server/sources/codex/rollout.ts`
- `server/sources/codex/source.test.ts`
- `server/sources/codex/source.ts`
- `server/sources/cursor-source.ts`
- `server/sources/desktop-terminal.test.ts`
- `server/sources/desktop-terminal.ts`
- `server/sources/local-desktop.ts`
- `server/sources/source.ts`
- `server/sources/watcher.ts`
- `server/sources/workbuddy-sessions.test.ts`
- `server/sources/workbuddy-sessions.ts`
- `server/spawn/folders.test.ts`
- `server/test/i18n-coverage.test.ts`
- `shared/locales/en.ts`
- `shared/locales/es.ts`
- `shared/locales/fr.ts`
- `shared/locales/pt-BR.ts`
- `shared/types.ts`
- `start-clean.sh`

## Added files (original work in this fork)

- `client/src/ui/leaderboard-model.test.ts`
- `client/src/ui/leaderboard-model.ts`
- `client/src/ui/leaderboard.test.ts`
- `client/src/ui/leaderboard.ts`
- `client/src/ui/usage-credits.test.ts`
- `client/src/ui/usage-meta.test.ts`
- `client/src/ui/usage-meta.ts`
- `docs/upstream/README.en.md`
- `server/sources/claude/files.ts`
- `server/sources/claude/history.test.ts`
- `server/sources/claude/history.ts`
- `server/sources/codex/files.test.ts`
- `server/sources/desktop-sync.test.ts`
- `server/sources/desktop-usage.test.ts`
- `server/sources/desktop-usage.ts`
- `server/sources/token-usage.test.ts`
- `server/sources/token-usage.ts`
- `server/sources/usage-aggregate.test.ts`
- `server/sources/usage-aggregate.ts`
- `server/sources/workbuddy-room-names.test.ts`
- `server/sources/workbuddy-room-names.ts`
- `server/sources/workbuddy/credits-spent.test.ts`
- `server/sources/workbuddy/credits-spent.ts`
- `server/sources/workbuddy/credits.ts`
- `server/sources/workbuddy/credits_probe.py`
- `server/sources/workbuddy/db-watch.test.ts`
- `server/sources/workbuddy/db-watch.ts`
- `server/sources/workbuddy/history.ts`
- `server/sources/workbuddy/live.test.ts`
- `server/sources/workbuddy/live.ts`
- `server/sources/workbuddy/transcript.test.ts`
- `server/sources/workbuddy/transcript.ts`

## Summary of changes

- Unified 30-day session admission, rename/move/delete sync, real-time status and idle timing
  across WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work and DeepSeek.
- Unified token accounting (including cache-read/creation hits), local-day bucketing,
  cwd-based room totals, self/sub-agent split, account usage, and the daily leaderboard.
- Four-locale i18n dictionary completion and coverage tests for en / es / fr / pt-BR.
- Detached background launcher, no-store static headers, and reliability fixes.
- New README.md / README.en.md; upstream long-form locales archived under docs/upstream/.

Internal identifiers (`officecrew` package name, `OFFICECREW_*` env vars, docker service name)
are intentionally preserved for upstream script compatibility; the project brand is Pixel Crew.

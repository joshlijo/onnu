# Handoff: Plan 2 merged, smoke test then Plan 3

27 Nov 2026. Plan 2 (the game server) is merged to `main` at `6689060` (PR #3). The next session runs a local smoke test of the server with Joshua, then brainstorms and writes Plan 3: the Phase 1 web app. This note is its starting point. It replaces `docs/2026-11-27-handoff-plan-2.md` for anything about the current state.

## Read first, in this order

1. `CLAUDE.md` and `AGENTS.md`, then `.claude/rules/quality.md` and `security.md`.
2. `docs/2026-11-27-onnu-design.md`: the spec (D1–D43, amendments A1–A8). This is the binding authority. For Plan 3, read D16–D26, D29, D30, D32, D35, D39 and D41 closely.
3. This note.
4. `docs/2026-11-27-onnu-plan-2-server.md`: only for the shape a plan takes here (Global Constraints, Review Focus, Interfaces per task, one commit per part).

## Where things stand (main at `6689060`)

| Area | State |
|---|---|
| Tooling | pnpm 12.23.0, Node >=24, TypeScript 6.0.3 (exact: typescript-eslint 8.74 needs <6.1.0), ESLint 10, Prettier 3.10, Vitest 5.1.2, wrangler 4.168, @cloudflare/vitest-plugin 1.9.2. `pnpm check` runs the format check, typecheck, lint and tests. CI runs it on every PR |
| Rules engine | `packages/rules`, pure, 435 tests. Since Plan 1 it adds the D40 dead game (`emptyDraws`, `endReason`), D39 `toSpectatorView`, `parseRoomRules`, `parseGameState`, `isRecord`, `hasExactKeys` and `SetupErrorCode`. `@onnu/rules/testing` exports `seededRng` and `stateWith` (test-only) |
| Server | `apps/server`, 96 tests. A Directory DO holds players, SHA-256 of device tokens and the D36 claims. A Room DO handles the lobby, hello, live play, results, rematch and spectators. Routes: `POST /api/players`, `GET /api/me`, `POST /api/rooms`, `GET /api/rooms/<id>/ws`. Nothing is deployed |
| Spike | Removed in Plan 2. Its evidence stays in D21, A4 and A5 |
| Branches | Local only, kept on purpose: `feat/plan-2-server`, `backup/main-before-plan-2-merge` (`e9f6208`) and the older `backup/*` branches. Patch: `~/code/onnu-backups/2026-11-27-plan-2-server.patch`. Don't delete any of them without asking |

## The protocol the web app talks to (D35, D41, A8)

| Step | Detail |
|---|---|
| Identity | `POST /api/players {name, avatar}` returns `{playerId, token}` once. The device keeps the token in `localStorage`. HTTP calls send `Authorization: Bearer <token>`. `GET /api/me` returns `{id, name, avatar}` or 401 `unknown_token` |
| Room | `POST /api/rooms` (bearer) returns `{roomId}`, a 22-character id. The link carries it |
| Socket | `GET /api/rooms/<roomId>/ws`. The first frame must be `{type:"hello", token}`, otherwise the socket closes with 4401. An unknown room closes with 4404 |
| Client frames | `hello`; `move` (a `Move` without `playerId`); `set-rules` (host, lobby); `start` (host, lobby); `rematch` (a seat, after a finish) |
| Server frames | `room` `{hostId, seats, waiting, rules, phase}`, sent on join and on any change. `state` `{seq, event, role: "seat" \| "spectator", view}`. `error` `{code, roomId?}` |
| Error codes | Rule codes (`RuleErrorCode`, `SetupErrorCode`) and server codes: `bad_message`, `not_found`, `unknown_token`, `invalid_name`, `invalid_avatar`, `room_not_found`, `not_seated`, `not_host`, `wrong_phase`, `not_enough_players`, `game_already_open` (with `roomId`), `try_again` (the Directory failed; the socket stays open) |

Facts the web app must handle, all noted in Plan 2's review:
- `seq` rises on every stored change, including `set-rules`, so the first `dealt` state can have `seq > 1`. `room` frames carry no `seq`.
- A repeated `hello` on an open socket re-sends `room` and `state`. That is the cheap way to resync.
- A member joins on their first `hello`. One lobby seat stays free for the host (A8). Anyone who joins after Start waits and gets the spectator view until the next rematch.
- There is no presence, expiry or alarm yet (D12, D13 are Phase 2). An abandoned game keeps its D36 claim, and the `game_already_open` error links back to it.
- The frame types live in `apps/server/src/server-frames.ts`, `client-frames.ts` and `game-event.ts`. They are not exported as a package yet. How the web app shares them is a Plan 3 decision.

## Step 1: local smoke test (with Joshua)

Joshua starts the server himself in a second terminal (it does not finish, so not through `!`): `pnpm --filter @onnu/server dev`. It listens on `localhost:8787` and keeps its local Durable Object data under `apps/server/.wrangler/` (off-limits).

1. Two players: `curl -s -X POST localhost:8787/api/players -H 'content-type: application/json' -d '{"name":"Player A","avatar":"cat"}'`, then again for `Player B`.
2. `curl -s localhost:8787/api/me -H "authorization: Bearer <token A>"` returns Player A.
3. `curl -s -X POST localhost:8787/api/rooms -H "authorization: Bearer <token A>"` returns `{roomId}`.
4. The WebSocket part goes in a throwaway Node script in the session's scratchpad, never in the repo. Node 24 has a global `WebSocket`. The script opens two sockets, sends `hello` on each, has A send `start`, prints the `room` and `state` frames, and plays one move from `playableCardIds`.
5. Report what worked and what did not. Tokens are local test values: they never go in a commit or a doc.

If something fails, use `superpowers:systematic-debugging` and fix it on a branch with a failing test first, before Plan 3.

## Step 2: Plan 3 scope (Joshua, 27 Nov): the Phase 1 web app

This covers what D32 Phase 1 still lacks:
- `apps/web`, React + Vite (D20), served by the same Worker as static assets (D21). Same origin, so no CORS (D43).
- The identity screen (name and avatar, D16, D35), the room link, the lobby (seats, waiting list, host rules, Start), and the live table for 2–6 players.
- Rematch ("Innoru game?", D15), spectators (D39), the playable glow and an auto-sorted hand (D23).
- Final card art (D18, D19, from the mockup artifact named in the spec's Context) and the day and night tables (D22).
- The one Playwright test that plays a full two-player game in two browsers (D30).

Out of scope: personal words, seat titles and the welcome note (D17, D24–D26, Phase 3); PWA, pings and turn-by-turn (D12, D13, D28, Phase 2); QR device linking.

Decisions the brainstorm must settle, each as an MCQ to Joshua, recorded as D44 onwards under amendment A9:
1. How the web app gets the protocol types: export them from `apps/server`, move them into a shared package, or mirror them with a check.
2. The Worker serving static assets: `wrangler.jsonc` `assets`, SPA fallback, and how `/api/*` stays routed to `handleApi`.
3. Client state: the socket lifecycle, reconnect and resync (a repeated `hello`), `seq` handling, and what the UI shows for each error code, including `try_again` and `game_already_open`.
4. Routing and URLs: the room link shape. D35: the token never goes in a URL.
5. Card art: SVG components or image assets drawn from the mockup, with colour never the only cue (D18 doodles).
6. Testing: component tests (and whether to use a DOM test library), plus Playwright for D30. Each new dependency (react, vite, the plugin, playwright and so on) needs Joshua's yes. Re-check versions with `npm view` first.
7. Where `apps/web/src/content/` sits, and making sure no personal words enter Plan 3 (Phase 3 fills it).

Then load `superpowers:writing-plans`, write `docs/<date>-onnu-plan-3-web.md`, and ask Joshua to review it and choose how it is executed. No code before that.

## Working notes from Plan 2

- Durable Object SQLite refuses `PRAGMA user_version` (`SQLITE_AUTH`), so the version lives in `schema_meta` (A7).
- An error thrown inside `blockConcurrencyWhile` resets the whole Durable Object. Catch outside calls inside it (A8).
- `Date.now()` does not move within one request in Workers, so order rows by `rowid`, not time.
- Tests swap a Room's `rng` and `directory` fields through `runInDurableObject`. No frame can change them.
- The test socket helper's `next(type)` returns the oldest queued frame. Use `log.findLast(...)` for the latest one.
- Files written through the shell skip the format hook. Run `pnpm exec prettier --write <dir>` before `pnpm check`.
- zsh expands `*`: quote `'@onnu/rules@workspace:*'`.
- In permission patterns `?` is a literal character. `Bash(git push * :**)` blocks refspec deletes. Remote branch deletes are Joshua's to run; a `gh api` route around the deny rule was refused, correctly.
- A GitHub rebase-merge rewrites commit hashes; the tree stays the same.
- The Bash hook blocks any command whose text names `.env`, `.dev.vars` or `.wrangler/config`. The pre-commit hook needs `git add -A` first.

## Working rules (unchanged)

- A multiple-choice question with one option recommended, for every decision. Joshua asked for this again on 27 Nov.
- A feature branch from `main` (for example `feat/plan-3-web`). Commit, push, `gh`, merges and any new dependency only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines in commits or PRs.
- Joshua runs dev servers, `wrangler login`, deploys and deletes.
- It is a surprise: never suggest contacting her; no personal words outside `apps/web/src/content/`; never read `~/Downloads`.

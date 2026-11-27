# Handoff: Plan 2 built, Plan 3 next

27 Nov 2026. Plan 1 (Phase 0 guardrails + the rules engine) is merged. The next session brainstorms and writes Plan 2: the game server. This note is its starting point; it replaces `docs/2026-11-27-handoff.md` for anything about current state.

## State at the end of Plan 2 (27 Nov 2026, branch `feat/plan-2-server`)

Plan 2 is built on the branch, not merged or pushed. Nothing is deployed.

| Area | State |
|---|---|
| Rules engine | 435 tests. New: D40 dead game (`emptyDraws`, `endReason`), D39 `toSpectatorView`, `parseRoomRules`, `parseGameState` (every stored row is parsed, never cast), `isRecord`/`hasExactKeys`, `SetupErrorCode`, and `@onnu/rules/testing` (`seededRng`) |
| Server | `apps/server`, 96 tests. Directory DO (players, SHA-256 of tokens, D36 claims), Room DO (lobby, hello, live play, results, rematch, spectators), HTTP `POST /api/players`, `GET /api/me`, `POST /api/rooms`, `GET /api/rooms/<id>/ws` |
| Spike | Removed; `apps/server` replaces it. Its evidence stays in D21, A4 and A5 |
| Spec | A7: the schema version lives in a `schema_meta` row, because Durable Object SQLite refuses `PRAGMA user_version` |
| Spec | A8: `try_again` when the Directory fails mid-hello or mid-deal (no Room reset); the host's lobby seat is kept free until they join |
| Review minors | All four fixed on the PR: a deal claims the set last; a guessed room id stores nothing; HTTP bodies are read with a 1 KB cap; `stateWith` is exported as `@onnu/rules/testing`. The claim reorder and the body cap have no failing-first test (the path is unreachable today, and the test runtime buffers bodies); the guessed-id fix failed first |

Calls Joshua made during execution: refspec-delete deny pattern is `Bash(git push * :**)` (the plan's `:?*` did not bite); `Room.create(roomId, hostId)` carries its own id; a repeated `hello` on a live socket re-syncs it.

Not done in Plan 2, by design: alarms, expiry, pings and presence (Phase 2); QR device linking; the web app (Plan 3); a deploy.

The rest of this note is the record from before Plan 2.

## Read first, in this order

1. `CLAUDE.md` and `AGENTS.md`, then `.claude/rules/quality.md` and `security.md`.
2. `docs/2026-11-27-onnu-design.md`: the spec (D1–D33, amendments A1–A5). The binding authority.
3. This note.
4. `docs/2026-11-27-onnu-plan-1-foundations.md`: only for the shape a plan takes here (Global Constraints, Review Focus, Interfaces per task, three to five commits).

## Where things stand (main at `54211c0`)

| Area | State |
|---|---|
| Tooling | pnpm 12.23.0, Node >=24, TypeScript 6.0.3 (exact: typescript-eslint 8.74 peers on <6.1.0), ESLint 10 + jiti, Prettier 3.10, Vitest 5.1, wrangler 4.168, @cloudflare/vitest-plugin 1.9. `pnpm check` = format check, typecheck, lint, tests; CI runs it on Node 24 with SHA-pinned actions |
| Rules engine | `packages/rules`, pure, 397 tests including a 300-game simulation. Public API: `createGame`, `applyMove`, `parseMove`, `toPlayerView`, `playableCardIds`, `buildDeck`, `shuffle`, the constants, `DEFAULT_ROOM_RULES`, `isWild`, `isColour`, and the types (`Card`, `Colour`, `CardId`, `RoomRules`, `GameState`, `PlayerId`, `Move`, `MoveResult`, `RuleErrorCode`, `CreateGameInput`, `CreateGameResult`, `PlayerView`, `Rng`) |
| Cloudflare | Spike in `spikes/do-websocket-alarm` proved on the free plan: WebSocket echo, alarms while connected and while nobody is connected, a 5-minute alarm after 330 s idle (A4, A5). The Worker is deleted. Plan 2 removes the folder when `apps/server` replaces it |
| Account | Joshua's workers.dev subdomain exists. He runs `wrangler login`, deploy and delete himself |

## Plan 2 scope (Joshua, 27 Nov): server only

`apps/server`: the Worker and one Durable Object per game, for the server side of Phase 1 (D32): 2–6 players live, room link, identity (D16), rematch (D15). The web app is Plan 3. Turn-by-turn, expiry and pings (D12, D13, D28) are Phase 2 unless the brainstorm finds the server shape needs them now.

Decisions the brainstorm must settle (numbered in the spec or as amendments, never silently):

1. Message formats, client to server and server to client. Every client message goes through `parseMove` (moves) or an equivalent validator (everything else).
2. The Durable Object's SQLite schema: game state, seats, tokens, scoreboard.
3. Identity (D16): how the device token is issued, stored (hashed?) and checked; QR linking may be a later plan.
4. Open questions Q4 (scoreboard per set of players) and Q5 (game key from sorted player ids, hashed).
5. Who goes first: random at the first game, the loser at a rematch (D15). The server owns the crypto `rng` (D29).
6. D14 (join mid-game as a spectator): in Plan 2 or later? `toPlayerView` returns `null` for non-seated players today.

## Carried over from Plan 1's review

| Item | What Plan 2 must do |
|---|---|
| Both piles empty and nobody can play | The engine stays legal and loses no card, but the game cannot end. Decide: a rule (end the game, reshuffle something) or D13 expiry |
| `createGame` input | Not validated by the engine (`catchPenalty: 0`, non-string ids). Validate on the server |
| Spike `alarm()` | Not idempotent. The real alarm handler must be (`.claude/rules/server.md`) |
| Force-push deny rules | `git push * --force*`, `git push * -f*` and `git push *+*` were added to `.claude/settings.json` but did not block a `--dry-run` in the session that added them. **Check first:** run `git push --dry-run origin main --force` and say whether it was refused. If not, rewrite the patterns |

## Working notes from Plan 1

- The Bash hook blocks any command whose text names `.env`, `.dev.vars` or `.wrangler/config`, even inside a heredoc or a commit message. Write such text with the Write or Edit tool.
- The pre-commit hook refuses when there are unstaged or untracked changes. Stage everything with `git add -A` before committing.
- The shell is zsh: use `$pipestatus`, not `$PIPESTATUS`.
- TDD caught three wrong tests in Plan 1. When a new test fails, check the test before the code, and say why before changing it.
- Local backup branches `backup/main-before-plan-1-merge` and `backup/feat-plan-1-foundations` are kept on purpose. Don't delete them without asking.

## Working rules (unchanged)

- Multiple-choice questions with one option recommended, for every decision.
- Branch `feat/plan-2-server`. Commit, push, `gh` and any new dependency only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Re-check versions with `npm view` before installing.
- Joshua runs dev servers, `wrangler login`, deploys and deletes. Give him the exact `!` commands.
- It is a surprise: never suggest contacting her; no personal words outside `apps/web/src/content/`; never read `~/Downloads`.

## Next step

Load `superpowers:brainstorming`, settle the six decisions above with Joshua, record them in the spec, then load `superpowers:writing-plans` and write `docs/<date>-onnu-plan-2-server.md`. Ask Joshua to review it and choose how it is executed. No code before that.

# Onnu Plan 2: Game Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `apps/server`, a Cloudflare Worker with a Directory Durable Object and one Room Durable Object per room link, that runs Phase 1 live games for 2–6 players: device identity, a room link, the lobby, every move checked by `@onnu/rules`, spectators, and rematch. It also adds two rules to the engine (the dead game and the spectator view), and it replaces the spike.

**Architecture:** The Worker only routes. `POST /api/players` and `GET /api/me` go to the **Directory** (one instance, SQLite: players, hashed tokens, D12 claims). `POST /api/rooms` creates a **Room**. `GET /api/rooms/<id>/ws` upgrades to a WebSocket on that Room, using the Hibernation API. A socket proves its token in its first frame. After that, every client frame is validated, moves go through `parseMove` and `applyMove`, and each socket gets its own `toPlayerView` or `toSpectatorView` with a `seq` and a safe `event`. The game state is one JSON row, written in the same transaction as `seq`.

**Tech Stack:** Node >=24, pnpm 12.23.0, TypeScript 6.0.3 (exact), wrangler 4.168, @cloudflare/vitest-plugin 1.9.2, Vitest 5.1.2. No new runtime dependency: Web Crypto, `cloudflare:workers` and `@onnu/rules` (`workspace:*`) cover everything.

**Spec:** `docs/2026-11-27-onnu-design.md`, especially D34–D43 and amendment A6 (27 Nov 2026), plus D10–D16, D21 and D29. Read `docs/2026-11-27-handoff-plan-2.md` too.

## Global Constraints

- **Branch and commits.** All work is on `feat/plan-2-server` (already created) as four commits: C1 docs and deny rules (end of Task 1); C2 rules engine additions (end of Task 3); C3 server, Directory and HTTP identity (end of Task 5); C4 Room, the spike's removal and docs (end of Task 9). Commit, push, `gh` and new dependencies need Joshua's yes first. Never add `Co-Authored-By` or "Generated with" lines. The pre-commit hook refuses unstaged or untracked changes, so run `git add -A` first.
- **Versions (checked with `npm view` on 27 Nov 2026):** wrangler 4.168.0, @cloudflare/vitest-plugin 1.9.2 (peers `vitest ^4.1.0 || ^5.0.0`), vitest 5.1.2, typescript-eslint 8.74.0 (peers `typescript <6.1.0`). TypeScript 7.0.2 is out, but it stays at **6.0.3** because of that peer range. In `apps/server`, install with `pnpm add -D wrangler@^4.168.0 @cloudflare/vitest-plugin@^1.9.2 vitest@^5.1.2` and `pnpm add @onnu/rules@workspace:*`. Re-run `npm view` when installing. If a version moved, say so before using it.
- **Code style:** Prettier with no semicolons, double quotes, 2-space indent, trailing commas (es5), 100 columns. Kebab-case files, PascalCase types, camelCase functions. No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`. No default exports except the Worker entry and tool configs. Files stay under ~200 lines. No magic numbers: name every limit (`MAX_FRAME_BYTES = 4096`, `MAX_BODY_BYTES = 1024`, `NAME_MAX = 20`, `ID_BYTES = 16`, `TOKEN_BYTES = 32`).
- **Purity (D29):** `packages/rules/src` stays pure. The new rules (Tasks 2–3) follow `.claude/rules/rules-engine.md`, and every new rule starts with a failing test whose `describe` names its D-number.
- **Randomness (D29, Joshua 27 Nov):** the server uses only `cryptoRng` (from `crypto.getRandomValues`). ESLint bans `Math.random` in `apps/server/src` (Task 4). `Room` keeps `rng: Rng = cryptoRng` as a public field. Tests swap in `seededRng(n)` through `runInDurableObject`, and no message or binding can change it. `seededRng` is exported for tests as `@onnu/rules/testing`.
- **Secrecy (D29, `security.md`):** a client only ever gets `toPlayerView(state, itsOwnId)`, `toSpectatorView(state)`, the `room` frame and an `event`. Never `GameState`, never a card id the receiver may not see. The token is never logged or put in a URL, and only `SHA-256(token)` is stored.
- **Validation:** every client frame and HTTP body is checked by a strict validator (unknown fields and wrong types rejected) before anything else. Moves then go through `parseMove`. The server checks `createGame` input itself (D43).
- **Test conventions (`tests.md`):** test first; a `describe` names the D-number; test names read as rules; ids in tests are `"a"`, `"b"`, `"c"`; names in tests are `"Player A"` and so on. No personal words anywhere in this plan's code, tests or commits.
- **Commands:** Claude runs only commands that finish: `pnpm check`, `vitest run`, `wrangler types`. Joshua runs `wrangler login`, `wrangler dev`, deploys and deletes. Plan 2 deploys nothing: there is no web app yet, and a public unauthenticated server would serve nobody.
- **Done for each task:** the task's tests pass and `pnpm check` exits 0. Paste the output.

## Review Focus

1. **Two "Innoru game?" taps at once, or a double-tapped Start.** The Room awaits a Directory call during a deal, and that lets other frames interleave. Expected: exactly one new game, and the second frame gets `wrong_phase`. Deals run inside `ctx.blockConcurrencyWhile`. Pinned by Task 9 "deals one game when two players tap rematch at once" and Task 7 "a second start gets wrong_phase".
2. **A client tries to act for someone else** by putting `playerId` in its move, or by sending a move before `hello`. Expected: `bad_message` for the extra field and the socket stays open; a frame before `hello` closes with 4401. Pinned by Task 6 "rejects a move that names a playerId" and Task 7 "closes a socket whose first frame is not hello".
3. **Card ids leaking through events or the spectator view** (`drew`, `took-stack`, `caught`, a waiting member). Expected: no frame to a socket holds an id outside that receiver's hand and the top card. Pinned by Task 8 "no frame leaks a card id the receiver may not see", which scans every frame from a scripted game.
4. **The same player on two tabs, or reconnecting while the old socket is still open.** Expected: both sockets get every update; a fresh `hello` gets the current `room` and `state` frames with the current `seq`; the member is not added twice. Pinned by Task 7 "a second hello from the same player joins once and gets the current state".
5. **A forgotten game holding the D12 claim.** Expected: Start in a new room with the same seats gets `game_already_open` and the old `roomId`; a retried claim from the room that holds it succeeds; releasing a claim that is gone does nothing. Pinned by Task 5's claim tests and Task 7 "start reports the room already open for these seats".

---

### Task 1: Close the push deny gaps, commit the docs (C1)

**Files:**
- Modify: `.claude/settings.json` (`permissions.deny`)
- Commit: `docs/2026-11-27-onnu-design.md` (A6, already edited), this plan

- [ ] **Step 1: Add deny patterns** for `git push *--delete*`, `git push * -d *`, `git push *--mirror*` and `git -C * push*`. A branch delete by refspec (`git push origin :main`) needs a pattern containing `:`. Any pattern ending in `:*` is read as the legacy prefix form and would block every push. Try `Bash(git push * :?*)` or a similar form. If no form matches only the refspec delete, leave it out and note the gap in the handoff. GitHub branch protection on `main` covers it.
- [ ] **Step 2: Prove each pattern bites.** Run each as a dry-run: `git push --dry-run origin --delete x`, `git push --dry-run origin -d x`, `git push --dry-run --mirror origin`, `git -C . push --dry-run --force origin main`, and `git push --dry-run origin :x` if it was added. Expected: the harness refuses each one. Then ask Joshua before one positive control, `git push --dry-run origin feat/plan-2-server`, which should be allowed (a dry-run sends nothing, but it does contact GitHub).
- [ ] **Step 3: Commit C1.** Show `git status`. On Joshua's yes: `git add -A && git commit -m "docs: spec amendment A6 and Plan 2; close push deny gaps"`.

### Task 2: Dead game (D40)

**Files:**
- Modify: `packages/rules/src/state.ts`, `setup.ts`, `apply-move.ts`, `card-effects.ts` (`finishGame` sets `endReason: "won"`), `player-view.ts`
- Create: `packages/rules/src/dead-game.ts`
- Modify: `packages/rules/test/state-with.ts` (optional `emptyDraws`)
- Test: `packages/rules/test/dead-game.test.ts`

**Interfaces:**
- Produces, in `GameState`: `emptyDraws: number` (0 at setup) and `endReason: "won" | "dead" | null` (null while playing). Both are primitives, so `cloneState`'s spread copies them. `PlayerView` gains `endReason`.
- Produces: `export type EndReason = "won" | "dead"` from `state.ts`, re-exported from `index.ts`.
- Produces: `countEmptyDraws(before: GameState, draft: GameState, move: TurnMove): void` in `dead-game.ts`, called by `runMove` after a turn move succeeds. A `draw` or `take-stack` that leaves the mover's hand the same size adds 1. Any other successful turn move, or a draw that gained a card, resets the count to 0. When the count reaches `players.length`, the game finishes: `status "finished"`, `endReason "dead"`, the winner is the unique smallest hand, or `null` on a tie, and `onnu`, `drawnCardId` and `silenced` are cleared.

- [ ] **Step 1: Write the failing tests**, `describe("D40 dead game")`. Use `stateWith` with `drawPile: []` and hands holding no playable card for the top card:
  - `it("ends the game when every seated player in a row draws nothing")`: 3 players draw in turn. After the third draw: `status "finished"`, `endReason "dead"`.
  - `it("the player with the fewest cards wins a dead game")`
  - `it("a tie for the fewest cards means no winner")`: `winner === null`
  - `it("a played card resets the count")` and `it("a drawn card resets the count")`
  - `it("a take-stack that draws nothing counts as an empty draw")`
  - `it("a normal win has endReason won")` and, in `setup.test.ts`, `it("starts with no empty draws and no end reason")`
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules exec vitest run test/dead-game.test.ts`. Expected: FAIL (the fields do not exist).
- [ ] **Step 3: Implement** to the interfaces. Keep `apply-move.ts` under 60 lines.
- [ ] **Step 4: Run** `pnpm --filter @onnu/rules test`. Expected: all pass, including the 300-game simulation. If a simulation seed now finishes through D40, that is correct behaviour: check the test before the code (handoff note).

### Task 3: Spectator view, stored-state and rules parsers (C2)

**Files:**
- Create: `packages/rules/src/spectator-view.ts`, `parse-state.ts`, `parse-rules.ts`
- Modify: `packages/rules/src/index.ts`, `packages/rules/package.json` (`exports["./testing"] = "./test/seeded-rng.ts"`)
- Test: `packages/rules/test/spectator-view.test.ts`, `parse-state.test.ts`, `parse-rules.test.ts`

**Interfaces:**
- Produces: `type SpectatorView = Omit<PlayerView, "me" | "hand" | "playableCardIds" | "drawnCardId">` and `toSpectatorView(state: GameState): SpectatorView | null` (null only when the discard pile is empty), in `spectator-view.ts`.
- Produces: `parseRoomRules(input: unknown): RoomRules | null` in `parse-rules.ts`: exactly the keys `stacking` (boolean), `catchPenalty` (2 or 4) and `signatureCards` (boolean).
- Produces: `parseGameState(input: unknown): GameState | null` in `parse-state.ts`: a structural check of every `GameState` field. Each card must match a card in `buildDeck(rules)` by id and face, with no card twice. `turn`, `stack.from`, `silenced`, `onnu.playerId` and `winner` must be seated ids. It is used on every read from storage, so a bad row is refused, never cast.
- Exported from `index.ts`: `toSpectatorView`, `SpectatorView`, `parseRoomRules`, `parseGameState`, `EndReason`.

- [ ] **Step 1: Write the failing tests.**
  - `describe("D39 spectator view")`: `it("shows card counts, the top card and the turn")`; `it("holds no card id except the top card")`, which collects every string in `JSON.stringify(view)` that matches a deck id and expects only `topCard.id`, for a state with an open stack, a drawn card and an Onnu window.
  - `describe("D11 room rules from untrusted JSON")`: accepts `DEFAULT_ROOM_RULES`; rejects `catchPenalty: 0`, `catchPenalty: "4"`, a missing key, an extra key, `null` and an array.
  - `describe("D42 stored game state")`: `it("accepts every state the engine produces")` (a `createGame` state, and states after 50 seeded moves from `test/legal-moves.ts`, each through `JSON.parse(JSON.stringify(state))`); `it("rejects a card that is not in the deck")`; `it("rejects a card held twice")`; `it("rejects a turn for an unseated player")`; `it("rejects an extra field")`.
- [ ] **Step 2: Run** the three files. Expected: FAIL (modules not found).
- [ ] **Step 3: Implement** to the interfaces. `parse-state.ts` may split card checks into `parse-card.ts` to stay under 200 lines.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.
- [ ] **Step 5: Commit C2.** On Joshua's yes: `feat(rules): dead game, spectator view and state parsers`, with a body naming D39, D40 and D42.

### Task 4: Server workspace and crypto helpers

**Files:**
- Modify: `pnpm-workspace.yaml` (add `"apps/*"`), `eslint.config.ts` (for `apps/server/src/**`: `no-restricted-properties` on `Math.random`, with a message naming D29)
- Create: `apps/server/package.json` (`"name": "@onnu/server"`, private, `type: module`; scripts `types`, `typecheck`, `test` as in the spike, plus `dev` = `wrangler dev`)
- Create: `apps/server/wrangler.jsonc`, `tsconfig.json`, `vitest.config.ts`, `src/index.ts`, `src/crypto.ts`, `src/constants.ts`
- Generated: `apps/server/worker-configuration.d.ts` (`pnpm types`, committed)
- Test: `apps/server/test/crypto.test.ts`

**Interfaces:**
- `wrangler.jsonc`: `name: "onnu"`, `main: "src/index.ts"`, `compatibility_date: "2026-11-20"` (the date the spike proved), bindings `DIRECTORY` → `Directory` and `ROOM` → `Room`, `migrations: [{ tag: "v1", new_sqlite_classes: ["Directory", "Room"] }]`. Task 4 exports empty `Directory` and `Room` classes so the types generate. Tasks 5 and 7 fill them.
- `tsconfig.json` and `vitest.config.ts`: as in the spike (`types: ["./worker-configuration.d.ts", "@cloudflare/vitest-plugin/types"]`, `cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })`).
- `crypto.ts`: `cryptoRng: Rng` (a `Uint32Array(1)` from `crypto.getRandomValues`, divided by 2^32); `randomId(bytes: number): string` (base64url, no padding); `sha256Hex(text: string): Promise<string>`.
- `constants.ts`: `ID_BYTES = 16`, `TOKEN_BYTES = 32`, `ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/`, `NAME_MAX = 20`, `AVATAR_PATTERN = /^[a-z0-9-]{1,32}$/`, `MAX_BODY_BYTES = 1024`, `MAX_FRAME_BYTES = 4096`, `DIRECTORY_NAME = "directory"`, close codes `CLOSE_UNAUTHENTICATED = 4401` and `CLOSE_ROOM_NOT_FOUND = 4404`.

- [ ] **Step 1: Install and generate types** (see the version line in Global Constraints), then `pnpm --filter @onnu/server types`. Expected: `Env` declares `DIRECTORY` and `ROOM`.
- [ ] **Step 2: Write the failing tests**, `describe("D29 server randomness")`: `cryptoRng` gives 1,000 values in `[0, 1)`; `randomId(16)` is 22 characters and matches `ROOM_ID_PATTERN`; two calls differ; `sha256Hex("abc")` equals `"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"`.
- [ ] **Step 3: Run, see FAIL, implement, run, see PASS.** Then prove the ESLint ban by writing a `src/probe.ts` with `Math.random()`, expecting the D29 message, and deleting it. Then run `pnpm check`. Expected: exit 0.

### Task 5: Directory and HTTP identity (C3)

**Files:**
- Create: `apps/server/src/directory.ts`, `src/directory-schema.ts`, `src/http.ts`, `src/http-bodies.ts`, `src/errors.ts`
- Modify: `apps/server/src/index.ts`
- Test: `apps/server/test/directory.test.ts`, `test/http.test.ts`

**Interfaces:**
- `errors.ts`: `type ServerErrorCode = "bad_message" | "not_found" | "unknown_token" | "invalid_name" | "invalid_avatar" | "room_not_found" | "not_seated" | "not_host" | "wrong_phase" | "not_enough_players" | "game_already_open"`.
- `directory-schema.ts`: `migrateDirectory(sql: SqlStorage): void`, which creates `players` and `open_games` exactly as in D42 and records schema version 1 in `schema_meta` (A7: Durable Object SQLite refuses `PRAGMA user_version`).
- `Directory extends DurableObject<Env>`, with RPC methods returning plain objects:
  - `createPlayer(name: string, avatar: string): Promise<{ playerId: string; token: string }>`. Callers have already validated the input.
  - `findPlayer(tokenHash: string): Promise<Player | null>`, where `type Player = { id: string; name: string; avatar: string }` (exported from `directory.ts`).
  - `claimSet(setKey: string, roomId: string): Promise<{ ok: true } | { ok: false; roomId: string }>`. It succeeds when the key is free or already held by `roomId`.
  - `releaseSet(setKey: string, roomId: string): Promise<void>`. It deletes only a row held by `roomId`, so a missing row is a no-op.
- `http-bodies.ts`: `parsePlayerBody(input: unknown): { name: string; avatar: string } | ServerErrorCode` (exact keys; the name is trimmed to 1–`NAME_MAX` characters; the avatar matches `AVATAR_PATTERN`) and `bearerToken(request: Request): string | null`.
- `http.ts`: `handleApi(request: Request, env: Env): Promise<Response>`. JSON in and out. A body over `MAX_BODY_BYTES` or not JSON gives 400 `bad_message`.
  - `POST /api/players` → 201 `{ playerId, token }`
  - `GET /api/me` → 200 `Player`, or 401 `unknown_token`
  - `POST /api/rooms` (bearer) → 201 `{ roomId }`. It creates `randomId(ID_BYTES)` and calls `Room.create(hostId)` (Task 7; until then, a stub `create` that only stores the host).
  - `GET /api/rooms/<roomId>/ws` with `Upgrade: websocket` → forwarded to that Room's `fetch`. A `roomId` that fails `ROOM_ID_PATTERN` gives 404.
  - Anything else → 404 `not_found`.
- `index.ts`: `export default { fetch: (request, env) => handleApi(request, env) } satisfies ExportedHandler<Env>`, and `export { Directory } from "./directory"`, `export { Room } from "./room"`.

- [ ] **Step 1: Write the failing tests.**
  - `describe("D35 device token")` (Directory through `env.DIRECTORY`): `it("stores only the token's hash")`, where `runInDurableObject` reads `players` and finds no column equal to the token; `it("finds a player by the hash of their token")`; `it("finds nobody for an unknown hash")`.
  - `describe("D36 one open game per set")`: `it("claims a free set")`; `it("refuses a set held by another room and names it")`; `it("lets the holding room claim again")`; `it("releasing a claim that is gone does nothing")`; `it("does not release another room's claim")`.
  - `describe("D35 HTTP identity")` (through `exports.default.fetch`): create, then `GET /api/me` with the token → 200 with name and avatar; a wrong token → 401; names `""`, `"   "` and 21 characters → 400 `invalid_name`; avatar `"Cat!"` → 400 `invalid_avatar`; an extra body key → 400 `bad_message`; a 2 KB body → 400; `POST /api/rooms` without a token → 401; `GET /nope` → 404.
- [ ] **Step 2: Run, see FAIL, implement, run, see PASS.** Then run `pnpm check`. Expected: exit 0.
- [ ] **Step 3: Commit C3.** On Joshua's yes: `feat(server): Directory, device tokens and HTTP routes`, with a body naming D34–D36.

### Task 6: Client frames, server frames and events

**Files:**
- Create: `apps/server/src/client-frames.ts`, `src/server-frames.ts`, `src/game-event.ts`
- Test: `apps/server/test/client-frames.test.ts`, `test/game-event.test.ts`

**Interfaces:**
- `client-frames.ts`: `type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never` (plain `Omit` would merge the union), `type MoveIntent = DistributiveOmit<Move, "playerId">`, then `type ClientFrame = { type: "hello"; token: string } | { type: "move"; move: MoveIntent } | { type: "set-rules"; rules: RoomRules } | { type: "start" } | { type: "rematch" }`, and `parseClientFrame(raw: string | ArrayBuffer): ClientFrame | null`. Binary, more than `MAX_FRAME_BYTES`, bad JSON, unknown or extra keys, or a `move` holding `playerId` → `null`. `toMove(intent: MoveIntent, playerId: PlayerId): Move | null` puts the id in, then runs `parseMove`.
- `game-event.ts`: `type GameEvent = { kind: "dealt"; firstPlayerId: PlayerId } | { kind: "played"; by: PlayerId; card: Card; colour: Colour | null } | { kind: "drew"; by: PlayerId; count: number } | { kind: "passed"; by: PlayerId } | { kind: "took-stack"; by: PlayerId; count: number } | { kind: "called-onnu"; by: PlayerId } | { kind: "caught"; by: PlayerId; target: PlayerId; count: number }`, and `eventFor(before: GameState, after: GameState, move: Move): GameEvent`. Counts come from the hand size before and after. `played.card` is the card now on top of the pile.
- `server-frames.ts`: `type RoomFrame = { type: "room"; hostId; seats: MemberSummary[]; waiting: MemberSummary[]; rules: RoomRules; phase: "lobby" | "playing" | "finished" }`, with `MemberSummary = { id: PlayerId; name: string; avatar: string }`; `type StateFrame = { type: "state"; seq: number; event: GameEvent | null } & ({ role: "seat"; view: PlayerView } | { role: "spectator"; view: SpectatorView })`; `type ErrorFrame = { type: "error"; code: RuleErrorCode | ServerErrorCode | SetupErrorCode; roomId?: string }`. `SetupErrorCode` becomes a public export of `@onnu/rules` (a one-line change to `index.ts`).

- [ ] **Step 1: Write the failing tests.**
  - `describe("D41 client frames")`: accepts each of the five frames; `it("rejects a move that names a playerId")`; rejects binary, 5 KB, `"{"`, `{type:"start", x:1}`, `{type:"hello"}` without a token, and `{type:"move", move:{type:"fly"}}`; `toMove` gives `parseMove`'s result with the socket's id.
  - `describe("D41 events")`: one case per kind, built with `stateWith` from `packages/rules/test` through a relative import (test-only); `it("a drew event carries a count and no card")`, which checks that the JSON has no deck id.
- [ ] **Step 2: Run, see FAIL, implement, run, see PASS.** Then run `pnpm check`. Expected: exit 0.

### Task 7: Room lobby: create, hello, seats, rules, start

**Files:**
- Create: `apps/server/src/room.ts` (the DO class: `create`, `fetch`, `webSocketMessage`, `webSocketClose`, `rng`), `src/room-schema.ts`, `src/room-store.ts`, `src/room-lobby.ts`, `src/room-send.ts`, `src/first-player.ts`, `src/set-key.ts`
- Test: `apps/server/test/socket.ts` (helper), `test/first-player.test.ts`, `test/room-lobby.test.ts`

**Interfaces:**
- `room-schema.ts`: `migrateRoom(sql: SqlStorage): void`, exactly the D42 Room tables, schema version 1 in `schema_meta` (A7).
- `room-store.ts`: `RoomStore`, constructed with `ctx.storage`: `readRoom(): RoomRow | null`, `members(): MemberRow[]`, `addMember(player: Player, role: "seat" | "waiting"): void`, `readGame(): GameState | null` (through `parseGameState`), and `commit(change: { game?: GameState; phase?: Phase; rules?: RoomRules; result?: ResultRow; promote?: PlayerId[] }): number`. `commit` runs in `transactionSync`, adds 1 to `seq` and returns the new value.
- `set-key.ts`: `setKeyFor(playerIds: PlayerId[]): Promise<string>`, which is `sha256Hex` of the sorted ids joined by `","`.
- `first-player.ts`: `firstPlayerFor(seatIds: PlayerId[], lastResult: { cardsLeft: Record<PlayerId, number> } | null, rng: Rng): PlayerId`. With no last result, or nobody from it still seated, it picks a random seat. Otherwise it picks the most cards among the seats that played, with ties broken by `rng` (D38).
- `Room.create(hostId: PlayerId): Promise<{ ok: boolean }>` (RPC, called by `POST /api/rooms`). It refuses a second call. It writes the `room` row: phase `lobby`, `DEFAULT_ROOM_RULES`, `seq 0`, `game_number 0`.
- Socket flow: `fetch` accepts with `ctx.acceptWebSocket`, with no attachment yet. The first frame must be `hello`. Otherwise, or for an unknown token, it sends an `error` frame and closes with `CLOSE_UNAUTHENTICATED`. A room with no `room` row gets `CLOSE_ROOM_NOT_FOUND`. On a good hello, it stores `{ playerId }` with `serializeAttachment` and adds the member if new (a seat in the lobby while there are fewer than `MAX_PLAYERS` seats, otherwise waiting). It then sends `room` to every socket, and `state` to this socket if a game exists.
- `room-lobby.ts`: `setRules` (host, lobby, `parseRoomRules`), and `start` (host, lobby, at least `MIN_PLAYERS` seats). Inside `ctx.blockConcurrencyWhile`: re-check the phase, `claimSet`, `createGame({ playerIds, firstPlayerId: firstPlayerFor(..., null, this.rng), rules }, this.rng)`, then `commit({ game, phase: "playing" })`, then send `state` with `event: dealt` to each socket.
- `room-send.ts`: `sendRoom(ctx, store)` and `sendState(ctx, store, seq, event)`. Each open socket gets `toPlayerView(state, its id)` when it is a seat, otherwise `toSpectatorView(state)`.
- `test/socket.ts`: `createPlayer(name)`, `createRoom(token)`, `openSocket(roomId)` → `{ send(frame), next(type), closed }`, `seedRoom(roomId, seed)` (sets `room.rng = seededRng(seed)` through `runInDurableObject`).

- [ ] **Step 1: Write the failing tests** for `first-player.ts`, `describe("D38 who goes first")`: the first game is random by seed; the most cards goes first; a tie is broken by the seed among the tied only; a leaver from the last game is ignored.
- [ ] **Step 2: Write the failing tests** in `room-lobby.test.ts`:
  - `describe("D35 hello")`: `it("closes a socket whose first frame is not hello")` (code 4401); `it("closes a socket with an unknown token")`; `it("refuses a room that was never created")` (4404); `it("a second hello from the same player joins once and gets the current state")`.
  - `describe("D43 lobby")`: seats in join order; a seventh joiner waits; `it("only the host changes the rules")` (`not_host`); `it("rejects rules after the start")` (`wrong_phase`); `it("rejects invalid rules")` (`bad_message`); `it("start needs two seats")` (`not_enough_players`).
  - `describe("D36 start")`: with a seed, both seats get a `seat` view with 7 cards and the `dealt` event; `it("a second start gets wrong_phase")`; `it("start reports the room already open for these seats")` (two rooms with the same two players; the second gets `game_already_open` with the first `roomId`).
- [ ] **Step 3: Run, see FAIL, implement, run, see PASS.** Then run `pnpm check`. Expected: exit 0.

### Task 8: Room play: moves, events, finish and results

**Files:**
- Create: `apps/server/src/room-game.ts`
- Modify: `apps/server/src/room.ts` (route `move` frames)
- Test: `apps/server/test/room-play.test.ts`

**Interfaces:**
- `handleMove(frame, playerId)`: the room must be `playing` (else `wrong_phase`) and the player seated (else `not_seated`). Then `toMove`, then `applyMove(state, move, this.rng)`. On `{ ok: false }`, only the sender gets an `error` frame, and nothing is stored. On success, `commit({ game })`, then `sendState` with `eventFor(...)` to everyone. When the new state is `finished`: commit `phase: "finished"` and a `results` row (D37: `game_number`, set key, seat ids, winner, cards left per seat, `endReason`, `Date.now()`) in the same commit, then `releaseSet`.

- [ ] **Step 1: Write the failing tests**, with `seedRoom`, two or three seats and one spectator:
  - `describe("D29 moves on the server")`: a play from `playableCardIds` reaches everyone with `seq + 1` and a `played` event; `it("an illegal move goes only to the sender as an error")` and `seq` is unchanged; `it("a spectator cannot move")` (`not_seated`); `it("a move before the start gets wrong_phase")`.
  - `it("no frame leaks a card id the receiver may not see")`: play 40 moves with a seed, picking each move from the current player's view. For every frame each socket received, every deck id in its JSON is in that receiver's hand or is the top card at that moment.
  - `describe("D37 results")`: script a game to a finish with `seedRoom` and a two-player state. Nobody should play 100 moves by hand, so seed the stored state through `runInDurableObject` and `store.commit({ game: stateWith(...) })`. Expected: phase `finished`, one `results` row with the winner and cards left, and the claim is released (`claimSet` from another room now succeeds).
- [ ] **Step 2: Run, see FAIL, implement, run, see PASS.** Then run `pnpm check`. Expected: exit 0.

### Task 9: Rematch and spectators dealt in, remove the spike (C4)

**Files:**
- Modify: `apps/server/src/room-lobby.ts` (add `rematch`), `src/room.ts`
- Delete: `spikes/do-websocket-alarm/` (the whole folder); `pnpm-workspace.yaml` (drop `"spikes/*"`); `.claude/rules/server.md` (drop the `spikes/**` path)
- Modify: `AGENTS.md` (layout: `apps/server` is real, spikes gone; commands: `pnpm --filter @onnu/server test`; where to look: `apps/server/src`), `docs/2026-11-27-handoff-plan-2.md` (state at the end of Plan 2)
- Test: `apps/server/test/room-rematch.test.ts`

**Interfaces:**
- `rematch(playerId)`: seated and phase `finished`, else `not_seated` or `wrong_phase`. Inside `blockConcurrencyWhile`: re-check the phase. Seats keep their order, and waiting members are appended in join order while there are fewer than `MAX_PLAYERS` seats (`promote`). Then `claimSet` for the new seats, `firstPlayerFor(seats, lastResult, this.rng)`, `createGame`, and `commit({ game, phase: "playing", promote })`. Send `room`, then `state` with `dealt`.

- [ ] **Step 1: Write the failing tests**, `describe("D15 rematch")`:
  - `it("the player with the most cards goes first")`
  - `it("deals one game when two players tap rematch at once")`: two sockets send `rematch` back to back. Expected: one `dealt`, one `wrong_phase`, and `game_number` rises by 1.
  - `describe("D39 spectators")`: a waiting member gets a `spectator` view during play and a `seat` view after the rematch; with 6 seats, a waiting member stays waiting.
- [ ] **Step 2: Run, see FAIL, implement, run, see PASS.**
- [ ] **Step 3: Remove the spike** and update the files listed above. Run `pnpm install`, which only pnpm may change in the lockfile, then `pnpm check`. Expected: exit 0, and no test or path names `spikes/`.
- [ ] **Step 4: Optional local smoke test (Joshua).** `! pnpm --filter @onnu/server dev`, then in a second terminal create two players and a room with `curl -s -X POST localhost:8787/api/players -H 'content-type: application/json' -d '{"name":"Player A","avatar":"cat"}'`. Nothing is deployed.
- [ ] **Step 5: Re-read the whole diff** as a reviewer (naming, error paths, missing tests, any card id or token in a log). List what was not done or not verified.
- [ ] **Step 6: Commit C4.** On Joshua's yes: `feat(server): rooms, live play, spectators and rematch`, with a body naming D36–D43 and the spike's removal. Pushing and the PR wait for Joshua's yes.

# Home as the front door (A21) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Home lists the open games you are in and opens one on a tap; the installed app opens on Home outside iOS.

**Architecture:** The Directory gains a room index (schema version 4), written inside the hello's existing lookup and by `claimSet` / `releaseSet`. A new `GET /api/games` reads that index, asks each listed Room for a live `summaryFor(playerId)` at the same time, and sorts. Home shows the result in a `YourGames` section. A second manifest with `start_url "/"` is swapped in at start-up unless the device is iOS; both manifests carry `"id": "/"`.

**Tech Stack:** TypeScript, Cloudflare Durable Objects (SQLite), Vitest (`@cloudflare/vitest-pool-workers` for the server, happy-dom for the web), React.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A21: D89–D95, C11, Q11, Q12 (and the notes on D34, D36, D42, D47, D73, D75, D86).

**Branch:** `feat/home-front-door`, cut from `docs/a20-phone-results` (PR #13). Once #13 is merged, rebase onto `main` (backup branch and patch first) before the PR.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no default exports, files under about 200 lines, kebab-case file names.
- `directory.ts` (173 lines), `room.ts` (200) and `http.ts` (176) are near the limit: new logic goes in new files (`directory-rooms.ts`, `room-summary.ts`, `http-games.ts`), and the classes keep one-line methods.
- No card, hand or card count leaves a Room in a summary (D29, security.md).
- Words shown on screen live only in `apps/web/src/content/` (D51), as neutral placeholders.
- Values pinned by the spec: `GAMES_LIST_LIMIT = 20`, `LOBBY_LISTED_DAYS = 7`, manifest `id` `"/"`, app manifest `start_url` `"/"`, Directory `SCHEMA_VERSION = 4`.
- A Directory failure on `GET /api/games` answers `try_again` (A8) with HTTP 503.
- Test player ids are `"a"`, `"b"`, `"c"`; no personal words in tests.
- Done means `pnpm check` passes, with its output shown; `pnpm e2e` still passes.

## Review Focus

1. The Directory still says `playing` but the Room has finished (a `releaseSet` failed; it is best effort): the game is left out, because the Room's own phase wins. (Task 2, test "a room that reports finished is left out".)
2. One listed Room throws: the other games still list. (Task 2, test "a failing room is left out, the rest list".)
3. A player who is not a member asks a Room for a summary (a stale or forged index row): `null`, so nothing about that room leaks. (Task 2, test "summaryFor a non-member is null".)
4. A finished room is dealt again with Play again: it is listed again. (Task 1, test "a rematch claim lists the room again".)
5. Home loads on open and again on becoming visible; a slow first answer arrives after the second: the newer list stays on screen. (Task 3, test "an older load never replaces a newer one".)

---

### Task 1: The room index in the Directory (D89, D95)

**Files:**
- Create: `apps/server/src/directory-rooms.ts`
- Modify: `apps/server/src/directory-schema.ts` (version 4), `apps/server/src/directory.ts` (`enterRoom`, `listedRooms`, phase writes in `claimSet` / `releaseSet`, `DirectoryCalls.enterRoom`), `apps/server/src/room.ts:163` (the hello), `apps/server/src/constants.ts` (`GAMES_LIST_LIMIT`, `LOBBY_LISTED_DAYS`)
- Modify: `apps/server/test/socket.ts` (`failingDirectory.enterRoom`)
- Test: `apps/server/test/directory-rooms.test.ts`, `apps/server/test/directory-migration.test.ts`

**Interfaces:**
- Produces: `Directory.enterRoom(tokenHash: string, roomId: string, phase: Phase): Player | null`; `Directory.listedRooms(playerId: string): string[]`; `DirectoryCalls.enterRoom` with the same arguments returning a `Promise`; `enterRoomAs(token: string, roomId: string, phase: Phase, calls: DirectoryCalls): Promise<Player | null>` in `directory.ts` (hashes the token, like `playerFor`).
- `directory-rooms.ts`: `recordMembership(sql, roomId, playerId, phase, now): void`, `setRoomPhase(sql, roomId, phase, now): void`, `listedRoomIds(sql, playerId, now): string[]`.

- [ ] **Step 1: Write the failing tests** in `directory-rooms.test.ts`, `describe("D89 the room index")`:
  - "enterRoom returns the player and lists the room": create a player, `enterRoom(hash, "room-1", "lobby")` equals the player; `listedRooms(id)` equals `["room-1"]`.
  - "an unknown token records nothing": `enterRoom("no-such-hash", "room-2", "lobby")` is `null`; no `rooms` row for `room-2`.
  - "a second enterRoom keeps one membership": two calls, `listedRooms` equals `["room-1"]`.
  - "claimSet lists the room as playing and releaseSet drops it": after `releaseSet`, `listedRooms` is `[]`.
  - "a rematch claim lists the room again": `releaseSet` then `claimSet` again, `listedRooms` equals `["room-1"]`.
  - "newest change first, at most 20": 21 rooms with the clock moving 1 ms each; `listedRooms` has length 20 and starts with the last room.
  - `describe("D95 lobbies listed for 7 days")`, "a lobby drops off after 7 days, a playing room does not": two rooms entered at time 0, one claimed; clock at `7 * 24 * 60 * 60 * 1000`; `listedRooms` equals only the claimed one.
  - In `directory-migration.test.ts`: "version 3 upgrades to 4 with empty room tables": `schema_meta` reads 4 and `room_members`, `rooms` exist with the D89 columns.

- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/server exec vitest run test/directory-rooms.test.ts test/directory-migration.test.ts`. Expected: FAIL (`enterRoom` is not a function).

- [ ] **Step 3: Implement.** Version 4 creates `room_members (room_id TEXT, player_id TEXT, joined_at INTEGER, PRIMARY KEY (room_id, player_id))` and `rooms (room_id TEXT PRIMARY KEY, phase TEXT NOT NULL, registered_at INTEGER NOT NULL, changed_at INTEGER NOT NULL)`. `recordMembership` uses `INSERT OR IGNORE` for the member and an upsert for the room that keeps `registered_at` and sets `phase` and `changed_at`. `enterRoom` does the lookup and, only for a known player, `recordMembership`, inside one `transactionSync`. `claimSet` calls `setRoomPhase(..., "playing", ...)` on success only; `releaseSet` calls it with `"finished"`. `listedRoomIds`:

```sql
SELECT rooms.room_id FROM room_members JOIN rooms ON rooms.room_id = room_members.room_id
WHERE room_members.player_id = ?
  AND (rooms.phase = 'playing' OR (rooms.phase = 'lobby' AND rooms.registered_at > ?))
ORDER BY rooms.changed_at DESC LIMIT ?
```

with `now - LOBBY_LISTED_DAYS * DAY_MS` and `GAMES_LIST_LIMIT`. The Room's hello calls `enterRoomAs(token, room.roomId, room.phase, this.directory(this.env))` in place of `playerFor`; its failure handling (`try_again`) is unchanged.

- [ ] **Step 4: Run the server tests.** `pnpm --filter @onnu/server test`. Expected: all pass, including the existing room and failure tests.

### Task 2: Room summaries and `GET /api/games` (D90, D91)

**Files:**
- Create: `apps/server/src/room-summary.ts`, `apps/server/src/http-games.ts`
- Modify: `apps/server/src/room.ts` (`summaryFor`), `apps/server/src/room-store.ts` (`latestJoinAt`), `apps/server/src/http.ts` (route `GET /api/games`, `HTTP_SERVICE_UNAVAILABLE = 503`)
- Modify: `packages/protocol/src/http.ts`, `packages/protocol/src/index.ts`
- Test: `apps/server/test/room-summary.test.ts`, `apps/server/test/http-games.test.ts`

**Interfaces:**
- Consumes: `Directory.listedRooms` (Task 1).
- Produces, in `@onnu/protocol`: `GameStatus = "your-turn" | "their-turn" | "lobby" | "watching"`; `GameSummary = { roomId: string; members: { name: string; avatar: string }[]; status: GameStatus; turnName: string | null }`; `GamesList = { games: GameSummary[] }`.
- Server-only, in `room-summary.ts`: `RoomSummary = { roomId: string; phase: Phase; members: { name: string; avatar: string }[]; turnPlayerId: string | null; turnName: string | null; role: "seat" | "waiting"; changedAt: number }` and `roomSummary(store: RoomStore, playerId: string): RoomSummary | null`. `Room.summaryFor(playerId)` returns it.
- In `http-games.ts`: `gamesFor(player: Player, env: Env): Promise<GameSummary[]>`, and the pure `toGames(callerId: string, summaries: RoomSummary[]): GameSummary[]`, which drops `finished`, sorts the caller's turn first and then by `changedAt` newest, and sets `status`: `watching` for role `waiting`, else `lobby`, else `your-turn` or `their-turn`.

- [ ] **Step 1: Write the failing tests.**
  - `room-summary.test.ts`, `describe("D90 a room summary for one player")`: "summaryFor a non-member is null"; "the lobby: other members in seat order, no turn, changedAt the latest join"; "playing: turnPlayerId and turnName are the current player's, changedAt is lastMoveAt"; "a waiting member's role is waiting"; "nothing about cards is in the summary" (the keys of the result equal exactly the seven `RoomSummary` keys).
  - `http-games.test.ts`, `describe("D91 GET /api/games")`: "no token is unknown_token, 401"; "your turn first, then the newest change" (two playing rooms and a lobby, built with `joinRoom` and `start`); "a room that reports finished is left out"; "a failing room is left out, the rest list" (swap one Room's `summaryFor` to throw through `runInDurableObject`); "a Directory failure is try_again, 503"; "a watching player sees watching".
  - Pure `toGames` cases in the same file: status mapping and sort order, with no Durable Objects.

- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/server exec vitest run test/room-summary.test.ts test/http-games.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** `gamesFor` calls `directory(env).listedRooms(player.id)`, then `Promise.allSettled` over `env.ROOM.get(env.ROOM.idFromName(id)).summaryFor(player.id)`, keeps fulfilled non-null values, and passes them to `toGames`. The route in `http.ts` is a few lines: `caller`, then `gamesFor`, with a `catch` around the Directory call that answers 503 `try_again`. `latestJoinAt()` is `SELECT MAX(joined_at) FROM members`.

- [ ] **Step 4: Run `pnpm check`.** Expected: exit 0.

- [ ] **Step 5: Commit C1 when Joshua asks.** Spec A21, this plan, Tasks 1 and 2: `feat(server): a room index in the Directory and GET /api/games; spec amendment A21`.

### Task 3: "Your games" on Home (D92)

**Files:**
- Create: `apps/web/src/screens/your-games.tsx`
- Modify: `apps/web/src/api.ts` (`readGames`), `apps/web/src/screens/home-screen.tsx` (a `games?: ReactNode` slot under New room, before `pings`), `apps/web/src/app.tsx` (builds `YourGames`), `apps/web/src/content/words.ts`, the Home styles in `apps/web/src/styles/base.css`
- Test: `apps/web/test/your-games.test.tsx`, `apps/web/test/api.test.ts`

**Interfaces:**
- Consumes: `GamesList`, `GameSummary` (Task 2).
- Produces: `readGames(token: string, fetchFn?: Fetch): Promise<ApiResult<GamesList>>`; `YourGames({ load, onRoom, onUnknownToken }: { load: () => Promise<ApiResult<GamesList>>; onRoom: (roomId: string) => void; onUnknownToken: () => void })`.
- Words: `WORDS.yourGames` "Your games", `WORDS.noGames` "No games yet", `WORDS.yourTurn` "Your turn", `WORDS.waitingToStart` "Waiting to start", `WORDS.watching` "Watching", and `theirTurn(name: string): string` returning `` `${name}'s turn` ``, all in `words.ts`.

- [ ] **Step 1: Write the failing tests** in `your-games.test.tsx`, `describe("D92 your games on Home")`: "lists each game with avatars, names and status"; "with no games shows the neutral line"; "a tap opens the room" (`onRoom` called with the room id); "loads again when the page becomes visible" (fire `visibilitychange` with `document.visibilityState` `"visible"`; `load` called twice); "an older load never replaces a newer one" (first promise resolves after the second; the second list shows); "unknown_token goes to the identity screen"; "a failed load shows the alert line". In `api.test.ts`: "readGames sends the bearer token to GET /api/games".

- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/your-games.test.tsx test/api.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** Each row is a `button` (`data-testid="game-row"`) with the `Avatar`s, the names joined by ", " and the status line. A request counter in a ref drops any answer older than the newest load. The listener is removed on unmount. Flat style only (D18).

- [ ] **Step 4: Run the web tests.** `pnpm --filter @onnu/web test`. Expected: all pass, including `app.test.tsx`.

### Task 4: Two manifests and the phone rows (D93, D94)

**Files:**
- Create: `apps/web/public/manifest-app.webmanifest`, `apps/web/src/manifest-link.ts`
- Modify: `apps/web/public/manifest.webmanifest` (`"id": "/"`), `apps/web/src/main.tsx`, `apps/web/index.html:7` (the comment names D93)
- Modify: `docs/2026-11-27-onnu-phone-checklist.md` (new rows)
- Test: `apps/web/test/manifest-link.test.ts`

**Interfaces:**
- Produces: `APP_MANIFEST_PATH = "/manifest-app.webmanifest"`; `pointManifest(doc: Document, ios: boolean): void`, which sets the `href` of `link[rel="manifest"]` to `APP_MANIFEST_PATH` when `ios` is false and leaves it alone otherwise. `main.tsx` calls `pointManifest(document, isIos(navigator))` before rendering.

- [ ] **Step 1: Write the failing tests** in `manifest-link.test.ts`, `describe("D93 the installed app opens on Home outside iOS")`: "outside iOS the link points at the app manifest"; "on iOS the link is left alone"; "no manifest link changes nothing"; "both manifests have id / and only the app manifest has start_url /" (read both files from `apps/web/public` with `node:fs` and `JSON.parse`; every other key is equal between them).

- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/manifest-link.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement** the manifest file, the `id`, `pointManifest` and the `main.tsx` call.

- [ ] **Step 4: Add the D94 rows** to the checklist, as a new subsection "Home as the front door (A21, D89–D95)" under section 2, rows H1–H8: uninstall the old app; install again from Chrome's menu on any page; it opens on Home; `about://web-app-internals` shows manifest id `/` and start URL `/` (Q11); "Your games" lists the open rooms with the right status; a tap opens the room; a turn ping still opens its room; a lobby older than 7 days is not listed. Add to I3's notes: "Also checks D93: the iPhone manifest has no `start_url`."

- [ ] **Step 5: Look at it.** `pnpm --filter @onnu/web build`, then confirm `dist/manifest-app.webmanifest` exists. Run `pnpm e2e`; it still passes. Take Playwright screenshots of Home at phone size with zero, one and three games.

- [ ] **Step 6: Run `pnpm check`.** Expected: exit 0.

- [ ] **Step 7: Commit C2 when Joshua asks.** Tasks 3 and 4: `feat(web): your games on Home; the installed app opens on Home outside iOS`.

After C2: one whole-branch review, then the PR by MCQ. Deploy and the H rows are Joshua's, after the merge.

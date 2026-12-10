# A45 Part 3: Scores and Fun Stats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Score screen at `/me/score` and a Score tile on the profile: wins per set of players, your streak, and three fun stats.

**Architecture:** The rules engine keeps a tally per seat in the saved game, and the Room stores it with each result row. `GET /api/score` asks the Directory which of your rooms have been dealt, asks each Room for its counted games, and a pure function adds them up. The web draws the answer; nothing is stored twice.

**Tech Stack:** TypeScript, Vitest, React, Cloudflare Durable Objects (SQLite), Playwright. No new dependency.

**Spec:** `docs/2026-11-27-onnu-design.md`, "Part 3: scores" (D179–D181) and "Scores, settled (A50)" (D212–D218). Also D37, D162, D175, D194.

## Global Constraints

- Branch `feat/a45-part3-scores`. Never `main`.
- Commit only when Joshua says yes, one commit per part (docs, rules, server, web, checks). No `Co-Authored-By` or "Generated with" lines. Joshua pushes and deploys.
- A task is done only when `pnpm check` passes; show the output.
- TDD: write the test, see it fail, then write the code. Rules tests name their D-number in `describe`.
- No `any`, no `as` casts (`as const` is fine), no `!`. Files under about 200 lines.
- `packages/rules/src` stays pure (D29).
- A tally is in no view, event, frame or ping (D214). `GET /api/score` carries ids, names, avatars and numbers only.
- All on-screen words live in `apps/web/src/content/`. Test names are "Player A", "Player B", "Pet B".
- Flat only (D18): no gradients, glows or blurred shadows.
- A game counts only if it has a winner and `finishedAt > since`, where `since` is the pair's `paired_at`, or 0 with no pair (D180, D194).

## Review Focus

1. A room whose results were saved before this deploy (no tally column): it migrates, its wins count, and the fun stats skip it (Task 2).
2. A game open across the deploy: it loads with zero tallies, plays on and finishes (Task 1).
3. One room of many fails to answer: the whole request is `try_again`, never a smaller score (Task 2).
4. A game finished before the welcome link was used, including at the same millisecond: it vanishes from every card (Task 2).
5. Six players with 20-character names at 360 px: the league table wraps or truncates and nothing runs off the card (Task 3).

## File map

| File | Responsibility |
|---|---|
| `packages/rules/src/tally.ts` (new) | the `Tally` type and the three ways it grows |
| `packages/rules/src/parse-tallies.ts` (new) | parse tallies from storage |
| `apps/server/src/room-score.ts` (new) | one Room's counted games for one player |
| `apps/server/src/score.ts` (new) | pure: rooms' games into cards and stats |
| `apps/server/src/http-score.ts` (new) | `GET /api/score` |
| `apps/web/src/score/read-score.ts`, `score-api.ts` (new) | check the body, make the request |
| `apps/web/src/score/use-score.ts` (new) | load once; loading, failed or ready |
| `apps/web/src/score/score-card.tsx`, `score-tile.tsx` (new) | one card; the profile tile |
| `apps/web/src/screens/score-screen.tsx` (new) | `/me/score` |
| `apps/web/src/content/score.ts` (new) | the words |
| `apps/web/src/styles/score.css` (new) | their look |

---

### Task 0: Commit the docs (only after Joshua says yes)

- [ ] Stage `docs/2026-11-27-onnu-design.md`, this plan, `docs/mockups/score/` and `docs/2026-12-10-handoff-a45-part3-scores.md`; commit as `docs: scores spec (A50), plan and mockups`.

---

### Task 1: The engine counts the fun stats

**Files:**
- Create: `packages/rules/src/tally.ts`, `packages/rules/src/parse-tallies.ts`, `packages/rules/test/tally.test.ts`
- Modify: in `packages/rules/src`: `state.ts`, `setup.ts`, `clone-state.ts`, `parse-state.ts`, `legacy-state.ts`, `draw-pile.ts`, `forced-take.ts`, `card-effects.ts`, `moves/take-stack.ts`, `moves/onnu-calls.ts`, `index.ts`; and `test/state-with.ts`

**Interfaces:**
- Produces, exported from `@onnu/rules`: `type Tally = { biggestStack: number; mostDrawn: number; timesCaught: number }`; `GameState.tallies: Record<PlayerId, Tally>` with exactly one entry per seat.
- In `tally.ts`: `emptyTallies(ids: readonly PlayerId[]): Record<PlayerId, Tally>`, `noteDrawn(draft: GameState, playerId: PlayerId, count: number): void`, `noteStackDealt(draft: GameState, from: PlayerId, size: number): void`, `noteCaught(draft: GameState, playerId: PlayerId): void`.
- In `parse-tallies.ts`: `parseTallies(input: unknown, seats: readonly PlayerId[]): Parsed<Record<PlayerId, Tally>>`.

- [ ] **Step 1: Write the failing tests** in `test/tally.test.ts`, with `stateWith`, `play`, `apply`, `ok` from the existing helpers. Hands keep at least two spare cards unless the case is about winning.

| `describe("D214 ...")` case | Set-up and moves | Assert |
|---|---|---|
| a stack goes to the last card on it | a plays `red-konjo-1`, b plays `blue-konjo-1`, a sends `take-stack` | `b.biggestStack` 4, `a.biggestStack` 0, `a.mostDrawn` 4 |
| a bounce credits the bouncer | a plays `red-konjo-1`, b plays `addi-venuma-1`, a takes the stack | `b.biggestStack` 2, `a.biggestStack` 0 |
| stacking off credits the card's player | `rules: { stacking: false }`, a plays `neraiya-1` (red), b sends `take` | `a.biggestStack` 4, `b.mostDrawn` 4 |
| a winning card's stack still counts | a's only card is `red-konjo-1`; a plays it | `a.biggestStack` 2, `b.mostDrawn` 2 |
| a smack is drawn but not a stack | a plays `addi-venuma-1`, b sends `take` | `a.biggestStack` 0, `b.mostDrawn` 1 |
| a thrown card counts as one drawn | a plays `kovam-1` with a `throwId`, b sends `take` | `b.mostDrawn` 1, `a.biggestStack` 0 |
| Deiiii! counts as caught | a goes to one card without calling, b sends `catch` | `a.timesCaught` 1, `a.mostDrawn` equals `rules.catchPenalty` |
| an Unmaiya? penalty is drawn, and credits nobody | a plays `neraiya-1` while holding a legal card (a bluff), b plays `unmaiya-1` | `a.mostDrawn` 4, both `biggestStack` 0 |
| the largest is kept | after a `mostDrawn` of 4, the same player draws 1 | still 4 |

Also in the same file:
- a game from `createGame` has `tallies` equal to zeros for every seat;
- `parseGameState` of a saved state with the `tallies` key deleted loads with zeros (Review Focus 2);
- `parseGameState` returns null for tallies with a missing seat, an extra seat, a negative number or an extra key;
- `JSON.stringify(toPlayerView(state, "a"))` and `JSON.stringify(toSpectatorView(state))` do not contain `"tallies"` or `"biggestStack"`;
- `applyMove` leaves the input state's `tallies` unchanged.

- [ ] **Step 2:** `pnpm --filter @onnu/rules exec vitest run test/tally.test.ts`. Expected: FAIL (`tallies` is undefined).

- [ ] **Step 3: Implement.**
  - `noteDrawn` keeps the maximum; `noteStackDealt` keeps the maximum; `noteCaught` adds 1.
  - Call `noteDrawn` at the end of `drawCards` and inside `releaseHeld` (with `take.held.length`). Between them they cover every way a card reaches a hand after the deal.
  - Call `noteStackDealt` in `takeStack` (`stack.from`, `stack.count`), in the stack branch of `finishGame` (the same two), and in the stacking-off branch of `applyDrawCard` (`playerId`, `amount`).
  - Call `noteCaught` in `catchOnnu` before it clears the window.
  - `setup.ts` and `state-with.ts` use `emptyTallies`; `cloneState` copies each entry.
  - `upgradeSaved` fills a missing `tallies` from the saved players' ids, placed before `...saved` like `take` and `notices`.
  - Add `"tallies"` to `STATE_KEYS` and parse it with `parseTallies`.

- [ ] **Step 4:** `pnpm --filter @onnu/rules test`, then `pnpm check`. Expected: PASS, including the existing simulation.

- [ ] **Step 5: Commit (ask first)** as `feat(rules): count the fun stats as the game goes (A50)`.

---

### Task 2: The server adds up the score

**Files:**
- Create: `apps/server/src/room-score.ts`, `apps/server/src/score.ts`, `apps/server/src/http-score.ts`, `apps/server/test/score.test.ts`, `apps/server/test/http-score.test.ts`
- Modify: `packages/protocol/src/http.ts`, `packages/protocol/src/index.ts`; in `apps/server/src`: `room-schema.ts`, `room-results.ts`, `room.ts`, `directory.ts`, `directory-rooms.ts`, `directory-pair.ts`, `http.ts`; and `apps/server/test/room-results.test.ts`

**Interfaces:**
- Consumes: `Tally` and `GameState.tallies` (Task 1).
- Produces, in `@onnu/protocol`:

```ts
// GET /api/score (D179, D180). `players[0]` is the caller.
export type ScorePlayer = { id: string; name: string; avatar: string; wins: number }
export type ScoreCard = { players: ScorePlayer[]; streak: number; since: number }
export type FunStats = { biggestStack: number; mostDrawn: number; timesCaught: number }
// `partnerAvatar` is for the empty tile (D216); `stats` are the first card's (D213).
export type Score = { cards: ScoreCard[]; stats: FunStats; partnerAvatar: string | null }
```

- `room-results.ts`: `ResultRow` gains `tallies: Record<PlayerId, Tally>`, written to a new column `tallies_json`.
- `room-score.ts`:
  - `type ScoredGame = { setKey: string; seatIds: PlayerId[]; winner: PlayerId; finishedAt: number; tally: Tally | null }` (`tally` is the asking player's; null for a row from before this deploy)
  - `type RoomScore = { games: ScoredGame[]; members: { id: string; name: string; avatar: string }[] }`
  - `roomScore(store: RoomStore, sql: SqlStorage, playerId: PlayerId, since: number): RoomScore`
- `room.ts`: `scoreFor(playerId: PlayerId, since: number): RoomScore`
- `directory.ts`: `scoreRooms(playerId: string): { roomIds: string[]; since: number; partner: { id: string; avatar: string } | null }`, using `dealtRoomsOf(sql, playerId): string[]` in `directory-rooms.ts` (phase `!= 'lobby'`, no limit) and `pairedAt(sql): number` in `directory-pair.ts`.
- `score.ts`: `addUp(callerId: PlayerId, partnerId: PlayerId | null, rooms: readonly RoomScore[]): Pick<Score, "cards" | "stats">`

- [ ] **Step 1: Write the failing tests for `addUp`** in `test/score.test.ts`, building `RoomScore` values by hand. `me` calls, `p` is the partner, `r` is a third.

| Case | Assert |
|---|---|
| no rooms | `cards` `[]`, `stats` all 0 |
| games of one pair spread over two rooms | one card; wins add up; `since` is the earliest `finishedAt` |
| the same three players in two seat orders (same `setKey`) | one card |
| `players[0]` | is `me`, with `me`'s wins |
| streak: winners oldest to newest `p, me, me, me` | `streak` 3 |
| streak: the newest winner is `p` | `streak` 0 |
| order: partner's card is oldest, two others are newer | partner first, then by latest game, newest first |
| a three-player set that includes the partner | is not treated as the partner's card |
| a member renamed in the room with the newer game | the card shows the newer name and avatar |
| stats | from the first card's games only: max, max, sum; a null tally is skipped |

- [ ] **Step 2: Write the failing route tests** in `test/http-score.test.ts`. A helper makes a room with two joined players, sends `start` then `end-game` (so the Directory marks it dealt), then writes rows with `insertResult` through `runInDurableObject`, adding 1 to `room.game_number` before each, as `room-results.test.ts` does.

| Case | Assert |
|---|---|
| two wins and one loss | 200; one card, wins 2 and 1, names and avatars of both |
| the `ended` game from the helper, and an `expired` row | counted for nobody |
| a fresh player | `{ cards: [], stats: zeros, partnerAvatar: null }` |
| no token | 401 `unknown_token` |
| a welcome link is used after a game (`newLink`, `acceptedGuest`, Directory clock set) | only rows with `finishedAt` greater than `paired_at` remain; a row at exactly `paired_at` is gone; `partnerAvatar` is the partner's |
| one of two dealt rooms has `DROP TABLE results` | 503 `try_again` |
| an unstarted room with `DROP TABLE members` | 200: it was never asked |
| the response text | contains no `"hand"`, `"cardsLeft"` or `"setKey"` |

- [ ] **Step 3: Write the failing migration test** in `test/room-results.test.ts` (Review Focus 1): in a new room, drop `results`, recreate it with the seven version 2 columns, insert one row, set `schema_meta.version` to 2, call `migrateRoom(sql)` twice. Assert the version is 3, the row is still there, and `roomScore` returns it with `tally: null`. Also: `resultOf(finishedGame, 1).tallies` equals `finishedGame.tallies`.

- [ ] **Step 4:** `pnpm --filter @onnu/server test`. Expected: FAIL on the missing modules.

- [ ] **Step 5: Implement.**
  - `room-schema.ts`: `SCHEMA_VERSION = 3`. Before recording it, `if (readSchemaVersion(sql) < 3) sql.exec("ALTER TABLE results ADD COLUMN tallies_json TEXT")`. A new room takes the same path.
  - `roomScore`: a room never created answers `{ games: [], members: [] }`. Select rows with `winner IS NOT NULL AND finished_at > ?`, keep those whose `seat_ids_json` holds the player. Parse every stored JSON value; throw on a bad `seat_ids_json` or a bad non-null `tallies_json`, because a wrong score is worse than none (D180).
  - `http-score.ts`: `readScore(request, env)`: `caller`, then `scoreRooms`, then `Promise.all` over `scoreFor`. A rejection reaches `handleApi`, which already answers `try_again`.
  - Route `GET /api/score` in `http.ts`.

- [ ] **Step 6:** `pnpm check`. Expected: PASS (the five "uncaught exception" blocks are expected, `.claude/rules/tests.md`; the dropped-table test may add one, so say so if it does).

- [ ] **Step 7: Commit (ask first)** as `feat(server): GET /api/score and the fun stats in results (A45, A50)`.

---

### Task 3: The Score screen

**Files:**
- Create: `apps/web/src/score/read-score.ts`, `score-api.ts`, `use-score.ts`, `score-card.tsx`; `apps/web/src/screens/score-screen.tsx`; `apps/web/src/content/score.ts`; `apps/web/src/styles/score.css`; `apps/web/test/read-score.test.ts`, `apps/web/test/score-screen.test.tsx`
- Modify: `apps/web/src/route.ts`, `signed-in.tsx`, `pet-names.ts`, `main.tsx`; `apps/web/test/route.test.ts`

**Interfaces:**
- Consumes: `Score` and its parts (Task 2).
- Produces:
  - `readScoreBody(value: unknown): Score | null`
  - `readScore(token: string, fetchFn?: typeof fetch): Promise<ApiResult<Score>>`
  - `renameScore(score: Score, pair: Pair | null): Score` (D175)
  - `type ScoreState = { status: "loading" } | { status: "failed"; code: ErrorCode | "network" } | { status: "ready"; score: Score }`
  - `useScore(load: () => Promise<ApiResult<Score>>, onUnknownToken: () => void): ScoreState`
  - `SCORE_PATH = "/me/score"`, route `{ name: "score" }`
  - `ScoreScreen(props: { pair: Pair | null; load: () => Promise<ApiResult<Score>>; onBack: () => void; onUnknownToken: () => void })`

The words, in `content/score.ts` as `SCORE`:

| Key | Text |
|---|---|
| `title` | Score |
| `you` | You |
| `versus(name)` | You vs {name} |
| `group(names)` | With {A and B}, or With {A, B and C} |
| `streak(count)` | You have won {count} in a row |
| `since(date)` | playing since {date} |
| `biggestStack`, `mostDrawn`, `timesCaught` | biggest stack, most drawn, times caught |
| `empty` | Finish a game and the score shows up here. |
| `tileWith(name)` | with {name} |
| `tileYourWins` | your wins |
| `tileNone` | No games yet |
| `tileWaiting` | See who's winning |

- [ ] **Step 1: Write the failing tests.**
  - `route.test.ts`: `parseRoute("/me/score")` is `{ name: "score" }`.
  - `read-score.test.ts`: a full body reads back equal; null for an extra key, a missing `stats`, a string `wins`, and a card with an empty `players`.
  - `score-screen.test.tsx`, with a `load` that resolves a fixed `Score`:
    - two players: heading "You vs Player B", text "7 : 5", both avatars;
    - `streak` 3 shows "You have won 3 in a row"; `streak` 1 shows no streak line;
    - `since` earlier this year shows "playing since 6 Dec"; last year shows "playing since 6 Dec 2025" (build both dates from `new Date().getFullYear()`, at midday);
    - three or more: heading "With Player B and Player C"; the rows are ordered by wins, "You" ahead of another player on the same number;
    - the three stats sit directly after the first card and appear once;
    - with a pair, the partner reads "Pet B" in the heading and in a group row;
    - no cards shows `SCORE.empty` and no stats;
    - a failed load shows an alert with `apiErrorText("try_again")`;
    - `unknown_token` calls `onUnknownToken`.

- [ ] **Step 2:** `pnpm --filter @onnu/web test`. Expected: FAIL on the missing modules.

- [ ] **Step 3: Implement.** `read-score.ts` uses `shaped` like `read-games.ts`. `use-score.ts` loads once on mount and holds the callbacks in refs as `your-games.tsx` does. The date is `Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })`, adding `year: "numeric"` when the year differs from today's. `ScoreScreen` is a `<main className="profile" data-testid="score">` with `ScreenHeader`; each card is `data-testid="score-card"`, each table row `score-row`, the stats `fun-stats`. Wire `case "score"` in `signed-in.tsx` with `onBack={backToProfile}`.

Look: `docs/mockups/home/inner-screens.html` (two players and the stats) and `docs/mockups/score/score-cards.png`, B (the table). Boxes reuse the `.rule` treatment: white, 3 px ink border, 1 rem radius, `var(--lip)`. Rows have a dashed `#c9bfdc` rule between them; a name takes the free space with `min-width: 0` and `overflow-wrap: anywhere`.

- [ ] **Step 4:** `pnpm check`. Expected: PASS.

- [ ] **Step 5: Look at it** (Review Focus 5). A scratchpad Playwright script renders the screen through Vite's `ssrLoadModule` with six players named with 20 characters, at 360 px and 390 px. Assert in the script that no element's `scrollWidth` exceeds its `clientWidth`, then read the screenshots and compare with the mockups.

---

### Task 4: The Score tile

**Files:**
- Create: `apps/web/src/score/score-tile.tsx`, `apps/web/test/score-tile.test.tsx`
- Modify: `apps/web/src/screens/profile-screen.tsx`, `apps/web/src/signed-in.tsx`, `apps/web/src/styles/score.css`; and the tests that reach `/me`: `profile-screen.test.tsx`, `app.test.tsx`, `edit-screen.test.tsx`, `pet-names.test.tsx`, `install-row.test.tsx`, `note-screen.test.tsx`, `link-device.test.tsx`

**Interfaces:**
- Consumes: `useScore`, `readScore`, `renameScore`, `SCORE`, `SCORE_PATH` (Task 3).
- Produces: `ScoreTile(props: { me: Me; load: () => Promise<ApiResult<Score>>; onOpen: () => void; onUnknownToken: () => void })`. `ProfileScreen` gains `scoreTile: ReactNode`, drawn first inside `.tiles`, the same way `pings` is passed in.

- [ ] **Step 1: Write the failing tests** in `score-tile.test.tsx`, one per row of D216:

| State | Big part | Under it |
|---|---|---|
| top card has two players | "7:5" | with Player B |
| the same, with a pair | "7:5" | with Pet B |
| top card has three | your wins, "4" | your wins |
| no cards, `partnerAvatar` "fox" | two avatars | No games yet |
| no cards, `partnerAvatar` null | your avatar and a plain circle | No games yet |
| loading, and failed | your avatar and a plain circle | See who's winning |

Also: the button's accessible name contains "Score"; a click calls `onOpen`. In `profile-screen.test.tsx`, the given `scoreTile` is the first child of `tiles`.

- [ ] **Step 2:** `pnpm --filter @onnu/web test`. Expected: FAIL.

- [ ] **Step 3: Implement.** The tile uses the existing `.tile`, `.tile-art` and `.tile-note` classes plus `.tile-score { background: #d6f4e7 }`. The plain circle is `<Avatar id="" />`, which already draws one for an unknown id. In the tests that reach `/me`, the app now also requests `/api/score`: give their fake fetch an answer for it, and update any list of expected paths.

- [ ] **Step 4:** `pnpm check`. Expected: PASS.

- [ ] **Step 5: Look at it:** extend the Task 3 script to the profile in each tile state at 360 px; nothing touches.

- [ ] **Step 6: Commit Tasks 3 and 4 (ask first)** as `feat(web): the Score screen and tile (A45, A50)`.

---

### Task 5: End to end and phone rows

**Files:**
- Modify: `apps/web/e2e/two-player-game.spec.ts`, `docs/2026-11-27-onnu-phone-checklist.md`

- [ ] **Step 1:** In the e2e game, after the two pages agree on the result and before the rematch: open a third page in A's browser context at `/me/score`. If the game had a winner, expect one `score-card` containing "You vs Player B" and the text "1 : 0" or "0 : 1" to match who won, and `fun-stats` visible. If it was a dead game, expect `SCORE.empty`. Close the page.

- [ ] **Step 2:** `pnpm e2e`. Expected: PASS.

- [ ] **Step 3:** Add rows to the phone checklist, under a new A45 Part 3 heading:

| # | Check |
|---|---|
| SC1 | The profile's Score tile shows a score, and a tap opens the Score screen; Android's Back returns to the profile |
| SC2 | Finish a game with the laptop, open Score: the winner's number is one higher |
| SC3 | Win twice in a row: "You have won 2 in a row" appears |
| SC4 | End a game from the menu: no number changes |
| SC5 | Catch the laptop with Deiiii!, then finish that game: its "times caught" is one higher on the laptop |
| SC6 | A game left open from before the deploy finishes and counts |
| SC7 | Nothing on the Score screen or the tile touches or runs off at the phone's width |

- [ ] **Step 4:** `pnpm check`, then **commit (ask first)** as `test: scores end to end and phone rows`.

## After the build

Joshua deploys, then runs SC1–SC7. Q38 stays open unless Score ever says "try again".

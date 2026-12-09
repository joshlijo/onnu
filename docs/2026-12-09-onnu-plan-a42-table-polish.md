# Table polish (A42) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Three small fixes from Joshua's play of the deployed Unmaiya? build: no greyed Take N for a player the stack is not facing, a result card that shows the winner and a win tally instead of cards left, and a bigger Unmaiya? name.

**Architecture:** Three independent parts, one commit each. Part 1 and Part 3 are web only. Part 2 adds one field, `wins`, to `RoomFrame`, counted by the Room from its existing `results` rows (D37), so there is no new table and no migration.

**Tech Stack:** TypeScript, Vitest (server on the Workers pool, web on happy-dom), React 19, Playwright (one `pnpm e2e` at the end).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A42: D162, D163, D164, C40, Q32 (D60 and D158 revised in place). Mockup: `docs/mockups/cards/unmaiya-name-size.html`, option A.

**Branch:** `feat/a42-table-polish`, cut from `feat/a37-unmaiya` (PR #30) because A42 reads A37 to A41. When #30 merges, rebase onto `main` and retarget the PR. One commit per task, only when Joshua asks, no co-author lines.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- Test first: write it, see it fail for the right reason, then the code. A `describe` names the D-number it pins. Player ids `"a"`, `"b"`; no personal words in tests (tests.md).
- Numbers are named constants. Unmaiya?'s name: font `10.5`, pill height `18`, side padding `14`, width per letter `0.6` of the font size (D164). Every other name keeps font 12, padding 16 and ratio `6.4 / 12`; their pills must come out exactly as before.
- `RoomFrame.wins` holds seated players only, zero included (D162). `cardsLeft` stays in the `results` rows (D37, D38).
- The server sends no hand, id or stored flag in `wins`; it is a count per player id (security.md).
- Done = `pnpm check` output shown, plus `pnpm e2e` once at the end.

## Review Focus

- **The web frame reader checks exact keys** (`ROOM_KEYS` in `read-frame.ts`): if `wins` is sent but not listed, every room frame is dropped and the app shows nothing. Task 2 pins it with a reader test.
- **A game that ended with no winner** (dead, expired, ended by the host) adds a win for nobody (D162); the tally must not count a null winner.
- **A rematch keeps the count; a new room starts at 0 to 0.** A player who left the room does not appear in the tally.
- **A spectator sees the tally too**, with `viewer` null; the win line for a spectator reads "Name wins".
- **Take N when it is my turn to take after the stack grew** still shows and works; only the off-turn view changes (Task 1).
- **The Unmaiya? name fits inside its pill** at 54 px and 90 px card widths; the width formula in `card.tsx` is narrower than the bold font measures, so Unmaiya? gets its own ratio (Task 3).

---

## File Structure

| File | Change |
|---|---|
| `apps/web/src/table/action-bar.tsx` | Task 1: show Take only when the viewer can take |
| `apps/web/test/table-screen.test.tsx` | Task 1: the off-turn stack test |
| `packages/protocol/src/server-frames.ts` | Task 2: `wins` on `RoomFrame` |
| `apps/server/src/room-results.ts` | Task 2: `readWins` |
| `apps/server/src/room-store.ts` | Task 2: `wins()` |
| `apps/server/src/room-send.ts` | Task 2: put `wins` in the room frame |
| `apps/web/src/room/read-frame.ts` | Task 2: `wins` joins `ROOM_KEYS` |
| `apps/web/src/table/result-overlay.tsx`, `result.css` | Task 2: tally rows replace cards-left rows |
| `apps/web/test/frames.ts`, `result-overlay.test.tsx`, `read-frame.test.ts`, `apps/web/e2e/two-player-game.spec.ts` | Task 2: fixtures and tests |
| `apps/server/test/room-results.test.ts` (new), `room-rematch.test.ts` | Task 2: server tests |
| `apps/web/src/cards/card.tsx`, `apps/web/test/card.test.tsx` | Task 3: Unmaiya? name style |

---

### Task 1: Take N only for the player who must take (D163)

**Files:**
- Modify: `apps/web/src/table/action-bar.tsx:30-50`
- Test: `apps/web/test/table-screen.test.tsx` (next to the Take stack test near line 117)

**Interfaces:**
- Consumes: `TableActions.canTakeStack` from `tableActions` (true only on my turn under a stack); `stackCount: number | null`.
- Produces: no new names.

- [ ] **Step 1: Write the failing test**

In `describe` for the table, add `it("a stack facing someone else shows a greyed Draw, not Take", ...)`. Render the table with `playerView({ ...myHand, turn: "b", stack: { count: 2, from: "a", bounced: false } })`. Assert: `queryByTestId("take-stack")` is null; `getByTestId("draw")` is disabled; `getByTestId("stack-count").textContent` still contains `"2"`.

- [ ] **Step 2: Run it to see it fail**

Run: `pnpm --filter @onnu/web exec vitest run test/table-screen.test.tsx`
Expected: the new test FAILS because `take-stack` is found.

- [ ] **Step 3: Change the condition in `ActionBar`**

Render the Take button when `stackCount !== null && actions.canTakeStack`; otherwise render the Draw button. Draw already disables itself with `locked || !actions.canDraw`, and `canDraw` is false under a stack, so it greys out. No other file changes.

- [ ] **Step 4: Run the web tests**

Run: `pnpm --filter @onnu/web test`
Expected: all pass, including the existing "shows the stack counter and Take stack when a stack is coming" (my turn, so Take still shows).

- [ ] **Step 5: Commit** (only when Joshua asks)

```bash
git add apps/web/src/table/action-bar.tsx apps/web/test/table-screen.test.tsx
git commit -m "fix(web): Take N shows only to the player who must take (A42, D163)"
```

---

### Task 2: A win tally on the result card (D162)

**Files:**
- Modify: `packages/protocol/src/server-frames.ts:11-18`, `apps/server/src/room-results.ts`, `apps/server/src/room-store.ts` (after `lastResult`, line 141), `apps/server/src/room-send.ts:18-40`, `apps/web/src/room/read-frame.ts:5`, `apps/web/src/table/result-overlay.tsx`, `apps/web/src/table/result.css`
- Modify tests: `apps/web/test/frames.ts` (add `wins: {}` to `roomFrame`), `apps/web/test/result-overlay.test.tsx:65-78`, `apps/web/test/read-frame.test.ts`, `apps/web/e2e/two-player-game.spec.ts:83-84`, `apps/server/test/room-rematch.test.ts`
- Create: `apps/server/test/room-results.test.ts`

**Interfaces:**
- Produces: `RoomFrame` gains `wins: Record<PlayerId, number>`. `readWins(sql: SqlStorage, seatIds: PlayerId[]): Record<PlayerId, number>` in `room-results.ts`. `RoomStore.wins(seatIds: PlayerId[]): Record<PlayerId, number>`.
- Consumes: the `results` table (`winner` column, null for no winner).

- [ ] **Step 1: Write the failing server tests**

`apps/server/test/room-results.test.ts`, `describe("D162 readWins")`, using a Room's SQL via `runInDurableObject` and `insertResult`. Tests: `counts one win per finished game for each seat`; `a game with no winner counts for nobody`; `a seat with no wins is 0`; `a winner who is not in seatIds is left out`. Each asserts the exact record, for example `{ a: 2, b: 0 }`.
In `room-rematch.test.ts`, add `it("the room frame after a game carries the winner's win, and a rematch keeps it")` using `finishedTable(2)`: the newest `room` frame on a seat socket has `wins` equal to `{ [players[0].playerId]: 1, [players[1].playerId]: 0 }`.

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm --filter @onnu/server exec vitest run test/room-results.test.ts test/room-rematch.test.ts`
Expected: FAIL, `readWins` is not exported and `wins` is missing.

- [ ] **Step 3: Server and protocol**

Add `wins` to `RoomFrame`. Implement `readWins` with one query, `SELECT winner, COUNT(*) AS n FROM results WHERE winner IS NOT NULL GROUP BY winner`, then build the record from `seatIds` with 0 for a seat not in the rows. `RoomStore.wins(seatIds)` calls it with `this.sql`. In `sendRoom`, compute the seat summary once and send `wins: store.wins(seats.map((seat) => seat.id))`. Every room frame carries `wins` (not only the one at a game end); that is a superset of D162 and costs one small query.

- [ ] **Step 4: Run the server tests**

Run: `pnpm --filter @onnu/server test`
Expected: all pass; the three expected "uncaught exception" log blocks still print (tests.md).

- [ ] **Step 5: Write the failing web tests**

- `read-frame.test.ts`: `a room frame with wins is read, and one without wins is refused` (exact keys).
- `result-overlay.test.tsx`: replace `lists the cards left per seat` with `lists the wins per seat`: render with `roomFrame({ phase: "finished", wins: { a: 2, b: 1 } })`; `getAllByTestId("wins")` text equals `["Player A2", "Player B1"]`; `queryByTestId("cards-left")` is null. Add `a spectator sees the tally and "Player B wins"` with `viewer={null}`.
- `two-player-game.spec.ts`: swap the `cards-left` comparison for `wins`; the two pages' rows must be equal, and exactly one row reads 1 when `winnerA` is not null.

- [ ] **Step 6: Run them to see them fail**

Run: `pnpm --filter @onnu/web test`
Expected: FAIL on the three new or changed tests.

- [ ] **Step 7: Web**

Add `"wins"` to `ROOM_KEYS`. In `ResultOverlay`, replace the `cards-left` list with `<ul className="wins">` of `room.seats`, each `<li data-testid="wins">` holding the seat's name and `room.wins[seat.id] ?? 0`; rename the two `.cards-left` rules in `result.css` to `.wins` (same layout). Keep the winner line and the rematch button as they are. Update the `roomFrame` fixture with `wins: {}`.

- [ ] **Step 8: Run `pnpm check`**

Expected: format, typecheck, lint and all tests pass.

- [ ] **Step 9: Commit** (only when Joshua asks)

```bash
git add packages/protocol apps/server apps/web
git commit -m "feat(protocol, server, web): the result card shows a win tally for the room (A42, D162)"
```

---

### Task 3: Unmaiya?'s name at 10.5 (D164)

**Files:**
- Modify: `apps/web/src/cards/card.tsx:37-52`
- Test: `apps/web/test/card.test.tsx:105-108`

**Interfaces:**
- Produces: `NameStyle` gains `padding: number` and `charRatio: number`. `DEFAULT_NAME` keeps `fontSize 12`, `pillY 104`, `pillHeight 20`, `baselineY 118`, and adds `padding 16`, `charRatio 6.4 / 12`. The Unmaiya? entry becomes `fontSize 10.5`, `pillY 102`, `pillHeight 18`, `baselineY 114.5`, `padding 14`, `charRatio 0.6`. `pillWidth = name.length * fontSize * charRatio + padding`, so Unmaiya? is 64.4 wide, as in the mockup, and Neraiya stays 60.8.

- [ ] **Step 1: Write the failing tests**

In the card tests, change `sets only its own name smaller` to `sets only its own name at 10.5` asserting `font-size` `"10.5"` for Unmaiya? and `"12"` for Neraiya. Add `keeps every other pill exactly as before`: the Neraiya pill rect `width` is `60.8` (to one decimal) and the Unmaiya? pill rect `width` is `64.4`.

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm --filter @onnu/web exec vitest run test/card.test.tsx`
Expected: FAIL on the font size and the pill width.

- [ ] **Step 3: Add the two fields and the new Unmaiya? entry** as in Interfaces; compute the pill width from the style's own `padding` and `charRatio`.

- [ ] **Step 4: Run the web tests, then `pnpm check`**

Expected: pass. Open `docs/mockups/cards/unmaiya-name-size.html` option A next to a dev-server table on the phone: Joshua checks it (phone checklist row).

- [ ] **Step 5: Commit** (only when Joshua asks)

```bash
git add apps/web/src/cards/card.tsx apps/web/test/card.test.tsx
git commit -m "feat(web): Unmaiya?'s name at 10.5 with its own pill width (A42, D164)"
```

---

### Task 4: Phone checklist and the final run

- [ ] **Step 1:** In `docs/2026-11-27-onnu-phone-checklist.md`, add rows: the greyed Take 2 is gone on my own +2 (laptop and phone); the result card shows the winner and the tally, then the tally goes up after a rematch; Unmaiya? reads clearly at the phone hand size.
- [ ] **Step 2:** Run `pnpm check` and `pnpm e2e`. Show both outputs.
- [ ] **Step 3:** Commit the checklist rows (only when Joshua asks).

## Self-Review

- **Spec coverage:** D162 is Task 2, D163 is Task 1, D164 is Task 3; C40 and Q32 are spec-only; the phone rows are Task 4.
- **Types:** `wins` is `Record<PlayerId, number>` in the protocol, `readWins`, `RoomStore.wins`, the fixture and the overlay. `NameStyle.padding` and `charRatio` are named the same in Interfaces and Step 3.
- **Not done here:** no all-time tally, no scoreboard (D27, Phase 3), no change to `cardsLeft` storage.

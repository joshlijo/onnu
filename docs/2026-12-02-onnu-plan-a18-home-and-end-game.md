# Home menu and End game (A18) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A corner menu with Home on the lobby and table, and an End game action for the host that ends a game with no winner, the same way expiry does.

**Architecture:** The rules package's `expireGame` becomes `endWithoutWinner(state, reason)`. The server's `expireRoomGame` becomes `finishWithoutWinner(deps, reason)`, used by the alarm and by a new host-only `end-game` frame. The web app adds a `CornerMenu` (Home link, End game with a confirm panel) to the lobby and the table, and the result card names an ended game.

**Tech Stack:** TypeScript, Vitest (`@cloudflare/vitest-pool-workers` for the server, happy-dom for the web), React.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A18: D86, D87, D88 (and the revised D37 and D66).

## Global Constraints

- `packages/rules/src` stays pure (D29): no `Date`, `crypto`, timers or `console`. Rule changes start with a failing test whose `describe` names its D-number.
- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no default exports, files under about 200 lines, kebab-case file names.
- Every client frame is checked on the server with exact keys before it acts (security.md); a bad frame is `bad_message`.
- Words shown in the game live only in `apps/web/src/content/` (D51). Neutral words only.
- Flat only (D18): no gradients, glows or blurred shadows; hard flat lip shadows are fine.
- Test player ids are `"a"`, `"b"`, `"c"`; no personal words in tests.
- Done means `pnpm check` passes, with its output shown.

## Review Focus

1. A double tap or two hosts' tabs send `end-game` twice: the second gets `wrong_phase`, and there is still one results row. (Task 2, test "a second end-game is wrong_phase and records nothing".)
2. The 72-hour alarm, or a reminder alarm, fires after the game was ended: it changes nothing and records nothing. (Task 2, test "an alarm after end-game does nothing".)
3. A player who was disconnected when the host ended the game reconnects: their hello gets the finished state with `endReason` `ended`. (Task 2, test "a player who rejoins sees the ended game".)
4. Play again after an ended game deals a new one, because the claim was released. (Task 2, test "rematch after end-game deals a new game".)
5. A non-host, or anyone in the lobby, never sees End game, and Cancel never sends a frame. (Task 3, corner menu and table tests.)

---

### Task 1: One ending with no winner in the rules (D88)

**Files:**
- Rename: `packages/rules/src/expire.ts` to `packages/rules/src/end-without-winner.ts`
- Rename: `packages/rules/test/expire.test.ts` to `packages/rules/test/end-without-winner.test.ts`
- Modify: `packages/rules/src/state.ts:11-13` (`EndReason`), `packages/rules/src/parse-state.ts:89`, `packages/rules/src/index.ts:18`
- Modify: `apps/server/src/room-timers.ts` (the one caller, `expireGame(game)` becomes `endWithoutWinner(game, "expired")`)

**Interfaces:**
- Produces: `type EndReason = "won" | "dead" | "expired" | "ended"`; `type NoWinnerReason = "expired" | "ended"` (exported from `@onnu/rules`); `endWithoutWinner(state: GameState, reason: NoWinnerReason): GameState`.

- [ ] **Step 1: Rename the test file and change its tests to the new name.** Its `describe` becomes `"D66 D87 D88 ending with no winner"`. Every `expireGame(x)` becomes `endWithoutWinner(x, "expired")`, so the existing five cases keep guarding expiry. Add:

```ts
it("an ended game is finished with no winner and reason ended", () => {
  const ended = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "ended")
  expect([ended.status, ended.winner, ended.endReason]).toEqual(["finished", null, "ended"])
})

it("parseGameState accepts ended, and both views carry it", () => {
  const ended = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "ended")
  expect(parseGameState(JSON.parse(JSON.stringify(ended)))).toEqual(ended)
  expect(toPlayerView(ended, "a")?.endReason).toBe("ended")
  expect(toSpectatorView(ended)?.endReason).toBe("ended")
})
```

- [ ] **Step 2: Run it and see it fail.** `pnpm --filter @onnu/rules exec vitest run test/end-without-winner.test.ts`. Expected: FAIL, cannot find `../src/end-without-winner`.
- [ ] **Step 3: Implement.** Rename the file; `endWithoutWinner(state, reason)` is `expireGame` with `draft.endReason = reason`. Add `"ended"` to `EndReason` (update the comment above it to name D87) and to `parseEndReason`. Export `endWithoutWinner` and `NoWinnerReason` from `index.ts` in place of `expireGame`. Update the server caller.
- [ ] **Step 4: Run the rules and server tests.** `pnpm --filter @onnu/rules test` and `pnpm --filter @onnu/server test`. Expected: all pass, including `room-timers.test.ts`'s expiry case.

### Task 2: The host ends a game on the server (D87, D88)

**Files:**
- Modify: `packages/protocol/src/client-frames.ts` (add `| { type: "end-game" }`)
- Modify: `apps/server/src/client-frames.ts` (accept `end-game` with exact keys, beside `start` and `rematch`)
- Modify: `apps/server/src/room-timers.ts` (`expireRoomGame` becomes `finishWithoutWinner`)
- Modify: `apps/server/src/room-lobby.ts` (add `endGame`), `apps/server/src/room.ts` (`act` gets `case "end-game"`)
- Create: `apps/server/test/room-end-game.test.ts`
- Modify: `apps/server/test/client-frames.test.ts`

**Interfaces:**
- Consumes: `endWithoutWinner`, `NoWinnerReason` (Task 1).
- Produces: client frame `{ type: "end-game" }`; `finishWithoutWinner(deps: RoomDeps, reason: NoWinnerReason): Promise<void>`; `endGame(deps: RoomDeps, playerId: PlayerId): Promise<ActionError | null>`.

- [ ] **Step 1: Write the failing tests.** In `client-frames.test.ts`: `{"type":"end-game"}` parses to `{ type: "end-game" }`; `{"type":"end-game","now":true}` is null. In `room-end-game.test.ts`, `describe("D87 the host ends a game")`, using the helpers in `test/socket.ts` (`createPlayer`, `createRoom`, `seedRoom`, `joinRoom`, `roomStub`) to deal a two-seat game with host `a`:
  - "the host ends the game: both seats get a finished state with reason ended": after `{ type: "end-game" }` from `a`, each socket's next `state` has `view.status` `finished`, `view.winner` null, `view.endReason` `ended`, and the next `room` has `phase` `finished`.
  - "it records one results row with reason ended": `SELECT end_reason FROM results` is `[{ end_reason: "ended" }]`.
  - "it stops the timers": `state.storage.getAlarm()` is null.
  - "a non-host gets not_host and the game goes on": `b` sends it; `b` gets an error frame with code `not_host`; room phase is still `playing`.
  - "in the lobby it is wrong_phase": the host sends it before Start; the error code is `wrong_phase`.
  - "a second end-game is wrong_phase and records nothing": two sends; the second gets `wrong_phase`; still one results row.
  - "an alarm after end-game does nothing": `runDurableObjectAlarm` after the end; still one results row; no new `state`.
  - "a player who rejoins sees the ended game": `b` closes, the host ends, `b` joins again; its `state` has `endReason` `ended`.
  - "rematch after end-game deals a new game": `{ type: "rematch" }` from `b`; the next `state` has `status` `playing`.
- [ ] **Step 2: Run and see them fail.** `pnpm --filter @onnu/server exec vitest run test/room-end-game.test.ts test/client-frames.test.ts`. Expected: the parse case fails (null), and the room cases get `bad_message`.
- [ ] **Step 3: Implement.** Add the frame type and the parser case. Rename `expireRoomGame` to `finishWithoutWinner(deps, reason)` and pass `reason` to `endWithoutWinner`; the alarm calls it with `"expired"`. `endGame` checks, in order: no room, `room_not_found`; not the host, `not_host`; phase not `playing`, `wrong_phase`; then `await finishWithoutWinner(deps, "ended")` and returns null. Wrap the work in `deps.ctx.blockConcurrencyWhile` as `runAlarm` does, so an alarm cannot interleave. `act` gets `case "end-game": return endGame(this.deps(), playerId)`.
- [ ] **Step 4: Run the server tests.** `pnpm --filter @onnu/server test`. Expected: all pass.
- [ ] **Step 5: Commit C1 when Joshua asks.** Spec A18, this plan, Tasks 1 and 2: `feat: the host can end a game; one ending with no winner; spec amendment A18`.

### Task 3: The corner menu, the confirm panel and the ended result (D86, D87)

**Files:**
- Create: `apps/web/src/ui/corner-menu.tsx`, `apps/web/src/ui/corner-menu.css`
- Modify: `apps/web/src/content/words.ts` (new keys below)
- Modify: `apps/web/src/route.ts` (export `HOME_PATH = "/"` beside `LINK_PATH`), and drop the three local copies in `app.tsx:18`, `use-link-arrival.ts:7` and `screens/room-status-screen.tsx:6` in favour of it
- Modify: `apps/web/src/table/table-screen.tsx`, `apps/web/src/screens/lobby-screen.tsx`, `apps/web/src/table/result-overlay.tsx:33`
- Create: `apps/web/test/corner-menu.test.tsx`
- Modify: `apps/web/test/table-screen.test.tsx`, `apps/web/test/lobby-screen.test.tsx`, `apps/web/test/result-overlay.test.tsx`

**Interfaces:**
- Consumes: client frame `{ type: "end-game" }` (Task 2); `EndReason` `"ended"` (Task 1).
- Produces: `CornerMenu({ canEnd, onEnd }: { canEnd: boolean; onEnd: () => void }): ReactNode`.

Words (exact, in `WORDS`): `menu: "Menu"`, `home: "Home"`, `endGame: "End game"`, `endGameQuestion: "End this game for everyone?"`, `endGameNote: "Nobody wins. You can play again straight after."`, `cancel: "Cancel"`, `ended: "Game ended"`.

- [ ] **Step 1: Write the failing tests.** `corner-menu.test.tsx`, `describe("D86 the corner menu")`:
  - "closed, it shows only the menu button": a button named `WORDS.menu`; no Home link.
  - "open, it shows Home linking to /": after a click, a link named `WORDS.home` with `href` `/`.
  - "End game shows only when canEnd": absent with `canEnd={false}`, present with `true`.
  - "End game asks first, and Cancel sends nothing": click End game; `WORDS.endGameQuestion` shows; Cancel hides it; `onEnd` was never called.
  - "confirming calls onEnd once": End game, then the panel's End game button; `onEnd` called once; the panel closes.
  In `table-screen.test.tsx`: the host sees End game in the menu while `room.phase` is `playing`; a non-host does not; the host does not once `phase` is `finished`; confirming sends `{ type: "end-game" }`. In `lobby-screen.test.tsx`: the menu has Home and no End game. In `result-overlay.test.tsx`: an `ended` game shows `WORDS.ended` and Play again.
- [ ] **Step 2: Run and see them fail.** `pnpm --filter @onnu/web exec vitest run test/corner-menu.test.tsx test/table-screen.test.tsx test/lobby-screen.test.tsx test/result-overlay.test.tsx`. Expected: cannot find `../src/ui/corner-menu`, and the new table, lobby and result cases fail.
- [ ] **Step 3: Implement.** `CornerMenu` keeps `open` and `confirming` in `useState`. Closed: one round flat button, top left, `aria-expanded`. Open: a flat list with `RouteLink` to `HOME_PATH` and, when `canEnd`, an End game button. The confirm panel reuses the colour picker's flat panel look (D57): the question, the note, Cancel, and an End game button that calls `onEnd`. The table passes `canEnd={room.hostId === me.id && room.phase === "playing"}` and sends `{ type: "end-game" }`; the lobby passes `canEnd={false}`. The menu sits above the scene and the result card, so Home is reachable after a game ends. The result overlay's line becomes the expired or ended words by `endReason`.
- [ ] **Step 4: Run the web tests, then everything.** `pnpm --filter @onnu/web test`, then `pnpm check` from the root. Expected: all pass; paste the output.
- [ ] **Step 5: Look at it.** `pnpm e2e` still passes (the two-browser game is unchanged). Take Playwright screenshots of the phone-sized table with the menu closed, open and confirming, and compare them with the A18 mockups.
- [ ] **Step 6: Commit C2 when Joshua asks.** `feat(web): corner menu with Home and End game`.

# A49: Forced Cards, Wild Kovam and Four Unmaiya? Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Forced cards wait for a tap or show a notice, Kovam becomes a wild that throws one card, Unmaiya? has four copies, and a winning wild asks no colour.

**Architecture:** `GameState` gains a waiting take and a list of notices; two new moves (`take`, `ok`) clear them. The server passes them through its views, events and turn ping. The web adds a Take button, a notice and a throw pop-up.

**Tech Stack:** TypeScript, Vitest, React, Cloudflare Durable Objects, Playwright. No new dependency.

**Spec:** `docs/2026-11-27-onnu-design.md`, section "Forced cards, a stronger Kovam and Unmaiya? (A49)", D197–D211.

## Global Constraints

- Branch `feat/a49-forced-draws-kovam`. Never `main`.
- Commit only when Joshua says yes, one commit per part (three parts). No `Co-Authored-By` or "Generated with" lines. Joshua pushes and deploys.
- A task is done only when `pnpm check` passes; show the output.
- No `any`, no `as` casts (`as const` is fine), no `!`. Files under about 200 lines.
- `packages/rules/src` stays pure (D29). Illegal moves return a `RuleErrorCode`.
- A held card's id is in no view, event or ping until it is taken (D209).
- On-screen card and moment words live in `apps/web/src/content/`.
- Deck: 120 with signature cards, 108 without (D207).
- TDD: write the test, see it fail, then write the code.

## Review Focus

1. A game saved before the deploy, with a coloured Kovam in a hand or on top of the pile: it loads and plays on (Task 1).
2. An app left open across the deploy plays Kovam with no `throwId`: refused with `throw_required`, nothing changes (Task 4).
3. Take tapped twice, or a reload while a take waits: the second tap is refused with `nothing_to_take`; the Take button is rebuilt from the view alone (Tasks 3, 6).
4. Both piles empty when a take is tapped: the take clears and the game goes on (Task 3).
5. The host ends the game, or it expires, while a thrown card is held: the card goes to its target's hand and the saved game still loads (Task 4).

## File map

| File | Responsibility |
|---|---|
| `packages/rules/src/legacy-state.ts` (new) | upgrade a saved game from before A49 or A37 |
| `packages/rules/src/forced-take.ts` (new) | make, deliver and clear waiting takes; add notices |
| `packages/rules/src/parse-forced.ts` (new) | parse `take` and `notices` from storage |
| `packages/rules/src/moves/take-cards.ts`, `moves/ok-notice.ts` (new) | the two new moves |
| `apps/web/src/table/play-steps.ts` (new) | pure: does this play need a colour, a throw |
| `apps/web/src/table/forced-pill.tsx`, `notice-card.tsx`, `throw-picker.tsx` (new) | the three new pieces of table UI |

---

## Part A: rules and server (one commit)

### Task 1: Kovam is a wild, four Unmaiya?, old games load (D203, D207, D210)

**Files:**
- Modify: `packages/rules/src/cards.ts`, `deck.ts`, `constants.ts`, `parse-state.ts`
- Create: `packages/rules/src/legacy-state.ts`
- Modify (compile): `apps/web/src/table/sort-hand.ts`, `apps/web/src/screens/card-album-screen.tsx`, `apps/web/src/content/profile.ts`, `apps/web/e2e/play-turn.ts`
- Test: `packages/rules/test/deck.test.ts`, `kovam.test.ts`, `winning.test.ts`, new `legacy-state.test.ts`, `apps/web/test/sort-hand.test.ts`, `card.test.tsx`

**Interfaces:**
- Produces: `ColouredPowerKind = "poda" | "thirumbu" | "konjo"`; `WildKind` includes `"kovam"`; card ids `kovam-1`…`kovam-4`, `unmaiya-1`…`unmaiya-4`; `upgradeSaved(saved: unknown): unknown`.

- [ ] **Step 1: Failing tests**

In `deck.test.ts`: `expect(FULL_DECK_SIZE).toBe(120)`, `CLASSIC_DECK_SIZE` 108, and the ids of kind `kovam` are exactly `["kovam-1","kovam-2","kovam-3","kovam-4"]`, none with a `colour` key; four of kind `unmaiya`.

`legacy-state.test.ts`:

```ts
const oldKovam = (colour: string) => ({ id: `${colour}-kovam-1`, kind: "kovam", colour })

it("reads the four coloured Kovams as the four wild ones", () => {
  const saved = JSON.parse(JSON.stringify(stateWith({ hands: { a: ["red-1-1"], b: ["red-2-1"] }, top: "red-7-1", drawPile: [] })))
  saved.players[0].hand = [oldKovam("red"), oldKovam("yellow")]
  saved.drawPile = [oldKovam("green")]
  saved.discardPile = [oldKovam("blue")]
  const loaded = parseGameState(saved)
  expect(loaded?.players[0]?.hand.map((card) => card.id)).toEqual(["kovam-1", "kovam-2"])
  expect(loaded?.drawPile.map((card) => card.id)).toEqual(["kovam-3"])
  expect(loaded?.discardPile.map((card) => card.id)).toEqual(["kovam-4"])
})
```

In `kovam.test.ts`: replace `red-kovam-1` with `kovam-1`, play it with a colour, and add: it goes on a `blue-7-1` top with colour `"green"` and sets `activeColour` to `"green"`; without a colour it is refused with `colour_required`; it is still refused on a stack and when silenced.

- [ ] **Step 2:** Run `pnpm --filter @onnu/rules test`. Expected: FAIL on deck size and `kovam-1` unknown.
- [ ] **Step 3: Implement.** Move `kovam` from `COLOURED_POWER_COPIES` to `WILD_COPIES` (4), set `unmaiya` to 4, `FULL_DECK_SIZE = 120`. `upgradeSaved` maps `<colour>-kovam-1` to `kovam-<index of colour in COLOURS + 1>` in every hand, `drawPile` and `discardPile`, and takes over the missing-`neraiyaBluff` default from `parse-state.ts`. Input that is not the expected shape passes through unchanged for the parser to refuse.
- [ ] **Step 4:** Web: add `kovam: 4` to `WILD_ORDER` and remove it from `POWER_ORDER`; in the album make Kovam `{ id: "album-kovam", kind: "kovam" }`, listed with the wilds, and fix the comment; `CARD_LINES.kovam = "Throw a card at them; next turn they play numbers only"`; add `"kovam-"` to `WILD_PREFIXES`.
- [ ] **Step 5:** Run `pnpm check`. Expected: PASS.

### Task 2: A winning wild needs no colour (D208)

**Files:** Modify `packages/rules/src/moves/play-card.ts`; test `packages/rules/test/winning.test.ts`.

- [ ] **Step 1: Failing tests:** for each of `rainbow-da-1`, `neraiya-1`, `addi-venuma-1`, `kovam-1`, `unmaiya-1` as `a`'s only card with no stack, `play(state, "a", id)` is ok, `winner` is `"a"` and `activeColour` is unchanged. With two cards it is `colour_required`. `unmaiya-1` as the only card facing a fresh Neraiya (`stack: {count: 4, from: "b", bounced: false}`, `neraiyaBluff: true`, top `neraiya-1`) with no colour is `colour_required`.
- [ ] **Step 2:** Run the file. Expected: FAIL with `colour_required`.
- [ ] **Step 3:** In `playCard`, when the card is wild, no colour was sent, the hand holds one card and it is not (`unmaiya` with `draft.stack !== null`), use `draft.activeColour`. A colour that is sent is still checked.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.

### Task 3: Forced cards wait for Take (D197, D199, D202)

**Files:**
- Create: `packages/rules/src/forced-take.ts`, `parse-forced.ts`, `moves/take-cards.ts`
- Modify: `state.ts`, `setup.ts`, `clone-state.ts`, `card-effects.ts`, `apply-move.ts`, `moves.ts`, `playable.ts`, `errors.ts`, `player-view.ts`, `spectator-view.ts`, `parse-state.ts`, `legacy-state.ts`, `index.ts`
- Modify: `packages/protocol/src/game-event.ts`, `apps/server/src/game-event.ts`, `apps/web/src/table/flights.ts`, `event-text.ts`
- Test: new `packages/rules/test/forced-take.test.ts`; update `addi-venuma.test.ts`, `stacking.test.ts`, `state-with.ts`, `apps/server/test/game-event.test.ts`, web fixtures in `apps/web/test/frames.ts`

**Interfaces:**
- Produces:

```ts
export type ForcedReason = "addi-venuma" | "konjo" | "neraiya" | "kovam"
export type WaitingTake = { playerId: PlayerId; reason: ForcedReason; count: number; held: Card[]; keepsTurn: boolean }
export type TakeView = Omit<WaitingTake, "held">
// GameState.take: WaitingTake | null
// PlayerView.take and SpectatorView.take: TakeView | null
// Move: | { type: "take"; playerId: PlayerId }
// RuleErrorCode: | "must_take" | "nothing_to_take"
// GameEvent: | { kind: "took"; by: PlayerId; reason: ForcedReason; count: number }
export function deliverTake(draft: GameState, rng: Rng): void // held cards, or `count` drawn; sets take to null
```

- [ ] **Step 1: Failing tests** in `forced-take.test.ts`:

```ts
const smacked = () =>
  ok(play(stateWith({ hands: { a: ["addi-venuma-1", "red-1-1", "red-2-1"], b: ["red-5-1", "blue-3-1"] }, top: "red-7-1" }), "a", "addi-venuma-1", "red"))

it("holds a smack until the target takes it, then leaves them their turn", () => {
  const state = smacked()
  expect(handOf(state, "b")).toHaveLength(2)
  expect(state.take).toEqual({ playerId: "b", reason: "addi-venuma", count: 1, held: [], keepsTurn: true })
  expect(playableCardIds(state, "b")).toEqual([])
  expect(play(state, "b", "red-5-1")).toEqual({ ok: false, error: "must_take" })
  expect(apply(state, { type: "draw", playerId: "b" })).toEqual({ ok: false, error: "must_take" })
  const taken = ok(apply(state, { type: "take", playerId: "b" }))
  expect(handOf(taken, "b")).toHaveLength(3)
  expect(taken.turn).toBe("b")
  expect(taken.take).toBeNull()
  expect(apply(taken, { type: "take", playerId: "b" })).toEqual({ ok: false, error: "nothing_to_take" })
})
```

Further cases, each one `it`:
- stacking off, Konjo: `take` is `{reason: "konjo", count: 2, keepsTurn: false}`; after `take`, the hand grows by 2 and `turn` is `"a"` (two players). Same for Neraiya with 4.
- a winning Addi venuma, and a winning Konjo with stacking off: `status` finished, `take` null, `b`'s hand already grown.
- an Onnu window of `a` (smack leaves `a` on one card) is still open after `b` takes a smack, and `catch` then works; after a `keepsTurn: false` take it is closed.
- `drawPile: []` with only the top card discarded: `take` is ok, `take` null, hand unchanged.
- `toPlayerView` for both seats and `toSpectatorView` carry `take` without a `held` key.
- `parseGameState(JSON.parse(JSON.stringify(smacked())))` equals it; a saved game with no `take` key loads with `take: null`.

- [ ] **Step 2:** Run the file. Expected: FAIL (`take` undefined).
- [ ] **Step 3: Implement.** `applyAddiVenuma` and the stacking-off branch of `applyDrawCard` set `draft.take` instead of calling `drawCards`, then `endTurn(draft, next)`. `finishGame` calls `deliverTake`. In `apply-move.ts`: any turn move other than `take` returns `must_take` while `draft.take !== null`; the Onnu window is not cleared for a `take` whose `keepsTurn` is true; `countEmptyDraws` is skipped for `take`. `playBlocker` returns `must_take` first. `cloneState` copies `take` and its `held`. `parse-forced.ts` parses `take` with exact keys, running `held` through the same `CardChecker` as hands; `upgradeSaved` defaults it to null. `allIds` in `state-with.ts` includes `take.held`.
- [ ] **Step 4:** Server `eventFor` returns `{ kind: "took", by, reason: before.take.reason, count: gained(before, after, by) }`. Web `flightsFor` treats `took` like `took-stack`; `eventText` reads `"<who> took <count>"`.
- [ ] **Step 5:** Run `pnpm check`. Expected: PASS.

### Task 4: Kovam throws one card (D204, D205)

**Files:** Modify `moves.ts`, `moves/play-card.ts`, `card-effects.ts`, `forced-take.ts`, `errors.ts`, `end-without-winner.ts`, `apps/server/src/client-frames.ts`; test `kovam.test.ts`, `end-without-winner.test.ts`, `apps/server/test/client-frames.test.ts`.

**Interfaces:**
- Consumes: `WaitingTake` from Task 3.
- Produces: play move field `throwId?: CardId`; errors `"throw_required"`, `"throw_not_allowed"`, `"bad_throw"`. A throw is required exactly when the hand, without the Kovam, holds two or more cards.

- [ ] **Step 1: Failing tests.** With `a: ["kovam-1","red-1-1","red-2-1"]`:
  - no `throwId` → `throw_required`, state unchanged.
  - `throwId: "kovam-1"` or a card of `b`'s → `bad_throw`.
  - `throwId: "red-1-1"` → `a` holds `["red-2-1"]`, `take` is `{playerId: "b", reason: "kovam", count: 1, keepsTurn: true}` with `held` ids `["red-1-1"]`, `silenced` `"b"`.
  - after `take`, `b` holds `red-1-1`, may play it (a number), and may not play a Poda.
  - the same play with `call: true` is ok and `onnu` is `{playerId: "a", called: true}`.
  - with `a: ["kovam-1","red-1-1"]`: ok with no `throwId`, no take; with one → `throw_not_allowed`. With `a: ["kovam-1"]`: wins, no take.
  - `throwId` on any other card → `throw_not_allowed`.
  - `JSON.stringify` of `toPlayerView(state,"b")`, `toPlayerView(state,"a")` and `toSpectatorView(state)` do not contain `"red-1-1"`.
  - `endWithoutWinner(state, "ended")` puts `red-1-1` in `b`'s hand, `take` null, and the result passes `parseGameState`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Add `throwId` to `PLAY_KEYS` (a string when present) and `parseMove`, and copy it in the server's `toIntent`. Validate in `playCard` before the hand is changed. `applyCardEffect` takes the thrown card's id and, for Kovam, moves it into `take.held`.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.

### Task 5: Notices, and the ping says what hit you (D198, D201)

**Files:**
- Create: `packages/rules/src/moves/ok-notice.ts`
- Modify: rules `state.ts`, `forced-take.ts`, `parse-forced.ts`, `legacy-state.ts`, `clone-state.ts`, `player-view.ts`, `spectator-view.ts`, `moves.ts`, `apply-move.ts`, `errors.ts`, `moves/onnu-calls.ts`, `card-effects.ts`, `end-without-winner.ts`
- Modify: `packages/protocol/src/ping.ts`, `apps/server/src/room-timers.ts`, `game-event.ts`, `apps/web/src/sw/read-ping.ts`, `notification.ts`, `apps/web/src/content/pings.ts`
- Test: new `packages/rules/test/notices.test.ts`; `apps/server/test/room-timers.test.ts`; `apps/web/test/read-ping.test.ts`, `notification.test.ts`

**Interfaces:**
- Produces:

```ts
export type NoticeReason = "caught" | "bluff-caught" | "honest-call"
export type Notice = { playerId: PlayerId; reason: NoticeReason; count: number }
export type NoticeView = Omit<Notice, "playerId">
// GameState.notices: Notice[]      PlayerView.notices: NoticeView[] (own only)
// Move: | { type: "ok"; playerId: PlayerId }   RuleErrorCode: | "no_notice"
// PingPayload.take: { reason: ForcedReason; count: number } | null
```

- [ ] **Step 1: Failing tests.** Rules: a catch gives the target `{reason: "caught", count: 4}`; a caught bluff gives the Neraiya player `{reason: "bluff-caught", count: 4}`; an honest call gives the caller `{reason: "honest-call", count: 8}`; `ok` removes only the first of two and works out of turn; `ok` with none → `no_notice`; a winning caught bluff leaves `notices` empty; `b`'s notice is not in `a`'s view and the spectator view has no `notices` key. Server: a turn ping to a player whose take is waiting carries `take: {reason: "kovam", count: 1}`, every other ping `take: null`. Web: `notificationFor` with that payload has body `"Kovam! You have 1 card to take"`; `readPing` refuses a bad `take`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Add a notice only when at least one card was drawn. `ok` is handled beside `call-onnu` (not a turn move). `eventFor` returns null for `ok`. In `sendPing`, set `take` from the stored game when the ping is a turn ping for `game.take.playerId`, so a ping held through quiet hours needs no new timer fact. `pings.ts` gains `forced: (card, count) => ...` and the four card names.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.
- [ ] **Step 5:** Ask Joshua to commit Part A: `feat(rules): forced cards wait, Kovam throws, four Unmaiya? (A49)`.

---

## Part B: the table (one commit)

**Before Task 7:** draw the OK notice and the wild Kovam card face with the real components and get Joshua's pick by multiple choice (Q36). Write the answer into the spec.

### Task 6: Take button, pill and "has to take" (D197, D200)

**Files:** Create `apps/web/src/table/forced-pill.tsx`; modify `table-actions.ts`, `action-bar.tsx`, `table-screen.tsx`, `event-text.ts`, `table.css`, `content/words.ts`; test `table-actions.test.ts`, new `table-forced.test.tsx`, `event-text.test.ts`.

**Interfaces:** `TableActions.canTake: boolean`; `<ForcedPill take={TakeView} />` with `data-testid="forced-pill"`; button `data-testid="take"`; words `forcedPill: (card: string, count: number) => string` giving `"Addi venuma! Take 1 card"` (plural "cards"), `hasToTake: (name: string, count: number) => string` giving `"Anu has to take 2"`.

- [ ] **Step 1: Failing tests:** with `take` for me: pill text, a button "Take 1" that sends `{type:"move", move:{type:"take"}}`, no Draw button, every hand card disabled. With `take` for another seat: no pill, a status chip "Player B has to take 1". A spectator sees the chip. A first render from a frame with `event: null` shows the button.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement to the approved look (peach pill above "Your turn", large yellow button where Draw sits; D197). `canDraw` is false while a take waits.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.

### Task 7: The OK notice (D198)

**Files:** Create `apps/web/src/table/notice-card.tsx`; modify `table-screen.tsx`, `table.css`, `content/words.ts`; test new `table-notice.test.tsx`.

**Interfaces:** `<NoticeCard notice={NoticeView} locked={boolean} onOk={() => void} />`, `data-testid="notice"`, button `data-testid="notice-ok"`. Words per reason: caught `"You were caught! You took N"`, bluff-caught `"Your bluff was caught! You took N"`, honest-call `"It was honest! You took N"`.

- [ ] **Step 1: Failing tests:** shows the first notice only; OK sends `{type:"move", move:{type:"ok"}}`; shows from a frame with `event: null`; nothing when `notices` is empty.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement to the look picked in Q36.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.

### Task 8: Throw pop-up and no colour on a winning wild (D206, D208)

**Files:** Create `apps/web/src/table/play-steps.ts`, `throw-picker.tsx`; modify `table-screen.tsx` (move `SeatControls` to `seat-controls.tsx`, the file is over 200 lines), `hand.css`; test new `play-steps.test.ts`, `table-throw.test.tsx`.

**Interfaces:**

```ts
export function needsColour(card: Card, view: PlayerView): boolean // wild, and not (hand of 1 && !(unmaiya && view.stack !== null))
export function needsThrow(card: Card, view: PlayerView): boolean  // kovam && view.hand.length >= 3
// <ThrowPicker cards={Card[]} canCall={boolean} locked={boolean}
//   onThrow={(throwId: CardId, call: boolean) => void} onCancel={() => void} />
// data-testid="throw-picker", "throw-confirm", "throw-cancel", "throw-call"
```

- [ ] **Step 1: Failing tests:** `needsColour` and `needsThrow` for each row of D204, D208. Table: tap Kovam, pick red, the picker lists every other card; "Throw" is disabled until one is tapped; tapping another moves the choice; confirm sends `{type:"play", cardId:"kovam-1", colour:"red", throwId}`. Cancel sends nothing. The Onnu! toggle shows only with a hand of 3 and sends `call: true`. With a hand of 2 there is no picker. A last wild sends a play with no colour and shows no colour picker.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement to `docs/mockups/table/kovam-throw.png` (B): a shaded back, cards four to a row at full face, the chosen one outlined and lifted, the pop-up scrolling if taller than the screen. `canCall` is `view.hand.length === 3`.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.
- [ ] **Step 5:** Ask Joshua to commit Part B: `feat(web): take button, notices and the Kovam throw (A49)`.

---

## Part C: end to end (one commit)

### Task 9: Two-browser game, screenshots, checklist (D211)

**Files:** Modify `apps/web/e2e/play-turn.ts`, `docs/2026-11-27-onnu-phone-checklist.md`, `AGENTS.md` only if a command changes.

- [ ] **Step 1:** `playTurn` taps `notice-ok` if present, then `take` before looking for a card, and picks the first card in `throw-picker` when it opens.
- [ ] **Step 2:** Run `pnpm e2e`. Expected: PASS.
- [ ] **Step 3:** Screenshot the real components at 360 × 740: take waiting, notice, throw pop-up with 15 cards, the new Kovam card. Check by eye that nothing touches, then show Joshua.
- [ ] **Step 4:** Add phone rows: a smack waits and is taken; a Kovam throw both ways; a notice after being away; the Kovam ping; an old open game after the deploy.
- [ ] **Step 5:** Run `pnpm check`. Show the output. Ask Joshua to commit Part C: `test: A49 end to end and phone rows`.

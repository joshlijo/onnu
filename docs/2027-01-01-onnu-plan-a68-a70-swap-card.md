# Maathu, the swap-hands card: implementation plan (A68, A70)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the swap-hands card, Maathu: four wild copies in the deck; you name a colour, then trade whole hands with a player you choose; a "Swap with?" list for three or more players; two bundles of backs fly between the seats.

**Architecture:** The rules engine gains a `swap` card kind and an optional `swapWith` on the play move, validated by a new `swap.ts` beside `forced-take.ts` (the Kovam throw's pattern). The server emits a new `swapped` event that carries counts, never a hand card. The web adds the Maathu face and mask corner, the event line and flights, and a `SwapPicker` in the Kovam throw picker's box.

**Tech Stack:** TypeScript, Vitest, React, Cloudflare Workers and Durable Objects, pnpm workspaces.

**Spec:** `docs/2026-11-27-onnu-design.md`: A68 (D256 to D262; D256 already shipped in A69) and A70 (D269 to D275). Drawings: `docs/mockups/cards/swap-round-6.html`, row G1, column C; corner K6 in `swap-round-4.html`. Picker: `docs/mockups/table/swap-real/`.

## Global Constraints

- Branch `feat/a70-swap-card` from `main`, after the A70 docs commit. One commit per task. Commit only when Joshua says yes; no `Co-Authored-By` or "Generated with" lines.
- Every rule test's `describe` names its D-number. Player ids `"a"`, `"b"`, `"c"`. Seeded rng only.
- `packages/rules/src` stays pure (D29). Rule errors are returned codes, never throws.
- No `any`, no `as` casts (`as const` is fine), no `!`, no default exports, files under ~200 lines, named constants.
- The name "Maathu" and every new player-facing word live only in `apps/web/src/content/` (D156, D271).
- Flat only (D18): no glows, gradients or blur.
- No new `GameState` field (D261). A game dealt from the 120-card deck must still load and play (D259).
- No card id from a hand ever reaches another client (`security.md`).
- Done means `pnpm check` passes, output pasted.

## Review Focus

1. A swap into a larger hand with the D118 toggle armed must not be refused: the web sends `call` with a swap only when the chosen player holds one card (Task 4).
2. A swap played as the last card wins as a plain wild with no colour and no swap, even though `swapWith` is then refused (Tasks 2 and 4).
3. The picker must not offer a player who left the seat list; the server judges anyway, but the list reads only seated players from the view (Task 4).
4. A swap with a player on one card opens the Onnu! window for the mover only; the old window, if any, is already cleared by `applyMove` (Task 2).
5. For the two players in the trade, the new hand arrives like a draw (hidden until its backs land, D116), and the old hand does not flash first (Task 3).

---

### Task 1: Maathu exists (kind, deck and card art)

Why art comes with the kind: adding `"swap"` to `WildKind` breaks every exhaustive `Record` over card kinds in the web (`FACES`, `POWER_NAME`, `CARD_LINES`, `SCALE`, `SYMBOL`, sort order), so `pnpm check` can only pass with the face in the same commit. Until Task 2 a swap plays as a plain wild.

**Files:**
- Modify: `packages/rules/src/cards.ts` (`WildKind` gains `"swap"`), `deck.ts` (`WILD_COPIES` gains `{ kind: "swap", copies: 4 }`; `SIGNATURE_KINDS` gains `"swap"`), `constants.ts` (`FULL_DECK_SIZE = 124`)
- Modify: `packages/rules/test/deck.test.ts`, `parse-state.test.ts`
- Create: `apps/web/src/cards/faces/maathu.tsx`
- Modify: `apps/web/src/cards/card.tsx`, `card-label.ts`, `corner-symbol.tsx`, `apps/web/src/content/words.ts`, `content/profile.ts`, `table/sort-hand.ts`, `screens/card-album-screen.tsx`
- Test: `apps/web/test/card.test.tsx`

**Interfaces:**
- Produces: card kind `"swap"`, ids `swap-1` to `swap-4`; `WORDS.maathuName = "Maathu"`; `MaathuFace({ ink, tint }: FaceProps)`.

- [ ] **Step 1: Write the failing rules tests** in `deck.test.ts`, `describe("D259 count and switch", ...)`:
  - `it("holds 124 cards with four swap cards")`: `buildDeck(DEFAULT_ROOM_RULES)` has length 124, and its `swap` ids are exactly `["swap-1", "swap-2", "swap-3", "swap-4"]`.
  - `it("drops the swap cards with the signature switch off")`: with `signatureCards: false` the deck is 108 with no `swap`.
  - Change the existing `expect(FULL_DECK_SIZE).toBe(120)` to `124`. It is revised by D259, not weakened.
  - In `parse-state.test.ts`, `describe("D259 a game dealt before the swap card", ...)`, `it("loads and plays with no swap cards in it")`: build a state with `stateWith`, move `swap-1` to `swap-4` out of every pile (filter them from the draw pile), round-trip it through `JSON.stringify` and `parseGameState`, expect it to be non-null, then apply a legal play and expect `ok`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules exec vitest run test/deck.test.ts test/parse-state.test.ts`. Expect FAIL (length 120).
- [ ] **Step 3: Implement the rules changes** listed under Files. Update the D3, D11, D157 comment on `SIGNATURE_KINDS` to include D259.
- [ ] **Step 4: Write the failing web test** in `card.test.tsx`, `describe("D269 D270 D271 Maathu", ...)`:
  - `it("draws the bandit with the mask corner on both corners and its name")`: render `<Card card={{ id: "swap-1", kind: "swap" }} size="hand" />`; expect two `corner-symbol` elements, the name box text `WORDS.maathuName`, and the accessible label `"Maathu"`.
- [ ] **Step 5: Implement the art.**
  - `MaathuFace` in `faces/maathu.tsx`: port row G1, column C of `swap-round-6.html` (functions `bandit`, `sack`, `TONGUES[0]`, `TAILS[2]`; head at (44, 63), r 25, rotated -12 around its centre). Use `Head`, `lines`, `BLUSH`, `WHITE` from `face-parts.tsx`; name the colours (`TONGUE = "#ff8fa3"`, `SACK = "#efe3cf"`). Keep it under ~80 lines; split the sack into a local component if needed.
  - `corner-symbol.tsx`: `SYMBOL.swap` is the K6 mask from `swap-round-4.html` (filled band path plus two white eye ellipses, filled `var(--cink)`, not a line). Give it a `SCALE.swap` so it reads the same size as Unmaiya?'s eye by eye (start at 0.9, the same as Unmaiya?).
  - `card-label.ts`: `POWER_NAME.swap = WORDS.maathuName`. `words.ts`: `maathuName: "Maathu"`.
  - `profile.ts`: `CARD_LINES.swap = "Choose the colour; swap hands with a player"`.
  - `sort-hand.ts`: swap sorts with the wilds, after `unmaiya` (the next number).
  - `card-album-screen.tsx`: add `{ id: "album-swap", kind: "swap" }` after Unmaiya?; update the comment to "the six wilds".
- [ ] **Step 6: Run** `pnpm check`. Expect PASS (the simulation test now deals swap cards, played as plain wilds).
- [ ] **Step 7: Look** at the face in the card album with a temporary Playwright screenshot (port 8789, deleted afterwards), beside Unmaiya?, at hand size. Fix anything that differs from G1C.
- [ ] **Step 8: Commit** `feat(cards): add Maathu, four wild swap cards with the bandit face (A68, A70, D259, D269-D271)`.

### Task 2: The swap in the rules (D257, D258, D260, D261)

**Files:**
- Create: `packages/rules/src/swap.ts`
- Modify: `packages/rules/src/moves.ts`, `errors.ts`, `moves/play-card.ts`, `card-effects.ts`, `index.ts` (exports if needed)
- Modify: `packages/rules/test/legal-moves.ts` (the simulation learns `swapWith`)
- Modify: `apps/web/src/room/error-text.ts` (new codes need lines)
- Test: create `packages/rules/test/swap.test.ts`; modify `untrusted-moves.test.ts`

**Interfaces:**
- Consumes: kind `"swap"` (Task 1).
- Produces:
  - `Move` play variant gains `swapWith?: PlayerId`; `PLAY_KEYS` gains `"swapWith"`.
  - `RuleErrorCode` gains `"swap_target_required" | "swap_target_invalid"`.
  - `swapError(state: GameState, moverId: PlayerId, card: Card, hand: readonly Card[], swapWith: PlayerId | undefined): RuleErrorCode | null`. It is called with the hand **before** the card leaves. A swap "trades" when `card.kind === "swap" && hand.length >= 2`. Missing target while trading: `swap_target_required`. A target given when not trading (any other card, or a swap as the last card): `swap_target_invalid`. A target that is the mover or not seated: `swap_target_invalid`.
  - `applySwap(draft: GameState, moverId: PlayerId, swapWith: PlayerId | undefined): void` trades the two `hand` arrays when `swapWith` is set and the mover still holds cards, then `endTurn(draft, seatAfter(draft, moverId, 1))`.
  - `applyCardEffect(draft, playerId, card, rng, extras: PlayExtras = {})`, where `export type PlayExtras = { throwId?: CardId; swapWith?: PlayerId }` replaces the old `throwId?` parameter. The one caller is `play-card.ts`.
- [ ] **Step 1: Write the failing tests** in `swap.test.ts`. Hands use real ids, for example `a: ["swap-1", "red-1-1", "red-2-1"]`, `b: ["blue-5-1"]`, `c: ["green-3-1", "green-4-1", "green-6-1", "green-7-1"]`, top `"red-9-1"`.
  - `describe("D257 the swap-hands card")`:
    - `it("trades whole hands with the chosen player")`: a plays `swap-1`, `colour: "blue"`, `swapWith: "c"`. Then `handOf(a)` equals c's old hand, `handOf(c)` equals `["red-1-1", "red-2-1"]`, and b's hand is unchanged.
    - `it("sets the colour named before the trade")`: `activeColour` is `"blue"`.
    - `it("passes the turn to the seat after the mover, not the target")`: `turn` is `"b"`.
    - `it("needs a colour")`: no colour gives `colour_required`.
    - `it("asks for a target with two or more cards in hand")`: no `swapWith` gives `swap_target_required`.
    - `it("refuses yourself or a player who is not seated")`: `swapWith: "a"` and `swapWith: "z"` give `swap_target_invalid`.
    - `it("trades with the only other player in a two-player game")`: two seats, `swapWith: "b"` works.
  - `describe("D258 when it can be played")`:
    - `it("is refused against a stack")`: with stack `{ count: 2, from: "c", bounced: false }` and top a Konjo, expect `card_not_playable`.
    - `it("is refused while cards wait to be taken")`, `it("is refused under a Kovam silence")`, `it("is refused when it is not the drawn card")`: expect `must_take`, `silenced`, `only_drawn_card`.
    - `it("goes out as a plain wild with no colour as the last card and wins")`: a holds only `swap-1`, no colour, no `swapWith`; `status` is `"finished"`, `winner` is `"a"`, and c's hand is unchanged.
    - `it("refuses a target with the last card")`: `swapWith: "c"` gives `swap_target_invalid`.
  - `describe("D260 after the swap")`:
    - `it("opens the Onnu! window for the mover left on one card")`: swap with b (one card); `onnu` is `{ playerId: "a", called: false }`.
    - `it("accepts a call when the swap leaves one card")`: same with `call: true`; `onnu.called` is `true`.
    - `it("refuses a call when the swap leaves more than one card")`: swap with c plus `call: true` gives `call_needs_one_card`.
    - `it("gives the swapped-with player no window")`: a holds `["swap-1", "red-1-1"]`, c holds four; after the swap c holds one card and `onnu.playerId` is `"a"` or `null`, never `"c"`.
    - `it("never ends the game")`: after any accepted trade, `status` is `"playing"`.
  - `describe("D261 move shape")` in `untrusted-moves.test.ts`:
    - `hasMoveShape` accepts `swapWith: "c"` on a play; rejects `swapWith: 5`, `swapWith` on a `draw`, and an unknown key `swapTo`.
    - `parseMove` keeps `swapWith` and drops nothing else.
    - `it("refuses a target on any other card")`: a Rainbow da with `swapWith` gives `swap_target_invalid`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules exec vitest run test/swap.test.ts test/untrusted-moves.test.ts`. Expect FAIL.
- [ ] **Step 3: Implement.** In `play-card.ts`, call `swapError` right after `throwError` and pass `{ throwId: move.throwId, swapWith: move.swapWith }` to `applyCardEffect`. In `card-effects.ts`, add `case "swap": applySwap(draft, playerId, extras.swapWith)`. `applyCardEffect`'s existing end check then opens the window or finishes the game. In `moves.ts`, `hasMoveShape` checks `!("swapWith" in input) || typeof input.swapWith === "string"`, and `parseMove` copies it. In `legal-moves.ts`, a swap with two or more cards yields one move per other seated player (colour `"red"`); with one card, one move with no colour. In `error-text.ts`, add `swap_target_required: "Pick who to swap with"` and `swap_target_invalid: "You can't swap with them"`.
- [ ] **Step 4: Run** `pnpm --filter @onnu/rules test`, then `pnpm check`. Expect PASS, including the 300-seed simulation with swaps.
- [ ] **Step 5: Commit** `feat(rules): Maathu trades whole hands with a chosen player (A68, D257, D258, D260, D261)`.

### Task 3: The `swapped` event, its line and its flight (D261, D274)

**Files:**
- Modify: `packages/protocol/src/game-event.ts`, `apps/server/src/game-event.ts`, `apps/server/src/client-frames.ts`
- Modify: `apps/web/src/table/event-text.ts`, `flights.ts`, `crying.ts` (only if the switch needs it; a swap is chosen, so nobody cries)
- Test: `apps/server/test/game-event.test.ts`, `client-frames.test.ts`, `room-play.test.ts`; `apps/web/test/event-text.test.ts`, `flights.test.ts`

**Interfaces:**
- Consumes: `swapWith` on the play move (Task 2).
- Produces: `{ kind: "swapped"; by: PlayerId; target: PlayerId; card: Card; colour: Colour; byCount: number; targetCount: number; called: boolean }`. `card` is the public pile top, as in `played` and `challenged` (D261 revised by A70, Joshua, 1 Jan 2027). It is emitted when the top card is a swap and `move.swapWith` is set; a last-card swap stays a `played` event.
- [ ] **Step 1: Write the failing tests.**
  - Server `describe("D261 the swapped event")`: `eventFor` for an accepted swap gives the shape above with `byCount`/`targetCount` equal to the two new hand sizes; `JSON.stringify(event)` contains no id from either hand (check each hand id); a last-card swap gives `kind: "played"`.
  - `client-frames.test.ts`: a move frame with `swapWith` round-trips; with `swapWith: 3` it is `bad_message`.
  - `room-play.test.ts`, `describe("D261 D262 a swap at the table")`: three seats; after a swap each of the two players' next `state` frame shows their new hand, the third player's shows only counts, and a spectator's shows only counts.
  - Web `event-text.test.ts`, `describe("D274 the swap line")`: `"You swapped with Gus and picked Green"` (viewer is `by`), `"Fay swapped with you and picked Green"` (viewer is `target`), `"Fay swapped with Gus and picked Green"` (watcher). Add `" and called Onnu!"` when `called`, as `played` does.
  - Web `flights.test.ts`, `describe("D274 the trade flies")`: `flightsFor(swapped, viewer)` gives three flights in this order: the swap card from the mover's seat to the pile; `targetCount` backs from the mover's anchor to the target's; `byCount` backs from the target's anchor to the mover's. Anchors use `seatAnchor`, so the viewer's own side is `{ kind: "hand" }`.
- [ ] **Step 2: Run** the server and web test files above. Expect FAIL.
- [ ] **Step 3: Implement.** `swappedEvent(before, after, move)` in `apps/server/src/game-event.ts`, next to `challengeEvent`. `toIntent` copies `swapWith`. `eventText` gets a `"swapped"` case; `flightsFor` gets a `"swapped"` case built from `seatAnchor`; the new hand's arrival reuses the draw path (`new-cards.ts` sees every card as new, so D116 hides them until they land).
- [ ] **Step 4: Run** `pnpm check`. Expect PASS.
- [ ] **Step 5: Commit** `feat(server,web): a swapped event with counts only, its line and two crossing bundles (A68, A70, D261, D274)`.

### Task 4: Playing Maathu at the table (D272, D273)

**Files:**
- Create: `apps/web/src/table/swap-picker.tsx`
- Modify: `apps/web/src/table/play-steps.ts`, `seat-controls.tsx`, `table-actions.ts`, `apps/web/src/content/words.ts`, `apps/web/src/table/hand.css` only if the rows need a rule (reuse `.picker.thrower` and `.button`)
- Test: `apps/web/test/play-steps.test.ts`; create `apps/web/test/table-swap.test.tsx`, modelled on `table-throw.test.tsx`

**Interfaces:**
- Consumes: `MoveIntent` play with `swapWith` (Task 3, via `Move`).
- Produces:
  - `swapTargets(view: PlayerView): PlayerView["players"]`: the other players in `opponentsClockwise` order (D252).
  - `needsSwapTarget(card: Card, view: PlayerView): boolean`: swap and `view.hand.length >= 2` and three or more players.
  - `soleSwapTarget(card: Card, view: PlayerView): PlayerId | null`: the other player when the card is a swap, the hand holds two or more cards and there are exactly two players; otherwise null.
  - `SwapPicker({ players, seats, canCall, locked, onSwap(target: PlayerId, call: boolean), onCancel })`, in the `.picker.thrower` box with `WORDS.swapHeading = "Swap with?"`; one button per player (avatar, name, count badge), the Onnu! toggle (`WORDS.callLastCard`) only when `canCall`, and Cancel.
  - `tableActions().canArmCall` is also true when there are two players, a playable swap is in hand and the other player holds one card (D273).
- [ ] **Step 1: Write the failing tests.**
  - `play-steps.test.ts`, `describe("D272 whom to swap with")`: `swapTargets` follows D252 order and excludes me; `needsSwapTarget` is false for two players, false for a last card, true for three players; `soleSwapTarget` gives the other player in a two-player game and null otherwise.
  - `table-swap.test.tsx`, `describe("D272 D273 playing Maathu")`:
    - `it("asks the colour, then lists the other players in clockwise order")` (three or four seats).
    - `it("sends the colour and the player tapped")`: frame `{ type: "play", cardId: "swap-1", colour: "green", swapWith: "c" }`.
    - `it("takes back the whole play on Cancel")`: no frame sent.
    - `it("trades at once with two players, naming the other player")`: after the colour, the frame has `swapWith: "b"` and no list shows.
    - `it("asks nothing for a last-card swap")`: the frame is `{ type: "play", cardId: "swap-1" }`.
    - `it("shows the Onnu! toggle only when another player holds one card")`.
    - `it("sends the call only with a one-card pick")`: armed, tap a one-card player gives `call: true`; armed, tap a five-card player gives no `call`.
    - `it("drops an armed D118 call on a swap into a bigger hand")`: two cards in hand with the action-bar toggle armed, swap with a player on three cards; the frame has no `call`.
    - `it("shows the action-bar toggle in a two-player game when the other player holds one card")`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/play-steps.test.ts test/table-swap.test.tsx`. Expect FAIL.
- [ ] **Step 3: Implement.** In `seat-controls.tsx`, `pickColour` goes to the throw picker, the swap picker, or `play` with `soleSwapTarget`. `play()` gains `swapWith`, and for a swap it sends `call` only when the target's `cardCount` is 1, so an armed D118 call never refuses a swap. If `seat-controls.tsx` passes ~200 lines, move the picker state and `pickColour`/`play` into a `use-play-flow.ts` hook; do not change behaviour.
- [ ] **Step 4: Run** `pnpm check`. Expect PASS.
- [ ] **Step 5: Look** at the list on the real table with a temporary Playwright spec (port 8789, four players, 360x740; deleted afterwards) and compare it with `docs/mockups/table/swap-real/p2-list.png`.
- [ ] **Step 6: Commit** `feat(web): pick whom to swap with, with the Onnu! toggle (A70, D272, D273)`.

### Task 5: Close out

- [ ] **Step 1:** Mark A68 and A70 built in the spec's amendment table; add the handoff note; commit or delete the untracked handoff notes as Joshua decides.
- [ ] **Step 2:** Run `pnpm check` and paste the output. Ask Joshua to run `pnpm e2e` (the two-player game now deals swaps; `play-turn.ts`'s `answerPickers` already answers the colour picker, and two players get no list).
- [ ] **Step 3:** Whole-branch review, then Joshua's yes for the PR, merge and deploy. Live data holds both real profiles: never wipe the Worker. After the deploy Joshua plays, for Q50.

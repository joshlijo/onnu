# Unmaiya?, the bluff-catcher card (A37) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fifth signature card, Unmaiya?: a wild that only the player a fresh Neraiya lands on may play, which punishes either a Neraiya played while another card was legal (bluff) or a wrong accusation (honest).

**Architecture:** Rules first. `GameState` gets one stored yes or no, `neraiyaBluff`, set once when a fresh Neraiya is played and read when Unmaiya? answers it. The server turns the play into a new `challenged` event, so the table hears only "bluff" or "honest". The web adds the face, the corner symbol, the two result words and the event line. The face is already approved (Q28), so no look choice is left.

**Tech Stack:** TypeScript, Vitest (rules, server, web on happy-dom), React 19, Playwright (one `pnpm e2e` run at the end).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendments A37, A38, A39 and A40 (A39 and A40 came after the first build, from review and Joshua's play-feel doubt; they are built): D150–D161, C37–C39, Q28–Q31 (D3, D6, D11, D19, D33, D51 revised or noted). Approved art: `docs/mockups/cards/unmaiya-faces-4.html` (face) and `docs/mockups/cards/unmaiya-corners.html` (corner symbol C, the side eye).

**Branch:** `feat/a37-unmaiya`, cut from `origin/main` after the docs branch `docs/a37-unmaiya` (spec, plan, mockups) merges (D161). One commit per task, only when Joshua asks, no co-author lines.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- `packages/rules/src` stays pure (D29): no `Math.random`, `Date`, `crypto`, timers. Errors are returned codes, never thrown. The card kind id is the ASCII `"unmaiya"`; ids are `unmaiya-1` to `unmaiya-4`.
- Numbers are named constants: two copies in the `WILD_COPIES` table in `deck.ts` (A40), `UNMAIYA_EXTRA_DRAW = 4` (in `constants.ts`; 4 + 4 = 8 in all, D154, A40), `FULL_DECK_SIZE = 118`. `CLASSIC_DECK_SIZE` stays 108.
- Card ids encode faces: the stored `neraiyaBluff` is in no view, no frame and no event (D29, D152, `security.md`). A `challenged` event carries ids only of the public pile card.
- Every rule test lives in a `describe("D1xx ...")` naming its D-number, written failing first. Player ids `"a"`, `"b"`, `"c"`; seeded rng only.
- Personal words ("Unmaiya?", "Kallam!", "Sathyam!") only in `apps/web/src/content/words.ts`, read through `WORDS` keys; tests find controls by role or test id (D51, D156).
- Flat art only (D18). Only Unmaiya?'s name is set at font 9.5; every other name stays 12 (D158).
- Done = `pnpm check` output shown, plus `pnpm e2e` once at the end.

## Review Focus

- **A saved game from before this change** has no `neraiyaBluff` key: `parseGameState` must still load it (Task 2) and a fresh Neraiya in it simply cannot be challenged.
- **Stacking off:** a Neraiya hits the next seat at once, there is no stack, so Unmaiya? is refused (Task 3).
- **Reverse and two players:** the turn after a challenge goes to the seat after the caller in the current direction; with two seats that is the Neraiya player (Task 3).
- **Bluff leaves the caller on one card:** the D7 Onnu window opens as for any play (Task 3).
- **Honest and dry piles:** a caller whose last card was Unmaiya? never wins by the honest branch, even if both piles are empty and the draw finds nothing (Task 3).
- **A fresh-looking count of 4 that is not a Neraiya** (Konjo plus Konjo, D160) never enables it (Task 2).

## Decided before Task 1 (Joshua, 9 Dec 2026, A38)

1. **Old saves:** `parseGameState` reads a missing `neraiyaBluff` key as `null` (D159 revised). Task 2 builds it.
2. **The `challenged` event** carries the public Unmaiya? card and the chosen colour, never a hand or the stored flag (D155 revised). Task 4 builds it.
3. **Spelling:** Unmaiya?, kind id `unmaiya` (D156 revised).

## File map

| File | Change |
|---|---|
| `packages/rules/src/cards.ts`, `deck.ts`, `constants.ts` | kind `"unmaiya"`, two copies, signature switch, deck 118 |
| `packages/rules/src/state.ts`, `setup.ts`, `clone-state.ts`, `parse-state.ts` | `neraiyaBluff: boolean \| null` |
| `packages/rules/src/fresh-neraiya.ts` (new) | pure check at play time |
| `packages/rules/src/playable.ts`, `errors.ts`, `moves/play-card.ts`, `moves/take-stack.ts`, `card-effects.ts` | refusal, field upkeep, the two outcomes |
| `packages/protocol/src/game-event.ts`, `apps/server/src/game-event.ts` | `challenged` event |
| `apps/web/src/table/event-text.ts`, `flights.ts`, `content/words.ts` | event line, flights, result words (Task 4) |
| `apps/web/src/cards/` | face, corner symbol, label, name size, sort (Task 5) |
| `docs/2026-11-27-onnu-phone-checklist.md` | new rows |

---

### Task 1: The card in the deck

**Files:** Modify `packages/rules/src/cards.ts`, `deck.ts`, `constants.ts`, `index.ts`; Test `packages/rules/test/deck.test.ts`.

**Interfaces:** Produces: `WildKind` gains `"unmaiya"`; `FULL_DECK_SIZE = 118`; `UNMAIYA_EXTRA_DRAW = 4` exported from the package.

- [ ] **Step 1: Failing tests** in `deck.test.ts`, `describe("D157 Unmaiya? in the deck")`: `it("has 118 cards with the signature cards")` (length and `FULL_DECK_SIZE` equal 118); `it("holds two Unmaiya? with ids unmaiya-1 and unmaiya-2")`; `it("drops Unmaiya? with the other signature cards when signatureCards is off")` (length 108, no `unmaiya` kind). Update the existing 116 test to 118.
- [ ] **Step 2:** Run `pnpm --filter @onnu/rules exec vitest run test/deck.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Add `"unmaiya"` to `WildKind`, `WILD_KINDS` with its own `UNMAIYA_COPIES`, and to `SIGNATURE_KINDS` (the existing filter then needs no change). Set the constants. Fix every compile error the new kind causes in `rules` (exhaustive `Record`s and switches), without adding behaviour.
- [ ] **Step 4:** Run `pnpm --filter @onnu/rules test`. Expected: PASS (simulation and stacking tests read the constants).
- [ ] **Step 5: Commit** `feat(rules): Unmaiya? joins the deck, 118 cards (A37 part 1, D157, A40)`.

### Task 2: The stored yes or no

**Files:** Create `packages/rules/src/fresh-neraiya.ts`, `packages/rules/test/fresh-neraiya.test.ts`; Modify `state.ts`, `setup.ts`, `clone-state.ts`, `parse-state.ts`, `test/state-with.ts`; Test `parse-state.test.ts`, `player-view.test.ts`, `spectator-view.test.ts`.

**Interfaces:** Produces:
- `GameState.neraiyaBluff: boolean | null` (true: the Neraiya player still held a legal card). Invariant: non-null exactly while a fresh Neraiya faces someone (stack count 4, top card a Neraiya, not bounced).
- `neraiyaHeldLegalCard(before: { top: Card; activeColour: Colour }, handAfterPlay: readonly Card[]): boolean` in `fresh-neraiya.ts`: true if any non-wild card in the hand matches the colour, the number (number cards) or the kind (power cards) of `before.top` (D152). Export `matchesTop` logic from `playable.ts` for reuse rather than copying it.
- `StateSpec.neraiyaBluff?: boolean` in `state-with.ts`.

- [ ] **Step 1: Failing tests** (`describe("D152 what counts as a legal card")`): a matching colour is true; a matching number is true; a matching symbol (same power kind, other colour) is true; only wilds left is false; an empty hand is false; the colour that matters is the active colour before the Neraiya, not the one it picks.
- [ ] **Step 2:** Run `pnpm --filter @onnu/rules exec vitest run test/fresh-neraiya.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `neraiyaHeldLegalCard`. Add the field to `GameState`, `setupGame` (`null`), `cloneState` (a boolean needs no copy; keep the comment current), the view tests, and `stateWith`.
- [ ] **Step 4: Failing tests** `describe("D159 the stored flag")`: `toPlayerView` and `toSpectatorView` output has no `neraiyaBluff` key (`Object.keys` check, in both views, both with the flag true and false); `parseGameState` round-trips a state with `true`, `false` and `null`; it rejects a non-boolean; and it accepts a state with the key missing as `null` (decision 1).
- [ ] **Step 5:** In `parse-state.ts` take `neraiyaBluff` from the input as boolean or null, defaulting an absent key to `null` and still rejecting any other unknown key. Run `pnpm --filter @onnu/rules test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(rules): store whether a fresh Neraiya was played over a legal card (A37 part 1, D152, D159)`.

### Task 3: Playing Unmaiya?

**Files:** Modify `errors.ts`, `playable.ts`, `moves/play-card.ts`, `moves/take-stack.ts`, `card-effects.ts`; Create `packages/rules/test/unmaiya.test.ts`.

**Interfaces:** Consumes Task 2's field and `neraiyaHeldLegalCard`. Produces: `RuleErrorCode` gains `"unmaiya_not_now"`.

- [ ] **Step 1: Failing tests** in `unmaiya.test.ts`, `describe("D150–D155 Unmaiya?")`, built with `stateWith` and the `play` helper. Each name reads as a rule:
  - D151: refused with `unmaiya_not_now` with no stack; on a stack built by stacking (6); on a bounced stack; on a Konjo plus Konjo stack of 4; with stacking off after a Neraiya; and `playableCardIds` never lists it in those cases but lists it facing a fresh Neraiya.
  - D152: a Neraiya played with a coloured matching card left sets `neraiyaBluff` true; with only wilds left sets false; a D7 catch between the Neraiya and the answer leaves it unchanged; any stack-answering play, taking the stack or an Addi venuma bounce sets it back to `null`.
  - D153: bluff caught: the Neraiya player draws 4, the caller draws nothing, picks the colour, the turn goes to the seat after the caller (also with direction reversed, and in a two-player game); a caller whose last card it was wins and the Neraiya player still drew the 4; a caller left on one card opens the D7 window.
  - D154: honest: the caller draws `NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW` (8), picks the colour and the next seat plays; a caller holding only Unmaiya? draws 8 and does not win; when the cards run short it draws what exists and still does not win (D40 never applies here: the Neraiya and the card under it always reshuffle).
  - Colour: a play with no colour returns `colour_required`.
- [ ] **Step 2:** Run `pnpm --filter @onnu/rules exec vitest run test/unmaiya.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `playBlocker`, an `unmaiya` card returns `unmaiya_not_now` unless `state.neraiyaBluff !== null` (after the drawn-card check; the stack-answer branch must allow it only then). In `playCard`, capture the top card and active colour before the play, then after `applyCardEffect` set `draft.neraiyaBluff` to the `neraiyaHeldLegalCard` result when the card played was a Neraiya that left a fresh stack, else `null`. `takeStack` sets it `null`. In `card-effects.ts` add `case "unmaiya"`: bluff draws `stack.count` for `stack.from`; honest draws `stack.count + UNMAIYA_EXTRA_DRAW` for the caller; both clear the stack, set `neraiyaBluff` null and end the turn at `seatAfter(draft, playerId, 1)`. The existing win and Onnu check in `applyCardEffect` stays, except that the honest branch must never finish the game. Keep `card-effects.ts` under 200 lines, splitting `applyUnmaiya` into its own file if it does not fit.
- [ ] **Step 4:** Run `pnpm --filter @onnu/rules test`. Expected: PASS, including `simulation.test.ts` (random full games must still end legally with the card in the deck).
- [ ] **Step 5: Commit** `feat(rules): Unmaiya? catches or clears a fresh Neraiya (A37 part 1, D150–D154)`.

### Task 4: The event, end to end

**Files:** Modify `packages/protocol/src/game-event.ts`, `apps/server/src/game-event.ts`, `apps/web/src/table/event-text.ts`, `apps/web/src/table/flights.ts`, `apps/web/src/content/words.ts`; Test `apps/server/test/game-event.test.ts`, `apps/server/test/room-play.test.ts`, `apps/web/test/event-text.test.ts`, `apps/web/test/flights.test.ts`.

**Interfaces:** Consumes Task 3's rules. Produces:
- `GameEvent` gains `{ kind: "challenged"; by: PlayerId; target: PlayerId; bluff: boolean; card: Card; colour: Colour }` (`card` and `colour` per decision 2). `eventFor` returns it, instead of `played`, for a play of an `unmaiya` card; `target` is `before.stack.from`, `bluff` is `before.neraiyaBluff`.
- `WORDS.unmaiyaBluff = "Kallam!"` and `WORDS.unmaiyaHonest = "Sathyam!"` (D156). Task 5 adds the name key.
- The last-move line: `"<who> played <card label> and picked <Colour>: <word>"`, `who` being "You" for the viewer.

- [ ] **Step 1: Failing tests.** `game-event.test.ts`, `describe("D155 the challenged event")`: a bluff and an honest play give `bluff` true and false; the event's JSON holds no hand, no other card id and no `neraiyaBluff` key. `room-play.test.ts`: an Unmaiya? play through the room reaches every seat and the spectator with the same `challenged` event, no state frame's view has the flag, and a play at the wrong time returns an error frame with code `unmaiya_not_now`; an Unmaiya? play with an extra unknown field is still refused. `event-text.test.ts`: a bluff line ends in `WORDS.unmaiyaBluff`, an honest line in `WORDS.unmaiyaHonest`. `flights.test.ts`: a `challenged` event flies the card from the caller's anchor to the pile, then a draw flight to the Neraiya player on a bluff (`NERAIYA_DRAW`) or to the caller on an honest play (`NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW`), taken from the `@onnu/rules` constants, never a number written in the web.
- [ ] **Step 2:** Run `pnpm --filter @onnu/server test` and `pnpm --filter @onnu/web exec vitest run test/event-text.test.ts test/flights.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Add the event type, the `eventFor` case, the words, the `eventText` case and the `flightsFor` case. Check that `packages/protocol/src/errors.ts` lets the rule code through, and that `use-live-flights.ts` accepts two flights from one frame.
- [ ] **Step 4:** Run `pnpm check`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: a challenged event tells the table bluff or honest (A37 part 1, D155, D156, D159)`.

### Task 5: The card's look

**Files:** Create `apps/web/src/cards/faces/unmaiya.tsx`; Modify `card.tsx`, `card-label.ts`, `corner-symbol.tsx`, `sort-hand.ts`, `content/words.ts`; Test `apps/web/test/card.test.tsx`, `sort-hand.test.ts`.

**Interfaces:** Produces: `UnmaiyaFace(props: FaceProps): ReactNode`; `WORDS.unmaiyaName = "Unmaiya?"` (the two result words came in Task 4); `POWER_NAME.unmaiya` reads `WORDS.unmaiyaName`.

- [ ] **Step 1: Failing tests.** `card.test.tsx`: an `unmaiya-1` card renders a face, two corner symbols (`corner-symbol` test id), the name read from `WORDS.unmaiyaName`, and its name text has `fontSize` 9.5 while a Neraiya's stays 12; `cardLabel` returns the word. `sort-hand.test.ts`: Unmaiya? sorts after Addi venuma among the wilds.
- [ ] **Step 2:** Run `pnpm --filter @onnu/web exec vitest run test/card.test.tsx test/sort-hand.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Port the face from `unmaiya-faces-4.html` (the doubter peeking round a wall edge) in the style of `faces/neraiya.tsx`, using `face-parts.tsx` helpers where they fit and the table ink for a wild (`WILD_ART_INK`). Port corner symbol C from `unmaiya-corners.html` as a bare line icon, no circle. In `card.tsx` give the name text a font size from a map where `unmaiya` is `UNMAIYA_NAME_FONT = 9.5` and the default is 12; size the name pill from the name's length as it does now. Add the sort slot and the exhaustive `Record` entries the compiler asks for.
- [ ] **Step 4:** Run the same command. Expected: PASS. Then run `pnpm --filter @onnu/web exec vitest run test/table-screen.test.tsx` to see the hand still renders.
- [ ] **Step 5: Commit** `feat(web): the Unmaiya? card, its face, corner symbol and words (A37 part 2, D156, D158)`.

### Task 6: The table plays it

**Files:** Test `apps/web/test/table-screen.test.tsx` (code changes only if the test finds a gap).

- [ ] **Step 1: Failing test** (`describe("D151 Unmaiya? on the table")`): with a fresh Neraiya facing the viewer, the Unmaiya? card is playable, tapping it opens the colour picker as any wild does, and picking a colour sends a `play` intent with that card id and colour; with no stack it is not playable (dimmed as other unplayable cards are). The last-move line then shows through the `last-move` test id.
- [ ] **Step 2:** Run `pnpm --filter @onnu/web exec vitest run test/table-screen.test.tsx`. Expected: PASS at once if Tasks 3 to 5 are complete (the table reads `playableCardIds` and `isWild`); if FAIL, fix the gap it names, in `table-screen.tsx` or `table-actions.ts`.
- [ ] **Step 3: Commit** `test(web): Unmaiya? is playable only against a fresh Neraiya (A37 part 2, D151)`, folded into Task 5's commit if no code changed.

### Task 7: Checks, docs and close

**Files:** Modify `docs/2026-11-27-onnu-phone-checklist.md`, `docs/2026-11-27-onnu-design.md` (status lines only).

- [ ] **Step 1:** Add checklist rows for the S23: Unmaiya? shown in the hand (name clear of the corner symbol), playable only when a fresh Neraiya faces you, the colour picker, the two result words, and the card flying with the right draw. Joshua runs them; leave them unticked.
- [ ] **Step 2:** Run `pnpm check` and `pnpm e2e`. Show both outputs. Expected: all green.
- [ ] **Step 3:** Re-read the whole diff as a reviewer would, and list what was not verified (the S23 rows, Q29's play-feel, Q30, Q31).
- [ ] **Step 4:** Commit `docs: A37 phone rows and status (A37 part 3)`, then stop for Joshua's review before the pull request.

## Self-review

- Spec coverage: D150 (T3), D151 (T3), D152 (T2, T3), D153 and D154 (T3), D155 (T4), D156 (T4, T5), D157 (T1), D158 (T5; D33's intro is Phase 3 and is not built yet, so only the card is), D159 (T2–T4), D160 (T1–T6 tests, T6 for the table), D161 (branch note).
- Open and untouched: Q29 (tune after play, constants only), Q30 (no hill character), Q31 (the Venda name).

# Several drawn cards arrive together (A28) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, one whole-branch review at the end). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When your own hand gains two or more cards from one event, the backs fly to a row above your hand, turn over together, hold for a beat, then each slides into its own slot. One drawn card does not change.

**Architecture:** Web only (no rules, protocol or server change). `flights.ts` gets the group timings and `arrivalMs(index, count)`, which the flight layer and the hand's reveal both read, so a card never shows before it lands. A pure `rowPoints` places the row. A new `DrawRowPiece` plays one card's whole journey as a single `animate` call with `times`. `FlightLayer` picks the group piece or today's piece.

**Tech Stack:** TypeScript, React 19, `motion` 14.14.0 (installed), Vitest on happy-dom, Playwright.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A28: D119, D120, C20, Q17 (D116 and D100 revised or refined). A26's code (D116's single-card landing, `useArrivals`, `Hand.arriving`) is the base, so this branch is cut from `feat/a26-polish` (PR #19); rebase onto `main` once #19 merges.

**Branch:** `feat/a28-multi-draw`. One commit (C1) at the end of Task 4, only when Joshua asks. It carries the spec (A28) and this plan.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- Flat only (D18). Only `transform` and `opacity` animate (D97).
- The two D115 words stay only in `apps/web/src/content/words.ts`; tests read labels through `WORDS` or find controls by test id.
- Reduce motion (D98): nothing flies, nothing is hidden. Other seats' draws and a single drawn card are unchanged.
- A drawn card's face is one of the viewer's own cards; no other id reaches a client (D29, `security.md`).
- Test player ids are `"a"`, `"b"`, `"c"`. Table tests mark game 1 dealt through `test/dealt.ts`.
- Done means `pnpm check` passes with its output shown and `pnpm e2e` still passes (run it three times: the fan overlaps more now).

## The numbers (D120, Claude's, to tune on the phone)

| Name | Value | Meaning |
|---|---|---|
| `GROUP_FLY_MS` | 350 | one back, deck to its row spot |
| `GROUP_TURN_MS` | 150 | all faces turn over together (two halves of 75) |
| `GROUP_HOLD_MS` | 400 | every face is readable |
| `GROUP_SLIDE_MS` | 250 | one card, row spot to its slot |
| `GROUP_GAP_BUDGET_MS` | 175 | the most the gap between cards adds at the fly-in, and again at the slide |
| `GROUP_GAP_MAX_MS` | 175 | the largest gap (two cards) |
| `ROW_SCALE` | 1.5 | the row's cards, against a pile-sized flight card |
| `ROW_MARGIN_PX` | 16 | space kept at each screen edge |

`gapMs(count) = min(GROUP_GAP_MAX_MS, GROUP_GAP_BUDGET_MS / (count - 1))`. The last card lands at 350 + 175 + 150 + 400 + 175 + 250 = 1500 ms for any count from two up, because (count - 1) gaps always add up to 175 ms at each stage; only the gap itself shrinks (two cards, 175 ms; eight cards, 25 ms).

Timeline for card *i* of *n* (g = `gapMs(n)`):
- flies from `i*g` to `i*g + GROUP_FLY_MS` (arrives in the row);
- every card turns over at `turnAt = (n-1)*g + GROUP_FLY_MS` (after the last has arrived), lasting `GROUP_TURN_MS`;
- slides from `slideAt_i = turnAt + GROUP_TURN_MS + GROUP_HOLD_MS + i*g`, lasting `GROUP_SLIDE_MS`;
- `arrivalMs(i, n) = slideAt_i + GROUP_SLIDE_MS` when `n >= 2`; for `n = 1` the old A26 formula (`i * 60 + 450 + 200`).

## Review Focus

1. A newer frame arrives while the row is showing: the hold ends at once, every card shows, no piece is left in the air. (Task 3 and the A26 test "a newer state ends the hold", kept green.)
2. A resync (same seq, no event) during the row: every card shows and the flight layer drops the pieces. (Task 3.)
3. A stack of 8 and a stack of 25: the row fits inside the screen's width less the margins, the cards overlap instead of leaving it, and each slot reveals at its own `arrivalMs`, in order. (Task 2 and Task 3.)
4. Faces and flights disagree (a frame whose `count` is not the number of new cards in my hand): group mode is skipped and today's per-slot flight is used, nothing stuck hidden. (Task 3.)
5. Tapping a card whose slot is still hidden during the row sends nothing. (A26's test, kept green; Task 3 adds the multi-card case.)
6. One drawn card, an opponent's draw, and reduce motion behave exactly as before. (Task 3.)

---

### Task 1: Group timings and `arrivalMs(index, count)` (D120)

**Files:**
- Modify: `apps/web/src/table/flights.ts`, `apps/web/src/table/use-arrivals.ts`
- Test: `apps/web/test/flights.test.ts`, `apps/web/test/arrivals.test.ts`, `apps/web/test/table-draw-landing.test.tsx` (call sites)

**Interfaces:**
- Produces in `flights.ts`: the constants in the table above, `gapMs(count: number): number`, `groupTimes(index: number, count: number): { flyAt: number; turnAt: number; slideAt: number; landedAt: number }` (all in ms from the frame; `landedAt` is `arrivalMs`), and `arrivalMs(index: number, count: number): number`. `arrivalMs(index, 1)` equals the old value.
- Consumes: nothing new. `useArrivals` calls `arrivalMs(index, faces.length)`.

- [ ] **Step 1: Write the failing tests** in `flights.test.ts`, `describe("D120 group timings")`:
  - "two cards take 1500 ms": `arrivalMs(1, 2)` is 1500.
  - "the gap shrinks with the count": `gapMs(2)` is 175; `gapMs(8)` is 25; `gapMs(4)` is `175 / 3` (to 6 places).
  - "a stack of 8 takes the same 1500 ms": `arrivalMs(7, 8)` is 1500 (to 6 places).
  - "no stack is slower than 1.5 s": for counts 2 to 30, `arrivalMs(count - 1, count)` is at most 1500.
  - "every card turns over at the same moment": `groupTimes(i, 5).turnAt` is equal for all five.
  - "cards slide one after another in order": `groupTimes(i, 5).slideAt` rises strictly with `i`, and `landedAt` is `slideAt + GROUP_SLIDE_MS`.
  - "one card keeps the A26 time": `arrivalMs(0, 1)` is `450 + 2 * 100`.
  In `arrivals.test.ts` and `table-draw-landing.test.tsx`, change every `arrivalMs(i)` call to `arrivalMs(i, <the number of drawn cards in that test>)`; the "eight cards reveal in order" test uses `arrivalMs(index, 8)`.
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/flights.test.ts test/arrivals.test.ts`. Expected: FAIL (`gapMs`/`groupTimes` missing; `arrivalMs` wrong for two cards).
- [ ] **Step 3: Implement** in `flights.ts` (keep the single-card constants `FLIGHT_MS`, `FLIGHT_STAGGER_MS`, `TURN_OVER_MS` as they are) and make `useArrivals` pass `faces.length`.
- [ ] **Step 4: Run `pnpm --filter @onnu/web test`.** Expected: PASS.

### Task 2: Where the row sits (D119, pure part)

**Files:**
- Create: `apps/web/src/table/draw-row.ts`
- Test: `apps/web/test/draw-row.test.ts`

**Interfaces:**
- Produces: `rowPoints(handRect: Rect, count: number, cardWidth: number, cardHeight: number, viewportWidth: number): Point[]`, with `Rect = { left: number; top: number; width: number; height: number }` and `Point` from `seat-anchors.ts`. The row is centred on the hand's horizontal middle and sits with its cards' bottoms `ROW_LIFT_PX = 12` above the hand's top (`y = handRect.top - ROW_LIFT_PX - cardHeight / 2`). `cardWidth` and `cardHeight` are the row card's size (already scaled by `ROW_SCALE`). The step between neighbours is `min(cardWidth, (viewportWidth - 2 * ROW_MARGIN_PX - cardWidth) / (count - 1))`, never negative; a single card sits at the middle. The whole row is shifted so it stays inside `[ROW_MARGIN_PX, viewportWidth - ROW_MARGIN_PX]` when the hand's middle is off-centre.

- [ ] **Step 1: Write the failing tests**, `describe("D119 row points")`: "one card sits at the hand's middle"; "two cards are one card width apart when there is room"; "the points are evenly spaced and centred on the hand's middle"; "8 cards on a 360 px screen stay inside the margins" (first card's left edge at least 16, last card's right edge at most 344); "25 cards on a 360 px screen stay inside and keep their order (x rises)"; "an off-centre hand shifts the row back inside the margins"; "the row sits above the hand" (every y is less than the hand's top); "no cards gives no points".
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/draw-row.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `rowPoints`** with named constants for the lift and margin.
- [ ] **Step 4: Run `pnpm --filter @onnu/web test`.** Expected: PASS.

### Task 3: The group piece and the layer (D119, wiring)

**Files:**
- Create: `apps/web/src/table/draw-row-piece.tsx`
- Modify: `apps/web/src/table/flight-layer.tsx` (choose group or single), `apps/web/src/table/piles.css` (only if a class is needed; the row card scale is a transform)
- Test: `apps/web/test/table-draw-row.test.tsx` (new), `apps/web/test/table-draw-landing.test.tsx`, `apps/web/test/table-reduced-motion.test.tsx`

**Interfaces:**
- Consumes: `groupTimes`, `gapMs`, constants (Task 1); `rowPoints` (Task 2); `cardSelector`, `anchorCentre`; `useArrivals` (unchanged, its times now come from `arrivalMs`).
- Produces: `DrawRowPiece({ index, count, face, from })`: one card's journey as a single `animate` on the piece's element with `x`, `y`, `scale` and `opacity` keyframes and a `times` array (rise to the row, wait, slide to the slot), plus the turn-over: the back and face layers swap at `turnAt + GROUP_TURN_MS / 2` and the element's `scaleX` goes `[1, 0, 1]` from `turnAt` (as the single piece does), and it fades when it lands. `FlightLayer` renders `DrawRowPiece` for a flight when `flight.to.kind === "hand"`, `flight.card === null`, `faces.length >= 2` and `faces.length === flight.count`; otherwise today's `FlightPiece`.

- [ ] **Step 1: Write the failing tests** in `table-draw-row.test.tsx` (spy on `animate` from `motion/react`; fake `getBoundingClientRect` by `data-anchor` and `data-card-id`, as `table-draw-landing.test.tsx` does; fake timers), `describe("D119 the show-off row")`:
  - "two drawn cards fly to a row above the hand, not to their slots": the piece's first move ends at a point whose y is less than the hand's top.
  - "every card of the group turns over at the same moment": the `scaleX` animation's `delay` is equal for all pieces.
  - "each card ends in its own slot": the last `x` keyframe of piece *i* equals the centre of the rect given to card *i*.
  - "slots stay hidden through the row": at `groupTimes(0, 2).turnAt` both new cards have class `arriving`; at `arrivalMs(0, 2)` the first shows and the second still arrives; at `arrivalMs(1, 2)` both show.
  - "eight cards reveal in order": after each `arrivalMs(i, 8)` exactly the later ones remain.
  - "a newer state ends the hold": a second frame with a higher seq shows every card and leaves no piece in the air.
  - "a resync shows every card": the same seq with `event: null`: no card is arriving and no flight piece is rendered.
  - "a count that does not match the new cards uses the per-slot flight": a frame with `drew` count 3 but two new cards: no row (first move ends in a slot), and nothing stays hidden.
  - "a tap on a card that is still arriving sends nothing" (two cards).
  - "a single drawn card is unchanged": the first move ends at the card's own slot (A26 behaviour).
  - "an opponent's draw is unchanged": backs fly to their box, nothing is hidden.
  In `table-reduced-motion.test.tsx` add "a multi-card draw shows at once": reduced motion on, a draw of two: no flight piece and no `arriving` card.
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/table-draw-row.test.tsx test/table-reduced-motion.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** `DrawRowPiece` and the choice in `FlightLayer` (move `FlightPiece` into its own file if `flight-layer.tsx` passes about 200 lines). The piece reads the rects after layout, as the single piece does, and its effect depends on selector strings and numbers, not objects, so a re-render does not restart it.
- [ ] **Step 4: Run `pnpm check` and `pnpm e2e` (three times).** Expected: all pass.
- [ ] **Step 5: Look at it.** A throwaway Playwright run on a 390 × 780 phone: Player B plays so that Player A takes a stack or draws more than one card (play until a stack of two or more reaches A; if the random deal does not give one within 400 moves, say so), screenshots at about 0.25, 0.6, 0.9, 1.2 and 1.6 s after the event. Expected: the backs rise to a row above the fan, turn over together and show their faces, then slide into their slots; the row stays on the screen. Delete the spec afterwards. Say what you saw in the ledger; if no stack can be forced, say that the visual check was not done.

### Task 4: Phone row, review and C1

**Files:**
- Modify: `docs/2026-11-27-onnu-phone-checklist.md` (row T10 after T9)

- [ ] **Step 1: Add row T10.** "Take a stack of 2, 4 and 8 (and draw after a stack): the backs rise to a row above your hand, turn over together so every new face shows for a beat, then each slides into its slot; the draw takes about 1.5 s at most and the row stays on screen at 8 (D119, D120, Q17)". Note column: "Tune the D120 numbers by eye".
- [ ] **Step 2: Re-read the diff as a reviewer** (naming, reduce motion, a mismatch between count and faces, timers cleared, the timings only in `flights.ts`, no card id below the top card) and run `pnpm check` and `pnpm e2e`. Expected: green, output pasted.
- [ ] **Step 3: Commit C1 when Joshua asks:** the spec (A28 text), this plan and Tasks 1-4, one commit, message `feat(web): several drawn cards arrive in a row above your hand, then slide into their slots; spec amendment A28` (no personal words, no co-author lines).

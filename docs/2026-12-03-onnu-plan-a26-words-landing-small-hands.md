# Words, the draw landing and small hands (A26) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Joshua's choice: native, built by Sonnet, one whole-branch Opus review before the PR). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The call and catch buttons say the D24 words; a card drawn into your hand is hidden until its flying back lands in its own slot; a small phone hand clusters in the middle.

**Architecture:** Web only, no server or protocol change. The fan's layout becomes two CSS variables per hand and per card with one `min()` in `hand.css` (D117). Arrivals are a small hook that hides new card ids until each one's landing time (D116); the flight layer aims a drawn card's back at that card's own slot. The words are a two-line edit in `words.ts` (D115).

**Tech Stack:** TypeScript, React 19, `motion` 14.14.0 (already installed), Vitest on happy-dom, Playwright.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A26: D115–D117, C16–C18 (and the revised D51, D99, D100). A27 (D118, the one-move call) is a separate plan and PR; the spec text for both is committed with this plan.

**Branch:** `feat/a26-polish`, cut from `main` 44e8d0d. One commit (C1) at the end of Task 5, only when Joshua asks. It carries the spec (A26 and A27), this plan and Tasks 1–5.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- Flat only (D18). Only `transform` and `opacity` animate (D97); `visibility` and the individual `scale`/`rotate` CSS properties are fine for show and hide.
- The two D115 words live only in `apps/web/src/content/words.ts`. No test, fixture, comment, commit message or doc outside that file repeats them (the spec's own D7 and D24 text already hold them). Tests read labels through `WORDS` or find controls by test id.
- Reduce motion (D98): nothing flies and nothing is hidden, so new cards show at once.
- No card id below the top card reaches a client (D29, `security.md`). A drawn card's face is one of the viewer's own cards.
- Test player ids are `"a"`, `"b"`, `"c"`. Table tests mark game 1 dealt through `test/dealt.ts`.
- Done means `pnpm check` passes with its output shown and `pnpm e2e` still passes.

## Review Focus

1. A newer frame arrives while a drawn card is still arriving: the old hold ends at once and every card shows, none stuck hidden. (Task 3, test "a newer frame shows every card"; Task 4, "a newer state ends the hold".)
2. A resync (reload, reconnect, hello) repeats the same seq with the full hand: nothing is hidden. (Task 3, test "a resync hides nothing".)
3. A stack of 8 into a 25-card hand: all eight reveal in order and the timers are gone afterwards, also after the table unmounts. (Task 3, tests "eight cards reveal in order" and "unmounting clears the timers".)
4. The player taps a card the instant it is drawn, while its back is still flying: the tap sends nothing. (Task 3, test "an arriving card cannot be tapped".)
5. A 25-card or 30-card hand: the cluster rule changes nothing, because the hand needs the full width. (Task 2, test "30 cards with 2 playable".)

---

### Task 1: The call and catch words (D115)

**Files:**
- Modify: `apps/web/src/content/words.ts` (`callLastCard` and `catch` take the first two rows of D24; no key is renamed)

- [ ] **Step 1: Look for tests that pin the old labels.** Run `grep -rn "Last card\|Catch!" apps/web/test apps/web/e2e apps/web/src --include=*.ts --include=*.tsx`. Expected: only `words.ts` matches (tests read `WORDS` or use test ids). If a test holds a literal, change it to read `WORDS.callLastCard` or `WORDS.catch`.
- [ ] **Step 2: Edit the two values** in `words.ts` to the "Last card" and "Catch" rows of D24 in the spec (exact text, with punctuation, from the spec's D24 table). Update the file's header comment to say the call and catch keys hold their D24 words and every other key is still a placeholder (A26, D115).
- [ ] **Step 3: Check the words stay in one file.** Run `grep -rln "<each new word, without its punctuation>" apps packages` with each of the two words. Expected: `apps/web/src/content/words.ts` only.
- [ ] **Step 4: Run `pnpm --filter @onnu/web test`.** Expected: PASS.

### Task 2: A small hand clusters in the middle (D117)

**Files:**
- Modify: `apps/web/src/table/fan-slots.ts` (replace `fanSlots` with `fanLayout`), `apps/web/src/table/hand.tsx`, `apps/web/src/table/hand.css`
- Test: `apps/web/test/fan-slots.test.ts` (rewritten for `fanLayout`), `apps/web/test/hand.test.tsx`

**Interfaces:**
- Produces: `fanLayout(playable: readonly boolean[]): { units: number[]; total: number }`: `units[i]` is where card *i* starts, in weight units from the first card's left edge (a playable card counts `PLAYABLE_SLICE_WEIGHT = 3`, a dimmed one `DIMMED_SLICE_WEIGHT = 1.3`; the last card's own slice is not counted); `total` is the sum of the counted weights, which equals the last card's unit. `MAX_SLICE_PER_UNIT = 0.3` (card widths per weight unit, D117). `Hand` sets `--total` and `--cap` (the constant) on `.hand` and `--units` on each card, besides today's `--fan`.

- [ ] **Step 1: Rewrite the tests** in `fan-slots.test.ts`, `describe("D117 fan layout")`:
  - "an empty hand has nothing": `fanLayout([])` equals `{ units: [], total: 0 }`.
  - "one card has no slice": `fanLayout([true])` equals `{ units: [0], total: 0 }`.
  - "even weights when nothing is playable": `fanLayout([false, false, false])` has `units` close to `[0, 1.3, 2.6]` and `total` close to `2.6`.
  - "a playable card's slice is 3 to 1.3": for `[true, false, false]`, `units` equals `[0, 3, 4.3]` (to 6 places) and `total` is `4.3`.
  - "the last card's slice is not counted": `fanLayout([false, true])` has `units` `[0, 1.3]`, `total` `1.3`.
  - "30 cards with 2 playable": units rise strictly from 0, the last unit equals `total`, and each playable card's slice (next unit minus its own) is wider than every dimmed card's.
  - "the cap keeps the 3 to 1.3 ratio": `MAX_SLICE_PER_UNIT * PLAYABLE_SLICE_WEIGHT` is 0.9 and `MAX_SLICE_PER_UNIT * DIMMED_SLICE_WEIGHT` is 0.39 (to 6 places).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/fan-slots.test.ts`. Expected: FAIL (`fanLayout` is not exported).
- [ ] **Step 3: Implement `fanLayout`** in `fan-slots.ts` and delete `fanSlots` (nothing else imports it but `hand.tsx` and the two test files).
- [ ] **Step 4: Rewrite the `hand.test.tsx` test "each card carries its slot"** as "each card carries its units": three cards (red 5, green 7, blue 2) with only the blue one playable; each button's `--units` equals `fanLayout`'s unit for it (to 4 places, as `toFixed(4)`), and the hand's `--total` equals `total` and its `--cap` equals `MAX_SLICE_PER_UNIT`. Run it to see it fail (no `--units`).
- [ ] **Step 5: Wire `hand.tsx` and `hand.css`.** `fanStyle` returns `--fan` and `--units`; the container carries `--total` and `--cap`. In the phone block of `hand.css`: on `.hand`, `--slice: min(calc((100% - var(--phone-card-w)) / max(var(--total), 0.001)), calc(var(--cap) * var(--phone-card-w)))`; on `.hand-card`, `left: calc((100% - var(--phone-card-w) - var(--total) * var(--slice)) / 2 + var(--units) * var(--slice))`. A one-card hand is centred, a small hand sits together, and a hand that needs the width gets exactly today's full-width layout. Update the CSS comment (D117).
- [ ] **Step 6: Run `pnpm --filter @onnu/web test`.** Expected: PASS.
- [ ] **Step 7: Look at it.** A throwaway Playwright screenshot at 390 × 780 of Player A on a phone with two, three and seven cards (play turns until the hand is small; delete the spec afterwards, as in A25). Expected: two cards sit side by side in the middle; seven cards fill the width as before. Say in the ledger what you saw.

### Task 3: Arrivals: hide new cards until they land (D116, pure part)

**Files:**
- Modify: `apps/web/src/table/flights.ts` (move the flight timings here), `apps/web/src/table/flight-layer.tsx` (read them from there), `apps/web/src/table/hand.tsx`, `apps/web/src/table/hand.css`
- Create: `apps/web/src/table/use-arrivals.ts`
- Test: `apps/web/test/arrivals.test.ts`, `apps/web/test/hand.test.tsx`

**Interfaces:**
- Produces in `flights.ts`: `FLIGHT_STAGGER_MS = 60`, `TURN_OVER_MS = 100`, `arrivalMs(index: number): number` (`index * FLIGHT_STAGGER_MS + FLIGHT_MS + 2 * TURN_OVER_MS`, the moment the index-th drawn card has landed and turned over), and `cardSelector(cardId: string): string` (`[data-card-id="<id>"]`).
- Produces: `useArrivals(faces: readonly Card[], seq: number, flying: boolean): ReadonlySet<string>`: the ids still arriving. On a new `seq` with `flying` true, all of `faces` are arriving; card *i* leaves the set at `arrivalMs(i)`. A new `seq` replaces the set; the same `seq` changes nothing (a resync). `flying` false gives an empty set. Timers are cleared on unmount.
- Produces: `Hand` gains `arriving: ReadonlySet<string>`; an arriving card has class `arriving` (CSS `visibility: hidden`, it keeps its slot), is disabled and cannot be tapped.

- [ ] **Step 1: Write the failing tests** in `arrivals.test.ts` with `renderHook` and fake timers, `describe("D116 arrivals")`: "a new frame's cards arrive" (faces `[a, b]`, flying: both in the set); "cards leave at their own landing time" (advance `arrivalMs(0)`: only `b` left; advance to `arrivalMs(1)`: empty); "eight cards reveal in order" (eight faces, after each `arrivalMs(i)` exactly the later ones remain); "not flying hides nothing"; "a newer frame shows every card" (rerender with `seq + 1` and no faces: empty); "a resync hides nothing" (the same `seq` with a longer hand and the old faces: the set does not grow); "unmounting clears the timers" (`vi.getTimerCount()` is 0 after unmount). In `hand.test.tsx`: "an arriving card cannot be tapped" (`arriving` holds one id: its button has class `arriving`, is disabled and a click sends nothing) and "other cards do not wait".
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/arrivals.test.ts test/hand.test.tsx`. Expected: FAIL (module not found; no `arriving` prop).
- [ ] **Step 3: Implement.** Move the flight layer's `STAGGER_S` and `TURN_OVER_S` into `flights.ts` as the millisecond constants above and make the layer read them (divide by 1000 where it uses seconds); add `arrivalMs` and `cardSelector`. `useArrivals` adjusts state while rendering when `seq` changes (as `use-displayed-pile.ts` does) and schedules one timeout per id in an effect, with cleanup. `Hand` gets the `arriving` prop and the class.
- [ ] **Step 4: Run `pnpm --filter @onnu/web test`.** Expected: PASS.

### Task 4: The back lands in its own slot, and the table waits (D116, wiring)

**Files:**
- Modify: `apps/web/src/table/flight-layer.tsx`, `apps/web/src/table/use-live-flights.ts`, `apps/web/src/table/table-screen.tsx`
- Test: `apps/web/test/table-draw-landing.test.tsx` (new), `apps/web/test/table-reduced-motion.test.tsx`

**Interfaces:**
- Consumes: `useArrivals`, `arrivalMs`, `cardSelector`, `Hand`'s `arriving` prop (Task 3).
- Produces: `useLiveFlights` also returns `arriving: ReadonlySet<string>` (from `useArrivals(faces, state.seq, flying)` where `flying` is "not reduced motion and a flight goes to my hand"). `SeatControls` passes it to `Hand`. A flight piece with a known face aims at `cardSelector(face.id)` instead of the hand's middle.

- [ ] **Step 1: Write the failing tests** in `table-draw-landing.test.tsx` (spy on `animate` from `motion/react` and fake `getBoundingClientRect` by `data-anchor` and `data-card-id`, as `table-marker.test.tsx` does), `describe("D116 the draw landing")`:
  - "a drawn card is hidden until it lands": a frame with your hand gaining a card and a `drew` event by `"a"`: that card's button has class `arriving`; advance `arrivalMs(0)`: it does not.
  - "the back flies to the new card's own slot": the flight's last position (`x`, `y` keyframe end) equals the centre of the rect given to that card, not the hand's.
  - "two drawn cards land one after the other": advance `arrivalMs(0)`: the first shows, the second still arrives.
  - "a newer state ends the hold": a second frame with a higher seq shows every card.
  - "a resync shows every card": the same seq with `event: null` and the full hand: no card is arriving.
  - "an opponent's draw hides none of my cards".
  In `table-reduced-motion.test.tsx` add "new cards show at once" (reduced motion mocked on: a draw into my hand leaves no arriving card).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/table-draw-landing.test.tsx test/table-reduced-motion.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** `use-live-flights.ts` adds `arriving`; `table-screen.tsx` passes `live.arriving` through `SeatControls` to `Hand`; `flight-layer.tsx` uses `cardSelector(face.id)` as the target selector when the piece has a face (the dependency list already depends on the selector strings, so a re-render does not restart the flight).
- [ ] **Step 4: Run `pnpm check` and `pnpm e2e`.** Expected: both pass.
- [ ] **Step 5: Look at it.** A throwaway Playwright run on a phone viewport that draws one card and takes screenshots about 0.2 s, 0.5 s and 0.8 s after the draw (delete the spec afterwards). Expected: the new card's slot is empty while its back flies in, then the card turns over in that slot. Say what you saw in the ledger.

### Task 5: Phone rows, review and C1 (D104)

**Files:**
- Modify: `docs/2026-11-27-onnu-phone-checklist.md` (rows T7–T9 under the A25 section, named so they do not clash with the A-numbers)

- [ ] **Step 1: Add the rows.** T7 a two-, three- and five-card hand sits together in the middle and the cards can be tapped, and the hand spreads as it grows (D117, Q14); T8 a single draw and a taken stack: each new card is absent from the fan until its back lands in its slot and turns over (D116); T9 the call and catch buttons show the D24 words (D115).
- [ ] **Step 2: Re-read the diff as a reviewer** (naming, error paths, reduced motion, no ids below the top card, the words only in `words.ts`) and run `pnpm check` and `pnpm e2e`. Expected: green, output pasted.
- [ ] **Step 3: Commit C1 when Joshua asks:** the spec (A26 and A27 text), this plan and Tasks 1–5, one commit, message `feat(web): call and catch words, drawn cards land before they show, small hands cluster; spec amendments A26 and A27` (no personal words in the message). No co-author lines.

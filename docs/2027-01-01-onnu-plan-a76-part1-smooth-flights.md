# Smooth card flights, part 1: implementation plan (A76)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A played card flies smoothly and lands cleanly over the bar on an iPhone 14, with the approved art, proved on a real one before it ships.

**Architecture:** A pure `pile-flow.ts` decides what the pile shows and which played cards are in the air, so flights outlive a frame and the pile changes when one lands. The tall bar becomes a stack: still art in filtered SVG sheets, with its two movers as HTML elements between them. A separate small page, with no personal words, times the old and new bar on the rented iPhone and the S23.

**Tech Stack:** React 19, `motion` 14.14.0, CSS keyframes and container units, Vitest on happy-dom, Playwright (Chromium and WebKit), Vite, Cloudflare static assets.

**Spec:** `docs/2026-11-27-onnu-design.md`, section A76 (D281 to D288, C61 to C63, Q52 to Q55). Sheets: `docs/mockups/performance/`. Throwaway trial to read, not to merge: `~/code/onnu-backups/a76-trial/apps/web/src/places/bar/trial-html.tsx` and `e2e-perf/`.

Parts 2 to 7 (tea hills, procession, filter coffee, metro, big temple, beach) get their own plan once part 1 passes D284.

## Global Constraints

- Branch `feat/a76-smooth-flights`, from the A76 docs commit. One commit per task, after `pnpm check` passes (Joshua agreed to this 1 Jan 2027). No `Co-Authored-By` or "Generated with" lines.
- No new dependency. No `any`, no `as` casts (`as const` is fine), no `!`, no default exports except tool configs, files under ~200 lines, named constants, no `console`.
- Only `transform` and `opacity` animate (D97). Reduced motion draws no flights and holds the movers still (D98). Idle loops pause while the page is hidden.
- No card id below the top card reaches a client (D29). Nothing here changes the server or the protocol.
- Wide scenes and the other six places must not change.
- Flight 450 ms (`FLIGHT_MS`); easing `[0.34, 1.18, 0.64, 1]` for cards played to the pile only. Draws, the deal and the swap bundles keep today's look (Q53).
- Joshua deploys, signs in and creates accounts. Claude does none of these. Never contact her or ask anything of her phone.
- Time one browser engine at a time, with nothing else running. Chromium needs `channel: "chromium"` and `--use-angle=metal`, or stacked scenes look falsely slow.
- Done means `pnpm check` passes, output pasted.

## Review Focus

1. The winning card: the hand is empty when the flight starts, so there is no hand card to measure. The card still flies, at pile size (Task 2).
2. The flight's anchors are missing (a player left, or the table is not laid out): the pile must still change, not wait for ever (Task 1).
3. The animation never reports its end (the phone locks mid-flight): a safety timer lands the card (Task 1).
4. The same card id played twice within four plays must keep unique React keys and its own tilt each time (Task 1).
5. A phone whose shape is not 390 × 844 (360 × 640, 430 × 932): the waiter's path and bob scale with the art, and he still passes behind the same things (Task 3).

---

### Task 1: The pile waits for each card, and no flight is cut short (D285.2, D285.3, D286)

**Files:**
- Create: `apps/web/src/table/pile-flow.ts` (pure), `apps/web/src/table/use-pile-flow.ts`, `apps/web/src/table/pile-flight.tsx`
- Modify: `apps/web/src/table/table-screen.tsx`, `piles.tsx`, `pile-memory.ts`, `use-live-flights.ts` (drops `holdMs` and pile flights), `flight-layer.tsx` (only flights not going to the pile)
- Delete: `apps/web/src/table/use-displayed-pile.ts`
- Test: create `apps/web/test/pile-flow.test.ts`; modify `table-pile.test.tsx`, `pile-memory.test.ts`

**Interfaces (produces):**

```ts
// pile-flow.ts. `key` is the seq that brought the card, so it is unique per play.
export type PileCard = { key: number; card: Card }
export type PileFlight = { key: number; flight: Flight }
export type PileFlow = {
  game: number
  seq: number
  newest: string // card id of the last top card sent
  top: PileCard // what the pile shows
  under: readonly PileCard[] // newest last, at most MAX_UNDER_CARDS
  flying: readonly PileFlight[] // oldest first
}
export type PileFrame = { game: number; seq: number; topCard: Card; flight: Flight | null; hasEvent: boolean }
export function startPile(frame: PileFrame): PileFlow
export function nextPile(flow: PileFlow, frame: PileFrame): PileFlow
export function landPile(flow: PileFlow, key: number): PileFlow
export function settlePile(flow: PileFlow): PileFlow
// pile-memory.ts
export function underAngle(playKey: number, cardId: string): number
// use-pile-flow.ts
export function usePileFlow(state: StateFrame, flight: Flight | null): {
  top: PileCard; under: readonly PileCard[]; flying: readonly PileFlight[]; land: (key: number) => void
}
// pile-flight.tsx
export const LANDING_LIMIT_MS = 700 // FLIGHT_MS plus 250: the safety timer
export function PileFlightPiece(props: { flight: Flight; onLanded: () => void }): ReactNode
```

Rules for the reducer: `landPile` lands that key and every older one, in order, pushing the old top into `under`; an unknown key changes nothing. `settlePile` lands everything. A frame with a flight adds to `flying`. A frame with no flight and a new top card settles, then shows the new top at once. The same `seq` with no event settles. No event, a new `seq` and the same top changes nothing in the air (D198). A new `game` starts again with an empty `under`.

- [ ] **Step 1: Write the failing reducer tests** in `pile-flow.test.ts`, `describe("D286 moves that overlap", ...)`. Cards `RED_5` (start, seq 1), `RED_7` (seq 2), `RAINBOW` (seq 3):
  - `it("keeps the old top until the card lands")`: after seq 2 with a flight, `top.card` is `RED_5` and `flying` has keys `[2]`; after `landPile(flow, 2)`, top is `RED_7`, under is `[RED_5]`, `flying` is empty.
  - `it("shows two overlapping plays in order")`: seqs 2 and 3 both fly; top is still `RED_5`; landing 2 gives `RED_7`; landing 3 gives `RAINBOW` over `[RED_5, RED_7]`.
  - `it("lands older cards first when a later one reports first")`: landing 3 alone gives top `RAINBOW`, under `[RED_5, RED_7]`.
  - `it("reading a notice leaves a card in the air")`: seq 3, no event, same top: `flying` keeps key 2.
  - `it("a resync shows the newest pile at once")`: once with the same seq and no event, once with a new seq, no event and a new top; `flying` is empty both times.
  - `it("a new game starts again")`: `under` and `flying` are empty.
  - `it("holds at most three older cards")`: after five plays, `under` has length 3.
- [ ] **Step 2: Write the failing tilt tests.** In `pile-flow.test.ts`, `describe("D285 one tilt while in the pile", ...)`: a card's `underAngle(key, card.id)` is the same after each of the next two landings, read from `under`. In `pile-memory.test.ts`, change the angle test to play keys 0 to 200, still within 12 degrees.
- [ ] **Step 3: Run** `pnpm --filter @onnu/web exec vitest run test/pile-flow.test.ts test/pile-memory.test.ts`. Expect FAIL (no module `pile-flow`).
- [ ] **Step 4: Implement** `pile-flow.ts` and the new `underAngle`. Re-use `rememberTop`'s three-card limit; delete `rememberTop` and its tests if nothing uses it.
- [ ] **Step 5: Run the same command.** Expect PASS.
- [ ] **Step 6: Write the failing table tests** in `table-pile.test.tsx`:
  - Change `"a played card lands before it shows on the pile"`: after `FLIGHT_MS - 50` the top is still Red 5; after `LANDING_LIMIT_MS` it is Red 7 and no `flight` element is left.
  - `it("D286 a second play does not remove the first card in the air")`: two live plays 100 ms apart give two `flight` elements.
  - `it("D286 a draw during a played card's flight keeps the played card in the air")`.
  - `it("lands at once when the seat it flies from is gone")`: `by` is a player not at the table; the top is the new card without advancing timers.
  - `it("a hidden page settles the pile")`: set `document.hidden`, fire `visibilitychange`; the new top shows and no `flight` is left.
  - Keep the resync, new game and repeated-key tests unchanged.
- [ ] **Step 7: Run** `pnpm --filter @onnu/web exec vitest run test/table-pile.test.tsx`. Expect FAIL.
- [ ] **Step 8: Implement the hook, the piece and the wiring.**
  - `usePileFlow` adjusts state while rendering, as `useDrawnCards` does. It settles when `usePageHidden()` turns true.
  - `PileFlightPiece` takes over today's pile flight unchanged in look for now, without the fade. It calls `onLanded` once: when the animation's `finished` settles, at `LANDING_LIMIT_MS`, or at once if an anchor is missing. Its effect depends on selectors, not objects, so a re-render never restarts it, and it cancels its timer on unmount.
  - `TableScreen` renders one piece per `flying` entry, keyed by `key`, in its own `.flight-layer` that is not keyed by `seq`. `land` changes the pile and removes the piece in the same commit, so there is no gap and no ghost.
  - With reduced motion the flight passed to `usePileFlow` is null.
- [ ] **Step 9: Run** `pnpm check`. Expect PASS, with `table-swap`, `table-draw-landing`, `table-reduced-motion` and `table-notice` unchanged.
- [ ] **Step 10: Commit:** `fix(web): let each played card land before the pile changes (A76, D285, D286)`

### Task 2: The clean landing (D285.1, D285.4)

**Files:**
- Modify: `apps/web/src/table/pile-flight.tsx`, `flights.ts`
- Test: create `apps/web/test/landing-size.test.ts`; modify `table-pile.test.tsx`

**Interfaces:**
- Consumes: `PileFlightPiece` from Task 1.
- Produces, in `flights.ts`: `PILE_LANDING_EASE = [0.34, 1.18, 0.64, 1] as const`; `startScale(sourceWidth: number | null, pileWidth: number): number`.

- [ ] **Step 1: Write the failing tests** in `landing-size.test.ts`, `describe("D285 a card lands at the pile's own size", ...)`: `startScale(54.4, 86.4)` is close to 0.63; `startScale(81.6, 86.4)` is close to 0.944; `startScale(null, 86.4)` is 1; `startScale(54.4, 0)` is 1 (no layout yet).
- [ ] **Step 2: Write the failing table test**: `it("D285 a winning card still flies from an empty hand")`: a live play by me that leaves `hand: []` renders one `flight`.
- [ ] **Step 3: Run** `pnpm --filter @onnu/web exec vitest run test/landing-size.test.ts test/table-pile.test.tsx`. Expect FAIL.
- [ ] **Step 4: Implement.** Set the piece's width to the pile card's computed width, then animate `x`, `y` and `scale` in one `animate` call with two keyframes each. The source width is a hand card's computed width from my hand, and the piece's own CSS width from a seat. Use computed widths, never `getBoundingClientRect`: a tilted card's box is too wide (102 px for 82 in the trial). Two keyframes keep the overshoot on the browser's fast path before Safari 27.3.
- [ ] **Step 5: Run** the same command, then `pnpm check`. Expect PASS.
- [ ] **Step 6: Look at it.** In a temporary Playwright spec, step through one play from a seat and one from the hand at 390 × 844 and 1280 × 800. In the last flying frame the card's box must equal the top card's within 1 px. Compare with row C of `landing-a-b-c-d.jpg`. Delete the spec.
- [ ] **Step 7: Commit:** `fix(web): land played cards at the pile's size with a smaller bounce (A76, D285)`

### Task 3: The tall bar as a stack (D281, D282)

**Files:**
- Create: `apps/web/src/places/draw/scene-stack.tsx`, `apps/web/src/places/bar/tall-bar.tsx`
- Modify: `places/draw/filters.tsx` (`EdgeFilter` takes an optional `origin`), `places/movers.css`, `places/bar/bar.css`, `bar-band.tsx`, `chandelier.tsx` (split into `ChandelierGlow` and `ChandelierLamp`; `Chandelier` still draws both for the wide scene), `seated.tsx` (`Waiter`'s drawing without its moving groups, as `WaiterFigure`), `scene.tsx` (drop `TallRoom`; keep what the wide scene uses)
- Test: create `apps/web/test/scene-stack.test.tsx`, `apps/web/test/filters-hold-still.test.tsx`; modify `scenes-have-movers.test.tsx` (find the frame by `data-testid="scene-frame"`, not `svg.scene-frame`)

**Interfaces (produces):**

```tsx
export function SceneStack(props: { sceneId: string; edge?: number; grain?: number; children: ReactNode }): ReactNode
export function Still(props: { children: ReactNode }): ReactNode // one filtered sheet
export function Mover(props: { className: string; name?: string; children: ReactNode }): ReactNode // HTML, may nest
export function MoverSheet(props: { children: ReactNode }): ReactNode // an unfiltered svg that may spill out
```

`SceneStack` is tall only. It is a `div` with the classes and test id `SceneFrame` has today (`scene-frame`, `still`, `paused`), hidden from readers, with the filter definitions in its first sheet and the grain sheet last. It uses `useEdgesFit`, so a screen past A61's limit draws every sheet without the edge filter.

The bar, back to front: `Still` (field colour, `EyeRoom`, `AtBar`) · `Mover bar-glow` (`ChandelierGlow`) · `Still` (`ChandelierLamp`, `RoomTables`, and `Mopper` in the morning) · `Mover bar-walk-tall` holding `Mover bar-bob-tall` (`WaiterFigure`) · `Still` (`SideTables`, `RoomLight`, `EdgeBacks`, then `TallTable`) · grain.

The movers' distances are in scene units, so they need a unit: `.scene-stack { container-type: size }` and `.scene-mover { --u: max(calc(100cqw / 390), calc(100cqh / 844)) }`. The waiter is drawn with his centre at x 195 of the sheet, not at his old place far off its right edge, so his layer stays one screen wide. His path is `translateX(calc(-1312.5 * var(--u)))` to `translateX(calc(1262.5 * var(--u)))`, 28 s linear, delay -4 s; his bob is `translateY(calc(-5 * var(--u)))`, 0.55 s. Both come from the old numbers times the room's 1.25 scale, with the 562.5 shift taken out of the path. His wobble is an `EdgeFilter` inside his own sheet: frequency 0.0375, scale 2.4, pinned to x 1100, y 200, 300 × 560 in room units.

- [ ] **Step 1: Write the failing stack tests** in `scene-stack.test.tsx`: every `Still` holds a group with `filter="url(#s-edge)"`; no `Mover` has a parent with a `filter`; the grain sheet is last; order on the page equals order in the code; no edge filter at 3008 × 1600 at 2x; `still` under reduced motion; `paused` while hidden.
- [ ] **Step 2: Write the failing guard test** in `filters-hold-still.test.tsx`, `describe("D281 nothing moves inside a filter", ...)`:
  - Read every `places/**/*.css` as text and collect the class names whose rule has an `animation` other than `none`. Expect `bar-glow` and `place-twinkle` among them, so an empty list cannot pass.
  - `NOT_YET` lists the 17 tall scenes still to convert: tea hills and procession, all bands; filter coffee, morning, evening and night; metro, big temple and beach, evening and night.
  - For each of the 28 tall scenes: outside `NOT_YET`, no element with one of those classes has an ancestor with a `filter` attribute. Inside `NOT_YET`, at least one does, so a finished place must leave the list.
- [ ] **Step 3: Run** `pnpm --filter @onnu/web exec vitest run test/scene-stack.test.tsx test/filters-hold-still.test.tsx`. Expect FAIL.
- [ ] **Step 4: Implement** the stack, then the bar on it. The wide bar keeps `SceneFrame` and its classes.
- [ ] **Step 5: Run** the same command, then `pnpm check`. Expect PASS.
- [ ] **Step 6: Compare pictures.** With a temporary Playwright spec on `/scenes`, hold all animations at 10.3 s and picture each bar band on `main` and on this branch, in both engines at 390 × 844 and 3x:
  - Chromium: at most 1% of pixels differ by more than 8 of 255 (the trial's evening: 0.48%).
  - WebKit: differences only from glow and light blending; make a side-by-side sheet of all four bands for Joshua.
  - At 360 × 640 and 430 × 932 the waiter stands where he does on `main`, within 2 px.
  - Every wide bar band is identical.
- [ ] **Step 7: Show Joshua the sheet** and ask by MCQ. Do not go on without his yes (D283).
- [ ] **Step 8: Commit:** `perf(web): take the tall bar's movers out of the edge filter (A76, D281, D282)`

### Task 4: Keep files that never change (D287)

**Files:**
- Create: `apps/web/public/_headers`
- Test: create `apps/web/test/headers.test.ts`

- [ ] **Step 1: Write the failing test**: the file's only rule is `/assets/*`, with exactly `Cache-Control: public, max-age=31556952, immutable`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/headers.test.ts`. Expect FAIL.
- [ ] **Step 3: Create the file.** Run the test again. Expect PASS.
- [ ] **Step 4: Check it is served.** In a temporary Playwright spec on the e2e server, read response headers: a file under `/assets/` has the new header; `/`, `/sw.js` and `/manifest.webmanifest` do not. Delete the spec.
- [ ] **Step 5: Run** `pnpm check`. **Commit:** `perf(web): let browsers keep hashed assets (A76, D287)`

### Task 5: The test page (D284, D288)

**Files:**
- Create: `apps/web/flight-check/index.html`, `main.tsx`, `flight-check.tsx`, `old-bar.tsx` (the bar as `main` drew it, from the wide scene's parts), `frame-stats.ts`, `wrangler.jsonc` (static assets only, name `flight-check`, no bindings), `apps/web/vite.flight-check.config.ts`
- Modify: `apps/web/package.json` (script `flight-check:build`), `apps/web/tsconfig.json`, `.gitignore` (its output folder), `AGENTS.md` (Layout and Commands)
- Test: create `apps/web/test/frame-stats.test.ts`

**Interfaces (produces):** `frameStats(intervals: readonly number[]): { median: number; over25Percent: number; worst: number }`; `passes(stats): boolean`, true when the median is at most 18 and `over25Percent` at most 5.

What the page does: a Start button, then four rounds in the order old, new, new, old. Each round shows the bar evening with the waiter on screen, throws away one warm-up flight, then times 10 flights from start to 120 ms after the landing. It ends on a plain table: old and new, median, frames over 25 ms, worst, pass or fail, screen size and idle frame rate. Results stay on the page: nothing is sent or stored. The card is the small back (no word on it), flown by `PILE_LANDING_EASE`. The page has no title beyond "Flight check" and asks search engines not to index it.

- [ ] **Step 1: Write the failing tests** for `frameStats` and `passes`: twenty intervals of 16.7 pass; the same with two of 40 (10%) fail; a median of 33.3 fails; an empty list fails.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/frame-stats.test.ts`. Expect FAIL. **Implement, run again.** Expect PASS.
- [ ] **Step 3: Build the page.** The Vite config holds a small plugin that fails the build if any bundled module's path contains `/src/content/`. Prove it once by importing `content/words` in `main.tsx`, seeing the build fail, and removing the import.
- [ ] **Step 4: Run** `pnpm check`. Expect PASS. **Commit:** `test(web): add a page that times card flights on a real phone (A76, D284, D288)`

### Task 6: Prove it, then ship

- [ ] **Step 1: On the Mac.** Run the test page in Playwright WebKit, then Chromium with the graphics chip, one at a time. Repeat in WebKit for the other three bar bands. Expect the new version to pass and the old one to fail in WebKit. Paste the numbers.
- [ ] **Step 2: The two-browser game.** `pnpm e2e` passes. Play one game to the end in WebKit with a temporary spec: no page errors.
- [ ] **Step 3: A fresh review** of the whole branch; fix what is real.
- [ ] **Step 4: Joshua puts the page online.** Give him the one deploy command. He opens the AWS account with a budget alert, and looks in the device list for an iPhone 14 and its iOS version (Q52). If there is none, stop and ask by MCQ.
- [ ] **Step 5: The iPhone and the S23.** Joshua opens the page in Safari on the rented iPhone through AWS's own remote screen, taps Start and sends a screenshot of the table. Then the same on his S23 (Q54). No automation is needed, because the page times itself.
- [ ] **Step 6: Judge by D284.** Write both results into the spec. If the iPhone fails, or the old version is smooth there too, stop: say so plainly and bring the next options by MCQ.
- [ ] **Step 7: Joshua takes the page down** and, on a pass, merges and deploys. Check read-only that the live site serves the new assets and that `curl -I` on one shows the D287 header.
- [ ] **Step 8: Update** the A76 row, Q52 and Q54, and project memory. Then ask about Q53 with clips, and write the plan for the next places.

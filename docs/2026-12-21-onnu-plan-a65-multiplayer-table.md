# The table with three to six players (A65) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phones, three to six players fit the table: slim opponent chips, the opponents listed clockwise from you, a direction badge on the draw deck, and a smaller turn marker, with Draw and Pass on screen at 360x640.

**Architecture:** Web only; no rules, server or protocol change. The order is a pure function (`opponentsClockwise`). The chip, the smaller marker and the badge are CSS inside `@media (max-width: 700px)` (badge: always) over today's markup, so the laptop table does not change. The badge is one small component drawn inside the draw deck. Fit is checked by a Playwright spec that runs apart from `pnpm check`.

**Tech Stack:** TypeScript, React 19, Vitest on happy-dom (CSS is read as text, see `test/layout-css.test.ts`), Playwright for the real-screen fit.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A65 (approved by Joshua, 21 Dec 2026): D250 to D254, Q43 to Q45; D23 and D99 revised in place. Mockups: `docs/mockups/table/multiplayer-*` (open `multiplayer-index.html`). Draft with the history: `docs/2026-12-20-onnu-multiplayer-table-spec.md`.

**Branch:** `feat/a65-multiplayer-table`, cut from `main` (the checkout is on `main`, and CLAUDE.md forbids work there). One commit per task, only when Joshua asks, no `Co-Authored-By` or "Generated with" lines (CLAUDE.md beats the default attribution).

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, no emojis, files under about 200 lines, kebab-case file names. No new dependency.
- Test first: write it, see it fail for the right reason, then the code. A `describe` names its D-number. Player ids `"a"`, `"b"`; no personal words in tests or code (tests.md, CLAUDE.md surprise rules).
- Flat only (D18): no gradients, glows or blurred shadows; hard "lip" shadows are fine (ui.md).
- Chip (D250): `.opponent` 5.4rem wide, padding `0.25rem 0.4rem 0.2rem`, gap `0.05rem`, radius `0.8rem`, row gap `0.4rem`; avatar `2.4rem`; name `0.8rem`; card backs not shown; count badge on the avatar's lower-left corner (A66; first built at the chip's bottom-left): `top: 1.55rem`, `left: calc(50% - 1.7rem)` on `.opponent-cards`. Only at `max-width: 700px`.
- Marker (D254): the chappal is `1.5rem` wide on phones (was `2.2rem`) and stays at the top-right of a chip. The `seat-anchors.ts` insets stay unless Task 4's check shows a collision.
- Badge (D253): 1.6rem circle, top `1.2rem` below the deck's top, centred, paper fill, `2.5px` ink border, `var(--lip)` shadow, ring-arrow `62%` of the circle. Drawn only when `view.players.length >= 3`. `direction: 1` is clockwise; `-1` mirrors it.
- Order (D252): the first chip plays after the viewer in the current direction; the viewer is left out; a spectator or an unknown viewer gets seat order.
- Fit (D251): Draw and Pass on screen at 360x640, 390x664 and 412x780 for 2 to 6 players. A shortfall is written down, not hidden.
- Done = `pnpm check` output shown for every task. Joshua starts dev servers and runs `pnpm e2e` and the fit spec himself (CLAUDE.md).

## Review Focus

- A spectator (`me` is `null`) at a 3+ player table: the order is plain seat order and nothing throws (Task 1).
- A viewer id that is not in `players`: every player is listed in seat order, none dropped (Task 1).
- Direction `-1` at a 2-player table: still no badge (Task 3).
- A long name must not widen a chip: it ends in an ellipsis (Task 2).
- Laptop widths must not change: no `.opponent` rule outside the media query (Task 2).
- The badge must not take a tap or block the deck's flights: `pointer-events: none`, and the pile keeps `data-anchor="deck"` (Task 3).

## File Structure

| File | Change |
|---|---|
| `apps/web/src/table/opponent-order.ts` | New. `opponentsClockwise` |
| `apps/web/src/table/opponents.tsx` | Use it |
| `apps/web/src/table/opponent-chip.css` | New. Phone chip and the smaller chappal's pin lives with it |
| `apps/web/src/table/chappal-marker.css` | Phone width `1.5rem` |
| `apps/web/src/table/direction-badge.tsx`, `direction-badge.css` | New. The badge |
| `apps/web/src/table/piles.tsx` | Draw the badge inside `.deck` |
| `apps/web/src/main.tsx` | Import the two new stylesheets after `table.css` |
| `apps/web/test/css-text.ts` | New. `read` and `block` moved out of `layout-css.test.ts` |
| `apps/web/e2e/phone-fit.spec.ts` | New. The fit measurement |

---

### Task 1: Opponents clockwise from you (D252)

**Files:**
- Create: `apps/web/src/table/opponent-order.ts`
- Modify: `apps/web/src/table/opponents.tsx` (the `others` line)
- Test: `apps/web/test/opponent-order.test.ts`, `apps/web/test/opponents-order.test.tsx`

**Interfaces:**
- Produces: `opponentsClockwise(players: SpectatorView["players"], me: string | null, direction: 1 | -1): SpectatorView["players"]`. It never mutates `players`.

- [ ] **Step 1: Create the branch.** `git switch -c feat/a65-multiplayer-table` from `main`. Run `git status` and confirm only the untracked docs and mockups and the A65 spec edit are present.
- [ ] **Step 2: Write the failing tests.** In `opponent-order.test.ts`, `describe("D252 opponents run clockwise from you")` with players `a, b, c, d` (7 cards each) and these cases (each an `it` named as the rule):
  - `("b", 1)` gives `["c", "d", "a"]`.
  - `("b", -1)` gives `["a", "d", "c"]`.
  - `(null, 1)` and `(null, -1)` give `["a", "b", "c", "d"]` (a spectator keeps seat order).
  - `("z", 1)` (not seated) gives all four in seat order.
  - Two players `a, b`: `("a", 1)` and `("a", -1)` both give `["b"]`.
  - The input array is unchanged afterwards.
- [ ] **Step 3: Write the failing component test.** In `opponents-order.test.tsx`, render `<Opponents view={spectatorView({ players: [a, b, c, d], direction: -1, turn: "a" })} seats={four MemberSummary rows named "Player A".."Player D"} me="c" crying={new Set()} />` (fixtures from `test/frames.ts`) and assert the list items read, in order, `Player B`, `Player A`, `Player D`. Add the same with `direction: 1`: `Player D`, `Player A`, `Player B`.
- [ ] **Step 4: Run both; expect FAIL** (`opponent-order` does not exist; the component lists seat order). `pnpm --filter @onnu/web exec vitest run test/opponent-order.test.ts test/opponents-order.test.tsx`.
- [ ] **Step 5: Implement `opponentsClockwise`.** Find the viewer's index; if `me` is `null` or not found, return a copy of `players` without the viewer (seat order). Otherwise step from the viewer by `direction` with the same modulo as `seatAfter` in `packages/rules/src/turn-order.ts`, `players.length - 1` times. Use it in `opponents.tsx` in place of the `filter`.
- [ ] **Step 6: Run the two tests and `pnpm check`; expect PASS.** The existing `table-screen.test.tsx` opponent test (viewer `a`, direction 1) must still pass unchanged.
- [ ] **Step 7: Commit** when Joshua asks: `feat(web): list the opponents clockwise from you (A65, D252)`.

### Task 2: Slim chips and a smaller turn marker on phones (D250, D254)

**Files:**
- Create: `apps/web/src/table/opponent-chip.css`, `apps/web/test/css-text.ts`
- Modify: `apps/web/src/table/chappal-marker.css`, `apps/web/src/main.tsx` (import after `table.css`), `apps/web/test/layout-css.test.ts` (import the moved helpers)
- Test: `apps/web/test/opponent-chip-css.test.ts`

**Interfaces:**
- Produces: `read(path: string): string` and `block(css: string, query: string): string` from `test/css-text.ts`, the two helpers now in `layout-css.test.ts`.

- [ ] **Step 1: Move `read` and `block` into `test/css-text.ts`**, export them, and import them in `layout-css.test.ts`. Run that file; expect PASS (no behaviour change).
- [ ] **Step 2: Write the failing test** `describe("D250 the phone opponents are slim chips")` in `opponent-chip-css.test.ts`, reading `src/table/opponent-chip.css` and `src/table/chappal-marker.css`:
  - Nothing before the first `@media` is a rule (strip comments; what is left is empty), so the laptop table is unchanged.
  - The `(max-width: 700px)` block holds `.opponent` with `width: 5.4rem`, `padding: 0.25rem 0.4rem 0.2rem`, `border-radius: 0.8rem`; `.opponents` with `gap: 0.4rem`; `.opponent .backs` with `display: none`.
  - `.opponent-cards` is `position: absolute` with `top: 1.55rem` and `left: calc(50% - 1.7rem)` (A66); `.opponent .count` is the ink badge (`background: var(--ink)`, `border-radius: 99px`).
  - `.opponent .avatar-spot svg` is `2.4rem` square; `.opponent-name` has `overflow: hidden` and `text-overflow: ellipsis` (a long name does not widen a chip).
  - The file contains no `!important` and no `gradient`, `blur` or `glow`.
  - `describe("D254 the turn marker is smaller on phones")`: `chappal-marker.css` has `.chappal-marker` with `width: 1.5rem` inside the phone block, and the base rule still says `2.2rem`.
- [ ] **Step 3: Run it; expect FAIL** (file and rules missing).
- [ ] **Step 4: Write `opponent-chip.css`** with the values above inside `@media (max-width: 700px)`: the count badge is `min-width: 1.3rem; height: 1.3rem`, centred, `font-size: 0.75rem; font-weight: 700`, white on `var(--ink)`. `.opponent` needs `position: relative`. Add the phone width to `chappal-marker.css`. Import `./table/opponent-chip.css` in `main.tsx` right after `table.css` (later wins at equal specificity, so no `!important`).
- [ ] **Step 5: Run the new test and `pnpm check`; expect PASS.** `deal-layer.css` hides `.opponent-cards` during the deal; that still works because the badge lives in `.opponent-cards`.
- [ ] **Step 6: Commit** when Joshua asks: `feat(web): slim opponent chips and a smaller turn marker on phones (A65, D250, D254)`.

### Task 3: The direction badge on the deck (D253)

**Files:**
- Create: `apps/web/src/table/direction-badge.tsx`, `apps/web/src/table/direction-badge.css`
- Modify: `apps/web/src/table/piles.tsx` (inside `.deck`, after the layers), `apps/web/src/main.tsx` (import)
- Test: `apps/web/test/table-direction.test.tsx`

**Interfaces:**
- Produces: `MIN_PLAYERS_FOR_DIRECTION = 3` and `DirectionBadge({ direction }: { direction: 1 | -1 }): ReactNode` from `direction-badge.tsx`. `piles.tsx` renders it only when `view.players.length >= MIN_PLAYERS_FOR_DIRECTION`.

- [ ] **Step 1: Write the failing tests** `describe("D253 the direction badge")`, using `tableOf` and `playerView` (fixtures in `test/table-fixtures.tsx`, `test/frames.ts`):
  - At a 2-player view (players `a`, `b`), `queryByTestId("direction-badge")` is `null`, for direction `1` and for `-1`.
  - At 3 players with direction `1`: `getByTestId("direction-badge")` has `data-direction="clockwise"` and the accessible name "Play goes clockwise".
  - With direction `-1`: `data-direction="anticlockwise"`, name "Play goes the other way".
  - At 6 players it is present.
  - It is inside the draw pile: `within(getByTestId("draw-pile")).getByTestId("direction-badge")`, and the pile keeps `data-anchor="deck"`.
- [ ] **Step 2: Run it; expect FAIL** (no such test id).
- [ ] **Step 3: Implement.** `DirectionBadge` renders `<span class="direction-badge" data-testid="direction-badge" data-direction role="img" aria-label>` holding an inline SVG, `viewBox="0 0 24 24"`, two ink strokes of width 3 with round caps and joins: the arc `M20 12a8 8 0 1 1-2.6-5.9` and the head `M19.5 2.5v5.5h-5.5`, `stroke="currentColor"`. The anticlockwise state is a CSS mirror, `scale: -1 1` on the svg. Words as named constants, not inline.
- [ ] **Step 4: Write `direction-badge.css`** with the badge values from Global Constraints and `pointer-events: none`; `.deck` already has `position: relative`. Import it in `main.tsx`. Use `piles.tsx` to gate on the constant.
- [ ] **Step 5: Run the tests and `pnpm check`; expect PASS.** `piles.tsx` must stay under about 200 lines (85 today).
- [ ] **Step 6: Commit** when Joshua asks: `feat(web): a direction badge on the draw deck for three or more players (A65, D253)`.

### Task 4: Measure the fit on real screens (D251, Q43, Q45)

**Files:**
- Create: `apps/web/e2e/phone-fit.spec.ts`
- Modify: `docs/2026-11-27-onnu-design.md` (statuses, Q43, Q45, only from the evidence below)

**Interfaces:**
- Consumes: `openTable(browser, players)` from `e2e/table-scenes.ts` (a started table; the first player's page is returned).

- [ ] **Step 1: Write the spec.** For `players` of 2, 3, 4, 5, 6 and for each size 360x640, 390x664, 412x780: open the table, `page.setViewportSize`, and `expect.soft` that the bottom of the `draw` and `pass` test-id buttons is at or above the viewport height. Add 1440x900 for 6 players (two rows of opponents, still fitting). One `test` per player count; close the contexts at the end.
- [ ] **Step 2: Joshua runs it.** `pnpm --filter @onnu/web exec playwright test e2e/phone-fit.spec.ts`. Expected: every soft check passes. A failure is a shortfall: record the size and player count in the spec; do not loosen the check.
- [ ] **Step 3: Look at it.** Take screenshots at 360x640, 390x664 and 412x780 for 3, 4 and 6 players, with an opponent's turn showing, and compare them with `multiplayer-A-*` mockups. Check that the chappal covers neither the count badge nor the name (D254's re-check of the `seat-anchors.ts` insets), that the badge sits above "Onnu" without touching it, and that the laptop table at 1440x900 is unchanged for 3 and 4 players.
- [ ] **Step 4: Update the spec from what was seen.** In the main spec, D250 to D254 get "built and measured, [date]" only for what passed, with the numbers; Q43 closes with the 5 and 6 player result; Q45 closes for the reversed arrow and the 5-player table if Step 3 covered them (a reversed arrow needs a Thirumbu played at a 3+ table, or a test frame).
- [ ] **Step 5: Run `pnpm check`; expect PASS.** `pnpm e2e` (the two-player game) is run by Joshua once at the end.
- [ ] **Step 6: Commit** when Joshua asks: `test(web): measure the phone fit for two to six players (A65, D251)`.

## Self-review (done on 21 Dec 2026)

- **Spec coverage:** D250 Task 2; D251 Task 4; D252 Task 1; D253 Task 3; D254 Task 2 (CSS) and Task 4 (insets re-checked). Q43 and Q45 Task 4. Q44 (a real iPhone and the S23) is Joshua's and has no task.
- **Types:** `opponentsClockwise` takes and returns `SpectatorView["players"]`, which is what `Opponents` already holds. `direction` is `1 | -1` as in `SpectatorView`.
- **Not in this plan:** the laptop chip (unchanged), any rules or server work, the Home or lobby screens.
- **Calls this plan makes that the spec does not state, confirmed by Joshua by MCQ on 21 Dec 2026:** the smaller chappal applies on phones only, so the laptop keeps `2.2rem`, and it also shrinks the hand's marker on phones; the direction badge is drawn at every width, not only on phones, although it was drawn only on phone-sized frames (Task 4 looks at the laptop). Execution: native, in this session, then one fresh reviewer on the whole branch.

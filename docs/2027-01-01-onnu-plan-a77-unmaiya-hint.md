# Unmaiya? pair hint: implementation plan (A77)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When holding two or more Unmaiya? is what makes one playable, a line above the hand says so.

**Architecture:** A pure function reads the `PlayerView` and returns how many copies to name, or null. `SeatControls` draws the pill from it inside `.hand-seat`, and CSS alone places it on a laptop and a phone.

**Tech Stack:** React 19, CSS, Vitest on happy-dom, Playwright for measuring.

**Spec:** `docs/2026-11-27-onnu-design.md`, section A77 (D289 to D292).

## Global Constraints

- Branch `feat/a77-unmaiya-pair-hint`. Commit only when Joshua asks; no `Co-Authored-By` or "Generated with" lines.
- Exact text: `2 Unmaiya?: play one as a wild`, with the number of copies held. It is built in `apps/web/src/content/words.ts`.
- Flat only (D18). No new dependency, no `any`, no `as` casts, files under ~200 lines.
- `packages/rules`, `packages/protocol` and `apps/server` do not change.
- Done means `pnpm check` passes, output pasted.

## Review Focus

1. Two cards in hand, both Unmaiya?: the pill and the Onnu! toggle both show, and the pill clears your character (Tasks 1 and 2).
2. The second copy is still flying to the hand: no pill until it lands (Task 1).
3. The deal is running: no pill (Task 1).
4. Two copies under a Kovam silence, or with cards waiting to be taken: none is playable, so no pill (Task 1).
5. A 20-card hand on a 360 × 640 phone: Draw and Pass stay on screen (Task 2).

---

### Task 1: The pill and when it shows (D289, D290)

**Files:**
- Modify: `apps/web/src/table/play-steps.ts`, `apps/web/src/content/words.ts`, `apps/web/src/table/seat-controls.tsx`
- Test: `apps/web/test/play-steps.test.ts`, `apps/web/test/table-unmaiya.test.tsx`

**Interfaces:**
- Produces: `pairWildCount(view: PlayerView): number | null` in `play-steps.ts`; `pairWild(count: number): string` in `words.ts`; an element with `data-testid="pair-wild"` and class `pair-wild`, the first child of `.hand-seat`.

- [ ] **Step 1: Write the failing tests for `pairWildCount`**, in `describe("D290 when two Unmaiya? make one a wild")`. Base view: your turn, no stack, hand of `unmaiya-1`, `unmaiya-2` and a red 2, both Unmaiya? playable.

| Test | Change to the base | Result |
|---|---|---|
| counts a pair | none | `2` |
| counts three | add `unmaiya-3`, playable | `3` |
| counts a pair made by a draw | only `unmaiya-2` playable, `drawnCardId: "unmaiya-2"` | `2` |
| says nothing with one | one Unmaiya? in hand, marked playable | `null` |
| says nothing facing a Neraiya | `stack: { count: 4, from: "b", bounced: false }` | `null` |
| says nothing when none is playable, as under a silence | `playableCardIds: []` | `null` |
| says nothing on another turn | `turn: "b"` | `null` |
| says nothing once the game is over | `status: "finished"` | `null` |

- [ ] **Step 2: Write the failing table tests** in `table-unmaiya.test.tsx`, `describe("D289 the line that explains a pair")`:
  - "says how many I hold": `getByTestId("pair-wild").textContent` is `"2 Unmaiya?: play one as a wild"`.
  - "is not there when I face a Neraiya": `queryByTestId("pair-wild")` is null.
  - "waits for the drawn card to land": render `SeatControls` with `arriving={new Set(["unmaiya-2"])}`, null; rerender with an empty set, shown.
  - "waits for the deal": the same with `dealing={true}`, null.

- [ ] **Step 3: Run them.** `pnpm --filter @onnu/web exec vitest run test/play-steps.test.ts test/table-unmaiya.test.tsx`. Expected: the new tests fail because `pairWildCount` and the pill do not exist.

- [ ] **Step 4: Implement.** Name the 2 as a constant. `SeatControls` draws the pill only when `pairWildCount(view)` is not null, `dealing` is false and `arriving` is empty.

- [ ] **Step 5: Run the same command.** Expected: all pass.

### Task 2: Where it sits (D291)

**Files:**
- Create: `apps/web/src/table/pair-wild.css`, imported in `apps/web/src/main.tsx` (`hand.css` is near the 200-line limit)
- Test: `apps/web/test/layout-css.test.ts`, and a throwaway browser script outside the repo

**Interfaces:**
- Consumes: class `pair-wild` inside `.hand-seat` (Task 1).

- [ ] **Step 1: Write the failing CSS test**, `describe("D291 the pair line keeps clear of your character")`: in the phone block `.pair-wild` has `position: absolute` and a `right`, so it adds no height; in the `(min-width: 701px)` block its `left` is a `max(50%, …)`, and `.hand-seat:has(.pair-wild)` has a `margin-top`.

- [ ] **Step 2: Run it.** `pnpm --filter @onnu/web exec vitest run test/layout-css.test.ts`. Expected: fails.

- [ ] **Step 3: Write the CSS.** White, `3px solid var(--ink)`, fully round, one line, no taps (`pointer-events: none`). It sits at `bottom: 100%` of `.hand-seat` in both layouts, because your character hangs from the same edge and must not move. Phone: `font-size: 0.72rem`, `right: 0.3rem`. Laptop: the smallest `left` in the `max()` is your character's right edge (3.25rem + 56px) plus a small gap plus half the pill. **Changed after review:** that holds from 800 px of window height; below it the pill stands beside "Your turn" with no gap, because the gap pushed Draw and Pass off a short window.

- [ ] **Step 4: Run it again.** Expected: passes.

- [ ] **Step 5: Measure in Chromium and WebKit**, with the real components and fake frames: 2, 7 and 20 cards at 360 × 640 (six players), 360 × 740 (two players) and 1280 × 760 (two players). Pass: the pill's box overlaps none of `.own-character`, `.turn-pill`, `.last-move-line`, `.chappal-marker` or a hand card; it is inside the window; on the phones Pass ends at the same height with and without the pill, and on every size it is on the screen. Look at each screenshot.

- [ ] **Step 6: Run `pnpm check` and `pnpm e2e`.** Expected: both pass. Mark A77 built in the spec's amendment table. Show Joshua the screenshots, then ask before committing.

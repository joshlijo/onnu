# The cards tidied (A46) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One name box and letter size on all eight signature cards, corner symbols that look the same size, a new Rainbow da, and fixed drawings on Thirumbu, Addi venuma and Unmaiya?.

**Architecture:** Web art only, in `apps/web/src/cards/`. No rules, server, protocol or card-id changes.

**Tech Stack:** TypeScript, React 19 SVG, Vitest on happy-dom.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A46: D182–D186 (D19, D158 and D164 revised). The approved drawing is `docs/mockups/cards/tidy-final.html`: open its source for any SVG detail.

**Branch:** `feat/a46-card-tidy`. One commit for the whole plan, only when Joshua asks, no co-author lines.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- Flat only (D18): no gradient, no filter on any card.
- Numbers are named constants. All positions are in the card's own units (100 by 148).
- Names stay in `POWER_NAME` (`card-label.ts`); no words move.
- Done = `pnpm check` output shown, plus `pnpm e2e` once.

## Review Focus

- The two longest names (Rainbow da, Addi venuma) fit inside the 74-wide box at 10.5.
- A dimmed (not playable) card still washes the whole face.
- At hand size on a 360 px phone the tiny rainbow and Kovam's teeth still read.
- The chappal turn marker on the table looks as before (it shares `ChappalArt`).
- Number cards are pixel for pixel unchanged.

---

## File Structure

| File | Change |
|---|---|
| `apps/web/src/cards/card.tsx` | Task 1: one name box, drawing position, corner inset |
| `apps/web/src/cards/corner-symbol.tsx` | Task 2: even symbols |
| `apps/web/src/cards/faces/rainbow-da.tsx` | Task 3: redrawn (split the sun into `faces/rainbow-sun.tsx`) |
| `apps/web/src/cards/faces/thirumbu.tsx`, `addi-venuma.tsx`, `unmaiya.tsx` | Task 3: fixes |
| `apps/web/test/card.test.tsx` | Tasks 1 and 2 |
| `docs/2026-11-27-onnu-phone-checklist.md` | Task 4: rows CT1, CT2 |

---

### Task 1: One name box (D182)

**Files:** Modify `apps/web/src/cards/card.tsx`; test `apps/web/test/card.test.tsx`.

**Interfaces:**
- Produces: the name box is `<rect data-testid="name-box">`.

- [ ] **Step 1: Write the failing test.** In `card.test.tsx`, delete the tests "sets only its own name at 10.5" and "keeps every other pill exactly as before" and add:

```tsx
describe("D182 one name box", () => {
  it("every power card has the same box and letter size", () => {
    for (const card of DECK) {
      if (card.kind === "number") continue
      const container = renderCard(card)
      const box = container.querySelector("[data-testid='name-box']")
      expect(["x", "y", "width", "height"].map((name) => box?.getAttribute(name))).toEqual([
        "13",
        "100",
        "74",
        "19",
      ])
      const label = [...container.querySelectorAll("text")].find(
        (text) => text.getAttribute("y") === "113.2"
      )
      expect(label?.getAttribute("font-size")).toBe("10.5")
      container.remove()
    }
  })

  it("corner symbols sit 7 in from their corners", () => {
    const symbol = renderCard({ id: "neraiya-1", kind: "neraiya" }).querySelector(
      "[data-testid='corner-symbol']"
    )
    expect([symbol?.getAttribute("x"), symbol?.getAttribute("y")]).toEqual(["7", "7"])
  })
})
```

- [ ] **Step 2:** `pnpm --filter @onnu/web exec vitest run test/card.test.tsx`. Expected: both new tests fail.
- [ ] **Step 3: Implement.** Remove `NameStyle`, `DEFAULT_NAME` and `NAME_STYLES`. Constants: `NAME_BOX = { x: 13, y: 100, width: 74, height: 19 }` (radius half the height), `NAME_FONT_SIZE = 10.5`, `NAME_BASELINE_Y = 113.2`, `ART = { x: 10.5, y: 17.75, size: 79 }`, `CORNER = { inset: 7, size: 18 }`.
- [ ] **Step 4:** Run the same command. Expected: PASS.

### Task 2: Even corner symbols (D183)

**Files:** Modify `apps/web/src/cards/corner-symbol.tsx`; test `apps/web/test/card.test.tsx`.

**Interfaces:**
- `CornerSymbol({ kind, x, y, size })` keeps its signature.

- [ ] **Step 1: Write the failing test.**

```tsx
describe("D183 even corner symbols", () => {
  const symbolOf = (card: CardData): Element | null =>
    renderCard(card).querySelector("[data-testid='corner-symbol']")

  it("Rainbow da shows a tiny rainbow, not dots", () => {
    const symbol = symbolOf({ id: "rainbow-da-1", kind: "rainbow-da" })
    expect(symbol?.querySelectorAll("circle").length).toBe(0)
    expect(symbol?.querySelectorAll("path").length).toBe(4)
  })

  it("lined symbols paint the same line weight", () => {
    const painted = (card: CardData): number => {
      const group = symbolOf(card)?.querySelector("g")
      const scale = Number(/scale\(([\d.]+)\)/.exec(group?.getAttribute("transform") ?? "")?.[1])
      const width = group?.querySelector("[stroke-width]")?.getAttribute("stroke-width")
      return Number(width) * scale
    }
    expect(painted({ id: "red-poda-1", kind: "poda", colour: "red" })).toBeCloseTo(2.9, 1)
    expect(painted({ id: "red-kovam-1", kind: "kovam", colour: "red" })).toBeCloseTo(2.9, 1)
    expect(painted({ id: "unmaiya-1", kind: "unmaiya" })).toBeCloseTo(2.9, 1)
  })
})
```

- [ ] **Step 2:** Run the card tests. Expected: both fail.
- [ ] **Step 3: Implement.**
  - `LINE_WEIGHT = 2.9`. `SCALE`: poda 0.84, thirumbu 0.86, konjo 1.12, neraiya 1.12, kovam 0.94, addi-venuma 0.9, unmaiya 0.9.
  - Every kind but `rainbow-da` is wrapped in `<g transform="translate(12 cy) scale(k) translate(-12 -cy)">`, `cy` 14 for addi-venuma (its view box is 24 by 28), else 12. Its stroke width is `LINE_WEIGHT / k`.
  - New paths: thirumbu `M5 8h13M14.5 4.5L18 8l-3.5 3.5M19 16H6M9.5 12.5L6 16l3.5 3.5`; kovam `M5 12h14M8.5 7v10M12 7v10M15.5 7v10`. All other shapes unchanged.
  - rainbow-da: four arcs, colours `#ff6b6b #ffbf3f #37c28a #6a8bff`, radius `10.5 - 2.7 * index`, stroke width 2.7, `M(12-r) 17.5 A r r 0 0 1 (12+r) 17.5`, no fill.
- [ ] **Step 4:** Run the card tests. Expected: PASS.

### Task 3: The four drawings (D184, D185)

**Files:** Modify `faces/rainbow-da.tsx`, `faces/thirumbu.tsx`, `faces/addi-venuma.tsx`, `faces/unmaiya.tsx`; create `faces/rainbow-sun.tsx`.

These are drawings, so the check is by eye against the mockup (Task 4); the existing deck render and no-gradient tests guard them.

- [ ] **Step 1: Thirumbu.** Replace the two head paths (`M68 18l9 8-11 4`, `M32 92l-9-8 11-4`) with filled triangles, fill and stroke `ink`, stroke width 3, round joins: `M80 30.4L65.4 26.2L77.2 15.4Z` and `M20 79.6L34.6 83.8L22.8 94.6Z`.
- [ ] **Step 2: Addi venuma.** Replace the dashed arc and its head, still drawn before the chappal: `M85 76C101 54 98 18 70 13` stroke 5.5, round cap, no fill; head `M60 12L73 4L73 22Z` filled, stroke 3, round joins.
- [ ] **Step 3: Unmaiya?.** Wall `height` 96 to 80; highlight `M36 20v70` to `M36 20v62`; `FINGERTIP_ROWS` to `[60, 70, 80]`.
- [ ] **Step 4: Rainbow da.** The rainbow and clouds sit in `<g transform="translate(0 11)">`; the sun is outside it.
  - Outline: `M23 68A27 27 0 0 1 77 68`, stroke `ink`, width 30.
  - Bands: radius 36, 30, 24, 18 about (50, 68), width 6, colours as today.
  - Feet: `M8 68h30M62 68h30`, stroke `ink` 3.4, round cap.
  - Clouds at (23, 71) and (77, 71), white fill, `ink` 3.4, round joins: `M-13 11C-23 11-23-5-12-5-11-18 10-19 11-6 23-8 24 11 13 11Z`.
  - Each cloud's face, centre (x, 70): eyes at x∓5, r 2.4; mouth `M(x-4) 75q4 4 8 0` width 2.4; blush ellipses at x∓10, y 75, rx 3.2, ry 2.
  - `RainbowSun({ ink })` at (77, 20): eight rays at 45° steps, `M77 7.5v-2.5` rotated about the centre, width 3; disc r 9, fill `#ffbf3f`, stroke 3.2; face `M72.5 18.8q2-2.5 4 0M77.5 18.8q2-2.5 4 0M73.8 22.8q3.2 3.2 6.4 0`, width 1.7.
- [ ] **Step 5:** Run the card tests. Expected: PASS.

### Task 4: Look, check, record (D186)

- [ ] **Step 1:** Render the eight real `<Card>` components to a PNG with a throwaway script in the scratchpad (Vite `ssrLoadModule`, then a Playwright screenshot) and compare it by eye with `tidy-final.html`. Show it to Joshua.
- [ ] **Step 2:** Add checklist rows to the phone checklist: **CT1** a hand holding Thirumbu, Rainbow da and Addi venuma: no name touches a corner symbol. **CT2** the same cards on the pile and in the result screen look like `tidy-final.html`.
- [ ] **Step 3:** `pnpm check`, then `pnpm e2e`. Show both outputs.
- [ ] **Step 4:** Commit when Joshua says yes: `feat(web): tidy the signature cards (A46, D182-D185)`.

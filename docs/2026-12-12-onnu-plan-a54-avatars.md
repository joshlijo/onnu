# A54: New Avatars Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The eight avatars become painted little characters with five moods and small motion, asleep in the lobby when away, with your own character above your hand.

**Architecture:** Each animal is one data module of hand-cut SVG parts; `Avatar` puts them together for a mood. Moods are decided by two pure functions from what the web app already has (view, presence, last event). No server, protocol or rules change.

**Tech Stack:** React, SVG, CSS animations, Vitest on happy-dom, Playwright for one-off measuring. No new dependency.

**Spec:** `docs/2026-11-27-onnu-design.md`, section "New avatars (A54)", D228–D236. Approved pictures: `docs/mockups/avatars/`.

## Global Constraints

- Branch `feat/a54-avatars`. Never `main`.
- Commit only when Joshua says yes, one commit per part (three parts). No `Co-Authored-By` or "Generated with" lines. Joshua pushes and deploys.
- A task is done only when `pnpm check` passes; show the output.
- No `any`, no `as` casts (`as const` is fine), no `!`, no new dependency. Files under about 200 lines.
- The eight ids, `AVATAR_PATTERN`, the plain circle for an unknown id and `aria-hidden` on the art stay.
- No live filter (`feTurbulence`, `feDisplacementMap`) in an avatar (D235).
- Only `transform` and `opacity` move (D97); nothing moves under reduced motion (D98).
- Player names and ids in tests stay neutral.
- TDD: write the test, see it fail, then write the code.

## Review Focus

1. An avatar id this build does not know, asked for with a mood: the plain circle, no crash (Task 2).
2. The same animal twice on one screen: each keeps its own clip, neither goes blank (Task 2).
3. A new frame arrives within three seconds of a big draw: the character keeps crying its full time; a reconnect or a rematch starts none (Task 5).
4. A 360 px phone with the turn pill, the forced pill and a long hand: your character covers nothing (Task 7).
5. You change your avatar during a game: your own character changes too (Task 7).

## The drawing source

`docs/mockups/avatars/art.js` holds the approved coordinates, colours and layering. Port from it; do not redraw. The approved variants are `V.tooth = "t3"`, `V.tongue = "g3"`, `V.fox = "e1"`, `V.panda = "flower"`. Ignore the other variants and `glasses`.

How it lays out, in a `-2 -2 104 104` view box: disc (radius 50 at 50,50), then the body (`body()`), then the head group `translate(13 8) scale(.74)` (`skull`, then `face()`), then what is worn, then the mood's extras. The cat's scarf is in disc coordinates; every other worn thing is inside the head group. The dog's blush differs from the others (`bl`).

## File map

| File (in `apps/web/src`) | Responsibility |
|---|---|
| `avatars/outline.ts` (new) | pure: a hand-cut path from an outline, and grain speckle |
| `avatars/paint.tsx` (new) | shared pieces: shape, disc with grain, body, blush |
| `avatars/face.tsx` (new) | eyes, mouths and the mood faces |
| `avatars/character.ts` (new) | the `Character` type |
| `avatars/art/<id>.tsx` (new, eight) | one animal each |
| `avatars/avatar-art.tsx` | ids, `INK`, the registry of the eight |
| `avatars/avatar.tsx` | puts a character together for a mood |
| `avatars/mood.ts`, `avatars/extras.tsx` (new) | mood order; hat, tears, z marks, sparks |
| `table/crying.ts`, `table/use-crying.ts` (new) | who cries after an event, and for how long |
| `table/own-character.tsx`, `.css` (new) | your character above your hand |
| `avatars/avatar.css` (new) | motion |

---

## Part 1: the art at rest (one commit)

### Task 1: Hand-cut outlines (D235)

**Files:**
- Create: `apps/web/src/avatars/outline.ts`
- Test: `apps/web/test/outline.test.ts`

**Interfaces:**
- Consumes: `rough`, `blob`, `marks`, `Point` from `apps/web/src/places/draw/paths.ts`.
- Produces:
  - `type Segment = readonly number[]` (2 numbers a line, 4 a quadratic, 6 a cubic; absolute)
  - `outline(start: Point, segments: readonly Segment[], seed: number, closed?: boolean): string`
  - `oval(cx: number, cy: number, rx: number, ry: number, seed: number): string`
  - `grain(seed: number): string`
  - `JITTER = 0.6`, the edge wobble in box units

- [ ] **Step 1: Failing tests**

```ts
describe("D235 hand-cut outlines", () => {
  const square: Segment[] = [[10, 0], [10, 10], [0, 10], [0, 0]]

  it("draws the same path for the same seed and another for another", () => {
    expect(outline([0, 0], square, 3)).toBe(outline([0, 0], square, 3))
    expect(outline([0, 0], square, 3)).not.toBe(outline([0, 0], square, 4))
  })

  it("keeps every point within the jitter of the true curve", () => {
    const numbers = (outline([0, 0], [[10, 0]], 1, false).match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      expect(Math.abs(numbers[i + 1] ?? 9)).toBeLessThanOrEqual(JITTER + 0.05)
    }
  })

  it("closes a closed outline and leaves an open one open", () => {
    expect(outline([0, 0], square, 1).endsWith("Z")).toBe(true)
    expect(outline([0, 0], square, 1, false).endsWith("Z")).toBe(false)
  })
})
```

- [ ] **Step 2:** `pnpm --filter @onnu/web exec vitest run test/outline.test.ts` fails: no module.
- [ ] **Step 3:** Implement. `outline` samples each segment about every 3 units (de Casteljau for curves) and passes the samples to `rough(points, JITTER, seed, closed, step)` with a `step` larger than any gap, so it only nudges. `oval` is `blob` with 24 points. `grain` is `marks` over the 100 by 100 box.
- [ ] **Step 4:** The same command passes.

### Task 2: Eight characters at rest (D228, D229)

**Files:**
- Create: `avatars/character.ts`, `avatars/paint.tsx`, `avatars/face.tsx`, `avatars/art/{cat,dog,fox,owl,frog,bear,bunny,panda}.tsx`
- Modify: `avatars/avatar-art.tsx` (the registry), `avatars/avatar.tsx`
- Test: `apps/web/test/avatar.test.tsx` (new)

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `type Character = { disc: string; shirt: readonly [string, string]; head: () => ReactNode; rest: () => ReactNode; wear: () => ReactNode; wearInHead: boolean }`
  - `AVATAR_ART: Record<AvatarId, Character>`; `AVATAR_IDS`, `AvatarId`, `INK` keep their names
  - `Avatar({ id: string; size: number })`, root `<svg class="avatar" data-avatar={id}>`

- [ ] **Step 1: Failing tests**

```tsx
describe("D228 D229 painted characters", () => {
  it.each(AVATAR_IDS)("draws %s on its own disc with no live filter", (id) => {
    const { container } = render(<Avatar id={id} size={44} />)
    const art = container.querySelector("svg.avatar")
    expect(art?.getAttribute("data-avatar")).toBe(id)
    expect(art?.querySelector('[data-part="disc"]')).not.toBeNull()
    expect(container.querySelector("filter")).toBeNull()
  })

  it("gives no two animals the same resting face", () => {
    const faces = AVATAR_IDS.map((id) => {
      const { container } = render(<Avatar id={id} size={44} />)
      return container.querySelector('[data-part="face"]')?.innerHTML ?? ""
    })
    expect(new Set(faces).size).toBe(AVATAR_IDS.length)
    expect(faces).not.toContain("")
  })

  it("draws an unknown id as one plain circle", () => {
    const { container } = render(<Avatar id="newt" size={44} />)
    expect(container.querySelector("svg.avatar")?.children).toHaveLength(1)
  })

  it("gives two of the same animal different clip ids", () => {
    const { container } = render(
      <>
        <Avatar id="cat" size={44} />
        <Avatar id="cat" size={44} />
      </>
    )
    const ids = [...container.querySelectorAll("clipPath")].map((clip) => clip.id)
    expect(new Set(ids).size).toBe(2)
  })
})
```

- [ ] **Step 2:** `pnpm --filter @onnu/web exec vitest run test/avatar.test.tsx` fails.
- [ ] **Step 3:** Port the eight from the drawing source: shapes through `outline`/`oval` (each with its own seed; rotated ovals keep their `transform`), eyes and mouths in `face.tsx` as small components, `useId` for the disc clip. Group the parts with `data-part="disc"`, `"face"` (eyes and mouth only). Grain: two `grain` paths clipped to the disc, white and ink at low opacity.
- [ ] **Step 4:** `pnpm check` passes. `score-tile.test.tsx` still passes unchanged.

### Task 3: Compare with the mockups (Q39)

- [ ] **Step 1:** With a scratchpad script (Vite `ssrLoadModule` plus Playwright, outside the repo), render the eight at 190 px and 44 px beside `docs/mockups/avatars/lineup.png`.
- [ ] **Step 2:** Zoom in and check that nothing is clipped or touching: ears, bow, flower, headphones, hat brims.
- [ ] **Step 3:** Show Joshua both and ask Q39 as multiple choice. Change only what he picks. Record the answer at Q39.
- [ ] **Step 4:** `pnpm check` and `pnpm e2e` pass; show both outputs. Ask Joshua to commit: `feat(web): painted avatar characters (A54, D228, D229, D235)`.

---

## Part 2: moods, the lobby and your own character (one commit)

### Task 4: Five moods (D230, D231 order)

**Files:**
- Create: `avatars/mood.ts`, `avatars/extras.tsx`
- Modify: `avatars/character.ts`, `avatars/face.tsx`, `avatars/avatar.tsx`, `avatars/art/*.tsx`
- Test: `apps/web/test/mood.test.ts` (new), `avatar.test.tsx`

**Interfaces:**
- Produces:
  - `type Mood = "waiting" | "eager" | "crying" | "asleep" | "party"`
  - `moodFor(facts: { won: boolean; crying: boolean; away: boolean; turn: boolean }): Mood`
  - `Avatar({ id; size; mood?: Mood })`, default `"waiting"`, root gains `data-mood`
  - `Character` gains `moodFace: (mood: Exclude<Mood, "waiting">) => ReactNode` and `hat: boolean` (dog and bear)

- [ ] **Step 1: Failing tests**

```ts
describe("D231 the first mood that fits wins", () => {
  const none = { won: false, crying: false, away: false, turn: false }
  it.each([
    [{ ...none }, "waiting"],
    [{ ...none, turn: true }, "eager"],
    [{ ...none, away: true, turn: true }, "asleep"],
    [{ ...none, crying: true, away: true, turn: true }, "crying"],
    [{ won: true, crying: true, away: true, turn: true }, "party"],
  ])("%o gives %s", (facts, mood) => {
    expect(moodFor(facts)).toBe(mood)
  })
})
```

In `avatar.test.tsx`, `describe("D230 the five moods")`: for every id the `[data-part="face"]` markup differs across the five moods; `asleep` paints the disc `#8c8a99`; `party` shows `[data-part="party-hat"]` and, for `dog` and `bear`, no `[data-part="worn"]`; `<Avatar id="newt" mood="party">` is still one circle.

- [ ] **Step 2:** Run both files; they fail.
- [ ] **Step 3:** Port the mood faces, extras, hat and confetti from `face()` and `draw()` in the drawing source. The panda's closed eyes are drawn light on its dark patches.
- [ ] **Step 4:** Both pass.

### Task 5: Who cries, and for how long (D231)

**Files:**
- Create: `table/crying.ts`, `table/use-crying.ts`
- Test: `apps/web/test/crying.test.ts`, `use-crying.test.tsx` (new)

**Interfaces:**
- Consumes: `GameEvent`, `StateFrame` from `@onnu/protocol`.
- Produces: `CRY_DRAW = 4`, `CRY_MS = 3000`, `criesNow(event: GameEvent | null): PlayerId | null`, `useCrying(state: StateFrame): ReadonlySet<PlayerId>`

`criesNow`, when `count >= CRY_DRAW`: `took-stack` and `took` → `by`; `caught` → `target`; `challenged` → `target` on a bluff, else `by`. Everything else, `drew` included → `null`.

- [ ] **Step 1: Failing tests** in `describe("D231 crying after a forced draw")`:
  - `took-stack` of 4 and `took` of 6 give `by`; either of 2 gives null
  - `caught` of 4 gives `target`; of 2 gives null
  - `challenged` of 4 gives `target` when `bluff`, of 8 gives `by` when not
  - `drew` of 9, `played`, `passed`, `dealt`, `called-onnu` and `null` give null
  - hook, with fake timers: crying after the frame; still crying after a later frame with a `passed` event at 1000 ms; not crying at `CRY_MS`; a first frame with `event: null` starts none; a new `game` number empties the set
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement. The hook's timers must survive later frames: do not clear them in an effect keyed on `seq`.
- [ ] **Step 4:** Both pass.

### Task 6: Moods at the table, on the result and in the lobby (D232)

**Files:**
- Modify: `table/table-screen.tsx`, `table/opponents.tsx`, `table/result-overlay.tsx`, `screens/lobby-screen.tsx`
- Test: `apps/web/test/table-moods.test.tsx` (new), `lobby-screen.test.tsx`, `result-overlay.test.tsx`

**Interfaces:**
- Consumes: `moodFor`, `useCrying`.
- Produces: `Opponents` gains `crying: ReadonlySet<PlayerId>`; `TableScreen` calls `useCrying(state)` once.

- [ ] **Step 1: Failing tests**, reading `data-mood`:
  - an away opponent on turn is `asleep`; a present one on turn is `eager`; another is `waiting`
  - after a `took-stack` frame of 4 that opponent is `crying`
  - with the game finished, the winner's box and the result card's avatar are `party`, and nobody is `eager`
  - lobby: an away seated member and an away waiting member are `asleep`, a present one `waiting`
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement. `turn` is true only while `view.status === "playing"`; `away` is `!member.here`; a missing member stays `waiting`. Lobby: `member.here ? "waiting" : "asleep"`.
- [ ] **Step 4:** All pass.

### Task 7: Your own character (D233, Q40)

**Files:**
- Create: `table/own-character.tsx`, `table/own-character.css`
- Modify: `table/table-screen.tsx`, `table/seat-controls.tsx` (the hand gets a positioned wrapper), `main.tsx` (the CSS import)
- Test: `apps/web/test/table-moods.test.tsx`, `spectator.test.tsx`

**Interfaces:**
- Produces: `OwnCharacter({ avatar: string; mood: Mood })`, root `data-testid="own-character"`, 56 px

- [ ] **Step 1: Failing tests**
  - a seated player has `own-character`, `eager` on their turn, `waiting` otherwise, and never `asleep` even when `here` is false
  - it shows the seat's avatar from `room.seats`, so a `room` frame with a new avatar changes it
  - `party` when you won, `crying` after your own forced 4
  - a spectator has none
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement: absolute, its bottom at the hand's top, left of it past the chappal's spot (the chappal covers 10 to 46 px from the hand's left edge), taking no grid row.
- [ ] **Step 4:** All pass.
- [ ] **Step 5: Measure (Q40).** Scratchpad Playwright script on the real screen at 360×780, 390×844 and 1280×800, with 2 and 6 players, hands of 7 and 20 cards, the turn pill and the forced pill. Report every overlap with a card, button, pill or the chappal. If any: show Joshua mockups of the ways out and ask; do not pick one alone. Record the answer at Q40.
- [ ] **Step 6:** `pnpm check` and `pnpm e2e` pass; show both. Ask Joshua to commit: `feat(web): avatar moods, sleeping lobby and your own character (A54, D230-D233)`.

---

## Part 3: small motion (one commit)

### Task 8: Blink, tears, z marks, hop (D234)

**Files:**
- Create: `avatars/avatar.css`
- Modify: `avatars/face.tsx`, `avatars/extras.tsx`, `avatars/avatar.tsx`, `main.tsx` (the CSS import), `docs/2026-11-27-onnu-phone-checklist.md`
- Test: `apps/web/test/avatar-motion.test.tsx` (new)

**Interfaces:**
- Produces: classes `avatar-blink` (open eyes only, delay varies by animal), `avatar-tear`, `avatar-zs`, `avatar-hop` (the root, in the `eager` mood)

- [ ] **Step 1: Failing tests** in `describe("D234 small motion")`:
  - `cat` waiting has `.avatar-blink`; `bear` waiting (closed eyes) has none
  - `crying` has `.avatar-tear`, `asleep` has `.avatar-zs`, `eager` has `svg.avatar-hop`
  - reading `avatar.css`: every declaration inside `@keyframes` is `transform` or `opacity`, and a `@media (prefers-reduced-motion: reduce)` block sets `animation: none` for all four classes
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement with CSS animations only; `transform-box: fill-box` for the blink.
- [ ] **Step 4:** All pass.
- [ ] **Step 5:** Add phone rows to the checklist: the eight in the picker; asleep in the lobby; your own character on your turn; crying after taking 4; motion stops with Android's "Remove animations"; the table stays smooth with six.
- [ ] **Step 6:** `pnpm check` and `pnpm e2e` pass; show both. Ask Joshua to commit: `feat(web): small avatar motion (A54, D234)`.

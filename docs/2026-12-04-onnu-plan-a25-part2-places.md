# A25 Part 2: Places Implementation Plan

> **Superseded by A32 (5 Dec 2026):** these six places are replaced by seven places by weekday (spec D121–D131). Kept as the record of what shipped in PR #26.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Joshua's choice, 4 Dec 2026: native, Sonnet builds, one Opus whole-branch review). Steps use checkbox syntax.

**Goal:** Every room gets one of six places, drawn at four times of day, on the table and as a thumbnail on each Home row (D105-D108).

**Architecture:** `placeFor(roomId)` picks a place from the id. Each place is one file that draws its whole picture (sky, sun or moon, hills, landmark) from its own 4 palettes (Joshua's call: one full SVG per place, not shared layers). A `PlaceScene` wrapper mounts the chosen place for the table or, small, for a Home row. A separate life layer (clouds, kite, birds, stars, fireflies) sits over every place. The old night mat and dotted desk go (D106).

**Tech Stack:** React 19, SVG, CSS keyframes for idle loops (D97), Vitest on happy-dom, Playwright for the 24-picture screenshots. No new dependency.

**Spec:** `docs/2026-11-27-onnu-design.md` A25: D105 (places), D106 (four times of day), D107 (shared life), D108 (Home row picture), D98 (reduce motion), D104 (checks), D113 (spectators see it), D114 (tests). Outline it refines: `docs/2026-12-03-onnu-plan-a25-table-redesign.md`, Tasks 8-11.

## Global Constraints

- Dawn 06:00-06:59, day 07:00-16:59, golden hour 17:00-17:59, night 18:00-05:59, device local time, read on load and once a minute (D106).
- Places, in this order: Palms, Lighthouse, Backwater, Tea hills, Jungle elephant, Paddy fields (D105). Place names are words in `apps/web/src/content/words.ts` (D51, D115).
- Flat SVG, no gradients (D50, D18). Only `transform` and `opacity` animate; idle loops pause while the page is hidden (D97).
- Reduce motion: nothing in the life layer moves; places and moods still show (D98).
- Landmarks never sit under the cards; the life layer has `pointer-events: none` and never covers a card (D105, D107).
- Joshua's layout call (4 Dec 2026): landmarks sit at the laptop's sides and above the opponents on a phone. This is inside D105's "sides and hills", so no spec change.
- Files stay under ~200 lines; no `any`, no `as`, no `!`, no default exports, no `console`. `pnpm check` and `pnpm e2e` pass with output shown. Commit only when Joshua asks, no co-author lines. Personal words only in `content/`.

## Review Focus

- A room id of any shape (empty, long, unicode) still maps to one of six places, and the same id gives the same place: test in Task 1.
- The clock crossing a boundary while the table is open changes the picture without a reload (05:59 to 06:00, 16:59 to 17:00, 17:59 to 18:00): test in Task 1 with the hook and a fake clock.
- A spectator, a waiting-room member and a finished game's table all show the place: test in Task 2 (D113, D60).
- Two Home rows with identical members and different rooms look different (A24): test in Task 4.
- A narrow phone (360 px) with a landmark above the opponents: no overlap with opponents or the corner menu; checked in the screenshot run, Task 2 Step 8.

## File Structure

| File | Job |
|---|---|
| `src/scene/time-of-day.ts` | `TimeOfDay`, four hour constants, `timeOfDay(hour)` |
| `src/scene/place-id.ts` | `PlaceId`, `PLACE_IDS`, `placeFor(roomId)` |
| `src/scene/place-types.ts` | `ScenePalette`, `PlaceArtProps` shared by the six files |
| `src/scene/places/<id>.tsx` x6 | one place: its 4 palettes and its full SVG |
| `src/scene/place-scene.tsx` | picks the place file for an id; `variant: "table" | "thumb"` |
| `src/scene/scene-life.tsx`, `scene-life.css` | D107 layer |
| `src/scene/table-scene.tsx` | now only mounts `PlaceScene` and `SceneLife` (the sun, hills, mat and desk code goes) |
| `src/scene/scene.css` | positions for table and thumb, laptop and phone landmark spots |
| `src/screens/your-games.tsx`, `src/styles/home.css` | the Home thumbnail |
| `e2e/places.spec.ts` | screenshots only, not in the pass/fail game |

## Task 1: Places and four times of day (D105, D106)

**Files:** create `src/scene/place-id.ts`, `src/scene/place-types.ts`; modify `src/scene/time-of-day.ts`, `src/scene/use-time-of-day.ts` (no change needed beyond the type); tests `test/place-id.test.ts`, `test/time-of-day.test.ts` (rewrite).

**Interfaces:**
- Produces: `type TimeOfDay = "dawn" | "day" | "golden" | "night"`; `DAWN_START_HOUR = 6`, `DAY_START_HOUR = 7`, `GOLDEN_START_HOUR = 17`, `NIGHT_START_HOUR = 18`; `timeOfDay(hour: number): TimeOfDay`.
- Produces: `type PlaceId = "palms" | "lighthouse" | "backwater" | "tea-hills" | "jungle-elephant" | "paddy-fields"`; `PLACE_IDS: readonly PlaceId[]` in D105's order; `placeFor(roomId: string): PlaceId` (stable string hash, modulo 6).
- Produces: `type ScenePalette = { sky: string; far: string; near: string; ink: string }`; `type PlaceArtProps = { time: TimeOfDay; variant: "table" | "thumb" }`.

- [ ] **Step 1: Tests first.** `time-of-day.test.ts`: `timeOfDay` of 5, 6, 7, 16, 17, 18, 23, 0 gives night, dawn, day, day, golden, night, night, night; the four constants equal 6, 7, 17, 18. `place-id.test.ts`: `placeFor("room-1")` is equal across calls; over 600 ids `room-0`..`room-599` all six places appear; `placeFor("")` and a 500-character unicode id each return a member of `PLACE_IDS`. Add a hook test with a fake `now` and fake timers: hour 5 then 6 after `TIME_CHECK_MS` changes `dawn`-bound output from `night` to `dawn`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/time-of-day.test.ts test/place-id.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the files above. `placeFor` hashes with a plain 31-multiplier loop over UTF-16 units, kept unsigned with `>>> 0`.
- [ ] **Step 4: Run** the same command. Expected: PASS. The result-overlay scene test still names `mode="day"`; it is rewritten in Task 2, so run only these files now.

## Task 2: The six places drawn and mounted (D105, D106; D22 revised)

**Files:** create `src/scene/places/palms.tsx`, `lighthouse.tsx`, `backwater.tsx`, `tea-hills.tsx`, `jungle-elephant.tsx`, `paddy-fields.tsx`, `src/scene/place-scene.tsx`; modify `src/scene/table-scene.tsx` (replace), `src/scene/scene.css`, `src/table/table-screen.tsx` (pass `placeId={placeFor(roomId)}`), `test/result-overlay.test.tsx` (replace the "D22 D50 table scene" block); create `test/place-scene.test.tsx`, `e2e/places.spec.ts`.

**Interfaces:**
- Consumes: `PlaceArtProps`, `ScenePalette`, `TimeOfDay`, `PlaceId`.
- Produces: each place file exports one component, for example `export function Palms({ time, variant }: PlaceArtProps): ReactNode`, built from a typed `PALETTES: Record<TimeOfDay, ScenePalette>` in the same file (a missing time is a type error).
- Produces: `PlaceScene({ placeId, time, variant }: { placeId: PlaceId; time: TimeOfDay; variant: "table" | "thumb" }): ReactNode` renders the place inside `<div data-testid="place" data-place={placeId} data-time={time}>`; `TableScene({ placeId, time }: { placeId: PlaceId; time: TimeOfDay })`.
- Each place's SVG has two siblings: the backdrop (sky, sun or moon, far and near hills; `data-testid="backdrop"`) and the landmark (`data-testid="landmark-<placeId>"`, its own `<svg>` so CSS can move it: laptop sides, phone above the opponents, thumb bottom-right).
- Palettes, sun or moon positions and the night touches follow `.superpowers/brainstorm/53106-1796280193/content/places.html` (not in git; tune by eye) plus D105: lighthouse lamp, boat light, sleeping elephant with "z z" and the moon in its pond at night. Dawn: low sun on the left, pink sky. Golden hour: low sun on the right, amber sky. Landmark detail varies by time where D105 says so, and nowhere else.

- [ ] **Step 1: Tests first**, in `test/place-scene.test.tsx`: for each of the six ids and four times, `PlaceScene` renders `data-testid="landmark-<id>"` once, has no `gradient` in its HTML, and has `data-place` and `data-time` set. `TableScene` at night has no `pattern` element and no `mat` test id. Night adds the light or moon test ids named above for Lighthouse, Backwater, Jungle elephant (`night-light`). The thumb variant has the same landmark test id. In `table-screen.test.tsx` add: a table for room `"room-1"` shows `data-place` equal to `placeFor("room-1")`; the same for a spectator state and for a finished game.
- [ ] **Step 2: Run** the new tests. Expected: FAIL.
- [ ] **Step 3: Build in two halves, each ending green.** Half A: `place-scene.tsx`, `palms`, `lighthouse`, `backwater` and the new `table-scene.tsx`, with a registry typed `Record<PlaceId, (props: PlaceArtProps) => ReactNode>`; the three unbuilt places point at a shared plain-hills stand-in that Half B deletes. Half B: `tea-hills`, `jungle-elephant`, `paddy-fields`; remove the stand-in. Delete the sun, hills, mat and desk constants, and the night rules in `scene.css`.
- [ ] **Step 4:** In `scene.css`, give the landmark svg two spots: `@media (min-width: 900px)` at the table's left or right side by place; below that, above the opponents and clear of the corner menu. The thumb variant fixes it at the bottom right.
- [ ] **Step 5:** Replace the old scene tests in `result-overlay.test.tsx` with `TableScene` render checks using `placeId="palms"` and `time="night"` / `"day"` (no gradient, no pattern).
- [ ] **Step 6:** Run `pnpm check`. Expected: green.
- [ ] **Step 7: Screenshots, `e2e/places.spec.ts`.** For each place and time, load a harness page by forcing the device clock with `page.clock.setFixedTime` and a room id whose `placeFor` is the target place (found by search in the test), at 1280x720 and 360x740; save to the scratchpad directory, 48 images. It is run by hand (`pnpm exec playwright test e2e/places.spec.ts`) and excluded from `pnpm e2e` by a name filter or a separate config entry. Joshua looks at them (D104).
- [ ] **Step 8:** Check 360 px pictures for landmark overlap with opponents and the corner menu; adjust the phone spot until clear.

## Task 3: Shared life (D107)

**Files:** create `src/scene/scene-life.tsx`, `src/scene/scene-life.css`; modify `src/scene/table-scene.tsx` to mount it; test `test/scene-life.test.tsx`.

**Interfaces:** `SceneLife({ time }: { time: TimeOfDay }): ReactNode`, one `<div class="scene-life" aria-hidden>` with `pointer-events: none`, below the cards' z-index.

- [ ] **Step 1: Tests first.** Dawn, day and golden render `cloud`, `kite` and `birds` test ids and no `star`; night renders `star` and `firefly` test ids and no `cloud`. Under reduced motion (the `matchMedia` stub in `table-reduced-motion.test.tsx`) the layer has the class `still`, and the CSS file has `.still` rules with `animation: none`. The root has class `scene-life`, whose CSS sets `pointer-events: none`.
- [ ] **Step 2: Run, expect FAIL. Step 3: implement** with CSS keyframes on `transform` and `opacity` only, `animation-play-state: paused` while `document.hidden` (a `visibilitychange` listener sets a class). A rare shooting star at night is one element on a long delayed keyframe. **Step 4: Run** the file, then `pnpm check`.

## Task 4: A place on each Home row, rows S1-S3, C2 (D108)

**Files:** modify `src/screens/your-games.tsx`, `src/styles/home.css`, `src/content/words.ts` (a `PLACE_NAMES: Record<PlaceId, string>`: Palms, Lighthouse, Backwater, Tea hills, Jungle elephant, Paddy fields), `test/your-games.test.tsx`, `docs/2026-11-27-onnu-phone-checklist.md`, `docs/2026-12-03-onnu-plan-a25-table-redesign.md` (Part 2 outline replaced by a pointer to this file).

**Interfaces:** the row renders `<span role="img" aria-label={PLACE_NAMES[placeFor(roomId)]} class="game-row-place"><PlaceScene variant="thumb" .../></span>` before the avatars, about 62x44 px, rounded, inked border; `time` from `useTimeOfDay()` called once in `YourGames`.

- [ ] **Step 1: Tests first.** Each row has an image named by `PLACE_NAMES[placeFor(game.roomId)]`; two games with the same members and room ids whose places differ show different `data-place`; a games list reload leaves the pictures in place; `PLACE_NAMES` has one entry per `PLACE_IDS`.
- [ ] **Step 2: Run, expect FAIL. Step 3: implement. Step 4:** run `your-games.test.tsx`, then `pnpm check` and `pnpm e2e` (three times at the end of the branch).
- [ ] **Step 5: Checklist rows** S1 (the table's place at the current time, on the phone, dawn or golden if reachable, else say so), S2 (Home rows show place pictures; two rows with the same pair differ), S3 (the 24-picture screenshots looked right on the laptop).
- [ ] **Step 6: Commit C2 when Joshua asks:** `feat(web): every room its own place, at four times of day (A25 Part 2)`, no co-author lines; the commit message gives the bundle size before and after.

## Self-review

- Coverage: D105 Tasks 1-2, D106 Tasks 1-2, D107 Task 3, D108 Task 4, D113 in Task 2's tests, D104 in Task 2 Steps 7-8 and Task 4 Step 5, D98 in Task 3.
- Not in this plan: the cast, moods, banners and party (Part 3); the A28 watch-list; Q10, Q12, Q16.
- Risk: six full SVG files each near 120-190 lines; if one passes 200, move its night touches into `places/<id>-night.tsx`.

# A32: Places by weekday Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Joshua's choice, 5 Dec 2026: native, then one Opus whole-branch review per pull request). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every table shows the day's place (seven places, one per weekday, the day turning at 05:00) in the current band, drawn as the approved hand-made scenes with their own movers, wide on a laptop and tall on a phone.

**Architecture:** A new folder `apps/web/src/places/` holds everything: the week and the bands (pure), a drawing kit ported from the mockups' `common.js`, a `PlaceScene` that lazy-loads one place's module and draws one band in one shape, and one folder per place. Pull request 1 builds the kit, the filter coffee and the bar's evening, shown only on an unlinked check page with a frame-rate readout (the D128 gate). Pull request 2 ports the other places, switches the table over and deletes `apps/web/src/scene/` (the A25 places).

**Tech Stack:** React 19 (`lazy`, `Suspense`, `use`), SVG with `feTurbulence`/`feDisplacementMap` filters, CSS keyframes for movers, `motion/react`'s `useReducedMotion`, Vitest on happy-dom, Playwright for screenshots. No new dependency.

**Spec:** `docs/2026-11-27-onnu-design.md` A32: D121 (weekday), D122 (bands), D123 (scenes), D124 (wide and tall), D125 (movers), D126 (backdrop look), D127 (live SVG, lazy), D128 (gate), D129 (two pull requests), D130 (Home), D131 (checks). Also D98, D113, D60. The approved pictures: `docs/mockups/places/` (copied in Task 1) from `~/code/onnu-backups/places-mockups/vision-2026-12-04/`.

## Global Constraints

- Week, by `Date.getDay()` after the 05:00 turn: Sunday `beach`, Monday `metro`, Tuesday `big-temple`, Wednesday `tea-hills`, Thursday `filter-coffee`, Friday `procession`, Saturday `bar` (D121).
- Bands, device local hour: morning 05:00–09:59, day 10:00–15:59, evening 16:00–20:59, night 21:00–04:59; read on load and once a minute (D122).
- Wide view box `0 0 1600 900`, tall `0 0 390 844`, both `preserveAspectRatio="xMidYMid slice"`; tall at `(max-width: 700px)`, the same query as `src/table/hand.css` (D124).
- The port is faithful: the same seeds, coordinates, colours and filter values as the approved mockup page. No readable text or signboards in any scene (D123).
- Grain, edge wobble and gradients are allowed inside `src/places/` only. Cards, hand, piles, chips and UI stay flat (D126, D18).
- Movers: CSS keyframes animating only `transform` and `opacity`; each mover element carries `data-mover="<name>"`; the scene is `aria-hidden` with `pointer-events: none`; movers pause while the page is hidden and stop under reduce motion while the scene still shows (D125, D98, D97).
- Rejected movers never appear: pigeons circling, a flag on the tower. Coffee is two short steel tumblers in davaras, touching; filter coffee only in the `filter-coffee` place (D123).
- Place ids are neutral; display names only in `apps/web/src/content/words.ts` (D121).
- Files under ~200 lines; no `any`, no `as` (except `as const`), no `!`, no `@ts-ignore`, no default exports, no `console`. Path and colour data may be literals inside a scene's named data constants, as the A25 place files do.
- Done means `pnpm check` passes, with its output pasted. Joshua starts dev servers and deploys. Commit only when Joshua asks; no `Co-Authored-By` lines.

## Review Focus

- A place chunk fails to load (an old tab after a deploy replaced the chunk's hash, or offline): the table must still show the band's base colour and stay playable, never crash into an error screen. Test in Task 4.
- The clock crosses 05:00 while a table is open on a Saturday night: the bar's night scene becomes the beach's morning without a reload, and 04:59 stays on the bar. Test in Task 2.
- A phone rotates or a window is resized across 700 px: the scene switches between tall and wide at once. Test in Task 3.
- A spectator, a waiting member and a finished game's table all show the day's place (D113, D60). Test in Task 14.
- Reduce motion switched on while the table is open: the movers stop without a reload, and the scene stays. Test in Task 3.

## File Structure

| File | Job |
|---|---|
| `src/places/place-ids.ts` | `PlaceId`, `PLACE_IDS`, `WEEK` (by `getDay()`) |
| `src/places/time-band.ts` | `TimeBand`, the four hour constants, `timeBand(hour)`, `BAND_BASE` colours |
| `src/places/place-for-day.ts` | `DAY_TURN_HOUR = 5`, `placeForDay(date)` |
| `src/places/use-scene-clock.ts` | `useSceneClock(now?)` → `{ place, band }`, once a minute |
| `src/places/scene-shape.ts` | `SceneShape`, `PHONE_QUERY`, `useSceneShape()` |
| `src/places/use-page-hidden.ts` | moved from `src/scene/scene-life.tsx` |
| `src/places/draw/paths.ts` | seeded `rng`, `smooth`, `wob`, `rough`, `blob`, `marks`, `star4`, `scallop` (pure, from `common.js`) |
| `src/places/draw/filters.tsx` | `GrainFilter`, `EdgeFilter` |
| `src/places/draw/scene-frame.tsx` | the `<svg>`: view box, defs, filtered art, movers on top, still and paused classes |
| `src/places/movers.css` | shared keyframes (drift, sway, steam, twinkle) and the frame's still and paused rules |
| `src/places/place-types.ts` | `PlaceBands`, `BandArt` |
| `src/places/load-place.ts` | the lazy registry: one `import()` per place, cached |
| `src/places/place-scene.tsx` | `PlaceScene`: base colour, then the loaded band, with a load-failure fallback |
| `src/places/frame-rate.ts` | `framesPerSecond(stamps)` |
| `src/places/<place>/` | one folder per place: parts, one file per band, `bands.ts`, `<place>.css` |
| `src/screens/scene-check-screen.tsx` | the D128 page at `/scenes` |
| `e2e/scenes.spec.ts` | screenshots run by hand (`ONNU_SCENES=1`) |

---

# Pull request 1: the frame, the filter coffee and the gate

Branch `feat/a32-places-frame` from `origin/main` (back up first: a backup branch and a patch of the uncommitted docs, per Joshua's git rules). Carry over the uncommitted A32 docs.

### Task 1: The approved mockups into the repo

**Files:**
- Create: `docs/mockups/places/` (copies)

- [ ] **Step 1: Copy** the seven approved pages and every script they load from `~/code/onnu-backups/places-mockups/vision-2026-12-04/`: `place-p5-all.html`, `coffee-four.html`, `bar-four.html`, `place-p2-all.html`, `procession-four.html`, `place-p3-all.html`, `vision-a-all.html`, and `common.js g.js opt.js p5.js p5b.js cafe-parts.js a.js a2.js steel.js traffic.js coffee-day.js coffee.js bar-parts.js bar-table.js bar-seat.js bar-seated.js bar-food.js bar-food2.js bar-food-page.js bar-four.js p2.js p2b.js proc-parts.js proc4.js p3.js p3b.js`. Do not copy `HANDOFF.md`, the `*.mjs` scripts (they hold an absolute home path), history pages or `*.single-tumbler.js`.
- [ ] **Step 2: Check** that every copied page opens with no missing script: a scratchpad Playwright script (like the backup folder's `shot2.mjs`) opens each copied page and prints its page errors. Expected: none for all seven.
- [ ] **Step 3: Check** for personal words (CLAUDE.md "Surprise"): print every page's visible header and description text and every quoted string in the copied scripts that is not drawing data. Show Joshua the list and remove anything he marks. `docs/` is ignored by ESLint and Prettier (`eslint.config.ts`, `.prettierignore`), so `pnpm check` does not read the copies.

### Task 2: The week, the bands and the clock (D121, D122)

**Files:**
- Create: `src/places/place-ids.ts`, `src/places/time-band.ts`, `src/places/place-for-day.ts`, `src/places/use-scene-clock.ts`
- Modify: `src/content/words.ts` (add `WEEK_PLACE_NAMES`)
- Test: `test/week-places.test.ts`

**Interfaces:**
- Produces: `type PlaceId = "beach" | "metro" | "big-temple" | "tea-hills" | "filter-coffee" | "procession" | "bar"`; `PLACE_IDS: readonly PlaceId[]` in Monday-first order; `WEEK: readonly PlaceId[]` indexed by `getDay()` (0 = Sunday = `beach`).
- Produces: `type TimeBand = "morning" | "day" | "evening" | "night"`; `MORNING_START_HOUR = 5`, `DAY_START_HOUR = 10`, `EVENING_START_HOUR = 16`, `NIGHT_START_HOUR = 21`; `timeBand(hour: number): TimeBand`; `BAND_BASE: Record<TimeBand, string>` (one flat colour per band, from the filter coffee mockup's sky in each band).
- Produces: `DAY_TURN_HOUR = 5`; `placeForDay(date: Date): PlaceId`.
- Produces: `useSceneClock(now?: () => Date): { place: PlaceId; band: TimeBand }`, rechecked every `SCENE_CHECK_MS = 60_000`.
- Produces: `WEEK_PLACE_NAMES: Record<PlaceId, string>` in `words.ts`: Metro, Big Temple, Tea hills, Filter coffee, Procession, The bar, The beach (neutral; Joshua may change them).

- [ ] **Step 1: Write the failing tests** in `test/week-places.test.ts`:
  - `timeBand` of 4, 5, 9, 10, 15, 16, 20, 21, 23, 0 gives night, morning, morning, day, day, evening, evening, night, night, night.
  - `placeForDay` for 2026-12-07 (Monday) to 2026-12-13 (Sunday) at 12:00 gives metro, big-temple, tea-hills, filter-coffee, procession, bar, beach.
  - `placeForDay(new Date(2026, 11, 13, 4, 59))` (Sunday 04:59) is `bar`; at 05:00 it is `beach`; Monday 2026-12-14 at 04:59 is `beach`.
  - `WEEK_PLACE_NAMES` has exactly the keys of `PLACE_IDS`.
  - `useSceneClock` with a fake clock at Sunday 2026-12-13 04:59 returns `{ place: "bar", band: "night" }`; after `vi.advanceTimersByTime(SCENE_CHECK_MS)` with the clock at 05:00 it returns `{ place: "beach", band: "morning" }` (Review Focus 2).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/week-places.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 3: Implement** the four files and the words. `placeForDay` takes `getDay()` and steps back one day (`(day + 6) % 7`) when `getHours() < DAY_TURN_HOUR`; no millisecond arithmetic, so a daylight-saving change cannot shift it. `useSceneClock` follows `src/scene/use-time-of-day.ts` (state from `now()`, interval, cleanup) and returns a stable object only when place or band changes.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 3: The drawing kit and the scene frame (D124, D125, D126)

**Files:**
- Create: `src/places/draw/paths.ts`, `src/places/draw/filters.tsx`, `src/places/draw/scene-frame.tsx`, `src/places/movers.css`, `src/places/scene-shape.ts`, `src/places/use-page-hidden.ts`
- Modify: `src/scene/scene-life.tsx` (import `usePageHidden` from the new file; delete its copy), `src/main.tsx` (import `./places/movers.css`)
- Test: `test/draw-paths.test.ts`, `test/scene-frame.test.tsx`

**Interfaces:**
- Produces (`paths.ts`, ported from `docs/mockups/places/common.js`, the same maths and the same one-decimal rounding): `rng(seed: number): () => number`; `smooth(points: readonly Point[], closed: boolean): string`; `wob(points, jitter, seed, closed = true): string`; `rough(points, jitter, seed, closed = true, step = 40): string`; `blob(cx, cy, rx, ry, jitter, seed, count = 14): string`; `marks(x, y, w, h, count, seed, length, angle = 0, jitter = 0.3): string`; `star4(x, y, r): string`; `scallop(cx, cy, r, count, amp): Point[]`; `type Point = readonly [number, number]`.
- Produces (`filters.tsx`): `GrainFilter({ id, strength?, contrast?, frequency?, tint? })` and `EdgeFilter({ id, scale?, frequency? })`, with `common.js`'s `grainDef` and `edgeDef` defaults.
- Produces (`scene-frame.tsx`): `SceneFrame({ sceneId: string; shape: SceneShape; defs?: ReactNode; art: ReactNode; movers?: ReactNode; edge?: boolean; grain?: boolean }): ReactNode`. Filter ids are `${sceneId}-edge` and `${sceneId}-grain`. The art group carries the edge filter. Movers sit outside it, then a grain rect on top. The root `<svg>` has class `scene-frame`, `aria-hidden="true"`, `data-testid="scene-frame"`, plus `still` under reduce motion and `paused` while the page is hidden.
- Produces (`scene-shape.ts`): `type SceneShape = "wide" | "tall"`; `PHONE_QUERY = "(max-width: 700px)"`; `useSceneShape(): SceneShape` (listens to `matchMedia` changes); `VIEW_BOX: Record<SceneShape, string>`.
- Produces (`use-page-hidden.ts`): `usePageHidden(): boolean` (moved unchanged).

- [ ] **Step 1: Write the failing tests.** `draw-paths.test.ts`: `rng(7)` gives the same first five numbers on two calls and different ones from `rng(8)`. `wob` with the same seed returns the same string. Every number in `blob(0, 0, 10, 10, 2, 3)` has at most one decimal place. `smooth` of a closed triangle ends with `Z`. `scene-frame.test.tsx`: wide has `viewBox="0 0 1600 900"` and tall has `"0 0 390 844"`, both with `preserveAspectRatio="xMidYMid slice"`. The art group has `filter="url(#s-edge)"` for `sceneId="s"`, and a `[data-mover]` child of `movers` is not inside it. The root is `aria-hidden`. `movers.css` sets `pointer-events: none` on `.scene-frame`, `animation: none` under `.scene-frame.still`, and `animation-play-state: paused` under `.scene-frame.paused`. With `useReducedMotion` mocked (as `test/scene-life.test.tsx` does), flipping it from false to true on rerender adds `still` (Review Focus 5). Hidden-page pause, as in `scene-life.test.tsx`. `useSceneShape` with a stubbed `matchMedia`: wide, then tall after a `change` event (Review Focus 3). `PHONE_QUERY` appears in `src/table/hand.css`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/draw-paths.test.ts test/scene-frame.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** the files. Copy the shared keyframes from `common.js` (drift, sway, steam, twinkle, blink) into `movers.css`, renamed with a `place-` prefix.
- [ ] **Step 4: Run** the same command, then `pnpm --filter @onnu/web exec vitest run test/scene-life.test.tsx`. Expected: PASS for all.

### Task 4: Lazy places and `PlaceScene` (D127)

**Files:**
- Create: `src/places/place-types.ts`, `src/places/load-place.ts`, `src/places/place-scene.tsx`
- Test: `test/place-scene-lazy.test.tsx`, `test/scenes-have-movers.test.tsx`

**Interfaces:**
- Produces: `type BandArt = (props: { shape: SceneShape }) => ReactNode`; `type PlaceBands = Partial<Record<TimeBand, BandArt>>`. It is `Partial` in this pull request; Task 14 makes it `Record`.
- Produces: `PLACE_LOADERS: Partial<Record<PlaceId, () => Promise<PlaceBands>>>` (each a dynamic `import("./<place>/bands")` reading its named export `BANDS`); `loadPlace(place: PlaceId, loaders = PLACE_LOADERS): Promise<PlaceBands>`, caching the promise per loaders map and place (a `WeakMap` keyed by the map) and dropping a rejected one so a later render can retry; `portedScenes(): Promise<readonly { place: PlaceId; band: TimeBand }[]>`.
- Produces: `PlaceScene({ place, band, shape }: { place: PlaceId; band: TimeBand; shape: SceneShape }): ReactNode`. A wrapper `<div className="place-scene" data-testid="place-scene" data-place data-band data-shape>` with `background: BAND_BASE[band]`. Inside it, `Suspense` (fallback: nothing, so the base colour shows) and an error boundary (fallback: nothing). A place or band not yet ported also shows only the base colour.

- [ ] **Step 1: Write the failing tests.** `place-scene-lazy.test.tsx`: a ported place shows the wrapper with the three data attributes, and then `await findByTestId("scene-frame")`. A loader that rejects (inject through a `loaders` prop defaulting to `PLACE_LOADERS`) leaves the wrapper with its base colour, no `scene-frame`, and no thrown error. Rendering again with a working loader then shows the frame (Review Focus 1). `scenes-have-movers.test.tsx`: for every `{ place, band }` from `portedScenes()` and both shapes, the rendered band has an `svg.scene-frame` with at least one `[data-mover]` and no `<text>` element (D125, D123).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/place-scene-lazy.test.tsx test/scenes-have-movers.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** Give the error boundary a `key` of `place` so a retry remounts it. React 19 `use(loadPlace(place))` inside the `Suspense`.
- [ ] **Step 4: Run** the same command. Expected: the lazy test passes; the movers test passes over an empty list until Task 5.

### Task 5: The filter coffee, four bands (D123)

**Files:**
- Create: `src/places/filter-coffee/` — `tumblers.tsx` (`steel.js`), `traffic.tsx` (`traffic.js`), `window-parts.tsx` (the parts the rain window uses from `a.js` and `cafe-parts.js`), `morning.tsx` (darshini counter), `day.tsx` (park bench), `evening.tsx` (rain window), `night.tsx` (terrace), `bands.ts` (`BANDS: PlaceBands` with all four), `filter-coffee.css`. Split further if any file passes ~200 lines.
- Modify: `src/places/load-place.ts` (add the loader)

**Interfaces:**
- Consumes: Task 3's kit and `SceneFrame`; `BandArt`.
- Produces: `BANDS` from `./filter-coffee/bands`.

- [ ] **Step 1: Port** each band, wide and tall, from `coffee.js`/`coffee-day.js` and their helpers, as React elements (no HTML strings). Movers per D123: morning (bus, autos, bike, boiler steam); day (squirrel, falling leaves); evening (rain, ripples, curtain); night (plane, bulb sway). Each has `data-mover`. `sceneId` is `filter-coffee-<band>-<shape>`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/scenes-have-movers.test.tsx`. Expected: PASS, with 8 filter coffee cases.
- [ ] **Step 3: Compare by eye** after Task 7 Step 5: each port screenshot beside the mockup scene (`node ~/code/onnu-backups/places-mockups/vision-2026-12-04/zoom.mjs coffee-four.html out.png <index>`). They must match; fix any difference before showing Joshua.

### Task 6: The bar's evening (for the gate)

**Files:**
- Create: `src/places/bar/` — `room.tsx` (`bar-parts.js`: tiles, pillars, counter, shelves, chandelier, fans, rain-tree glimpse), `table.tsx` and `seat.tsx` (`bar-table.js`, `bar-seat.js`: the marble top, our view, the empty iron chair), `food.tsx` (`bar-food2.js`'s chicken 65 and masala papad), `drinks.tsx` (beer tower, mugs), `waiter.tsx`, `evening.tsx` (`bar-evening.js` with `fillScene`: packed room, fuller table), `bands.ts` (`BANDS` with `evening` only), `bar.css`
- Modify: `src/places/load-place.ts`

- [ ] **Step 1: Port** the evening, wide and tall. The lamp halos and the floor glow keep their gradients (D126). Mover: the waiter crossing with a tray (`data-mover="waiter"`).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/scenes-have-movers.test.tsx`. Expected: PASS, with 2 bar cases added.
- [ ] **Step 3: Compare by eye** against `bar-evening.html` after Task 7 Step 5.

### Task 7: The check page and screenshots (D128, D131)

**Files:**
- Create: `src/places/frame-rate.ts`, `src/screens/scene-check-screen.tsx`, `src/styles/scene-check.css`, `e2e/scenes.spec.ts`
- Modify: `src/route.ts` (route `{ name: "scenes" }` at `SCENES_PATH = "/scenes"`), `src/app.tsx` (render it before any identity or install gate: it needs no session and shows no game data), `playwright.config.ts` (`ONNU_SCENES=1` runs only `scenes.spec.ts`, as `ONNU_PLACES` does)
- Test: `test/frame-rate.test.ts`, `test/route.test.ts` (add), `test/scene-check-screen.test.tsx`

**Interfaces:**
- Produces: `framesPerSecond(stamps: readonly number[]): number`, the frames between the first and last stamp per second, rounded down, and 0 for fewer than two stamps. Also `GATE_FPS = 50`, `GATE_SHOWN_MS = 2000`, `MEASURE_MS = 10_000`.
- Produces: `SceneCheckScreen()`. It reads `?place=&band=&shape=` (defaults `bar`, `evening`, `useSceneShape()`). Selects list only the ported scenes, labelled with `WEEK_PLACE_NAMES` and band names. After the `scene-frame` appears it shows "shown in N ms", then the fps over `MEASURE_MS` from `requestAnimationFrame` stamps, and pass or fail against the two gate numbers. Only drawings; nothing links to it.

- [ ] **Step 1: Write the failing tests.** `framesPerSecond([])` is 0, `[0]` is 0, `[0, 16, 32, …, 1008]` (64 stamps) is 62, and `[0, 1000]` is 1. `parseRoute("/scenes")` is `{ name: "scenes" }`. `scene-check-screen.test.tsx`: with `?place=filter-coffee&band=night&shape=tall`, a `PlaceScene` has those data attributes. A query naming an unported or unknown place falls back to the defaults.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/frame-rate.test.ts test/route.test.ts test/scene-check-screen.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Screenshots.** `e2e/scenes.spec.ts` visits `/scenes?…` for every ported scene, wide at 1280×720 and tall at 360×740, with animations stopped, into `test-results/scenes/<place>-<band>-<shape>.png`. Run `ONNU_SCENES=1 pnpm --filter @onnu/web exec playwright test e2e/scenes.spec.ts`. Look at every image, do Task 5 Step 3 and Task 6 Step 3, then show Joshua the set.

### Task 8: Finish pull request 1

- [ ] **Step 1: Build** `pnpm --filter @onnu/web build`. List `apps/web/dist/assets/`. Expected: a separate chunk for `filter-coffee` and for `bar`, and the main chunk's gzipped size recorded before and after for the pull request text.
- [ ] **Step 2: Run** `pnpm check` and `pnpm e2e`. Paste both outputs. Expected: all pass.
- [ ] **Step 3: Checklist.** Add rows to `docs/2026-11-27-onnu-phone-checklist.md` section 2: W1 — `/scenes` on the S23 shows the bar's evening within 2 s and at 50 fps or more, numbers written down (D128); W2 — the filter coffee's four bands, tall, look like the mockups on the S23.
- [ ] **Step 4: Review** the diff as a reviewer would, and list what was not verified.
- [ ] **Step 5: Commit when Joshua asks.** Two commits: `docs: A32 places by weekday (spec, brief, plan, approved mockups)` and `feat(web): the places frame, the filter coffee and the scene check page (A32 part 1)`. Joshua deploys and runs W1 and W2. **If W1 fails, stop:** put the D128 fallback (baking the still art) to Joshua by MCQ before pull request 2.

---

# Pull request 2: the other six places and the switch

Branch `feat/a32-places-all` from `origin/main` after pull request 1 is merged and W1 has passed. Tasks 9–13 follow Task 5's pattern: port wide and tall, `data-mover` on every mover, `sceneId` of `<place>-<band>-<shape>`, add the loader, run `test/scenes-have-movers.test.tsx` (expected: PASS with 8 new cases), then compare each band by eye with the mockup through `e2e/scenes.spec.ts`.

### Task 9: The bar seated on the floor, all four bands (rewritten by A34, 5 Dec 2026)

Was "the bar's morning, day and night" from `bar-four.js`. A34 (D132–D137) changed the bar's view, so the evening from Task 6 is re-ported too (C28). Source: `docs/mockups/places/bar-ground-four.html` and the scripts it loads (`bar-ground-four.js`, `bar-ground.js`, `bar-lower.js`, `figures.js`, `bar-eye-four.js`, `bar-eye-parts.js`, plus the A32 bar scripts).

**Files:** modify `src/places/bar/` — `seat.tsx` (two cameras: the table at 28°, eyes 0.76 m, `lowCam`; the room's eye-level camera with the eye line at y 350, D132), `room.tsx` (the eye-level room: `eyeRoom`, `atBar`, `roomTables`, the chandelier, the light per band from `eyeLight`), `evening.tsx` (re-ported), `bands.ts` (all four), `drinks.tsx` (`rocks3` with ice, D134), `waiter.tsx` (on the room camera, trays per band); create `people.tsx` (the figure-sheet figures in the simple-faces style, placed with their heads on the eye line, D133; split by view if it passes ~200 lines), `morning.tsx`, `day.tsx`, `night.tsx`.
- [ ] **Step 1: Port** the two cameras and the eye-level room, then the four bands with their tables (`bandTable`, `fillTable`; at night `g4NightTable` with rocks glasses and ice, no lime), the people per band (D133's table), the mopper in the morning, the waiter with the band's tray. Tall: the arch stamp at x 480, y 560, 0.42 (D135).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/scenes-have-movers.test.tsx`. Expected: PASS with the bar's 8 cases.
- [ ] **Step 3: Compare by eye** every bar band, wide and tall, against `bar-ground-four.html` through `e2e/scenes.spec.ts`; Claude looks at every screenshot before showing Joshua.
- [ ] **Step 4: Gate again** (D137): after the deploy, Joshua runs W6 and W7 on the S23. Pull request 2 does not merge until both pass.

### A35 changes to Tasks 9-15 (8 Dec 2026)

A35 (D138-D146) replaces the phone's arch stamp with a full-bleed tall scene drawn for the phone. Where Tasks 5, 6, 9 and 10-13 say "tall: the arch stamp" or "port wide and tall", read this block instead.

- **Each place's tall scene** is built from its wide parts, laid out again for 390 x 844 (D140), with its hero in the free strip, y 430-530 of the scene (D139), and a mover in view (D141). No `archPath`, no `PatternField`, no `Motif` (D146): they are deleted as each place's tall band replaces its arch.
- **Mockup first (D144).** Before a place's tall port, draw its four tall bands over `phone-table/table.png` on a page like `coffee-tall-options.html`; Joshua approves it. The bar's four tall bands are approved already (D142, way D of `phone-bar-tall.html`, source `bar-tall.js`).
- **New Task 9b: the phone scenes for the bar and the filter coffee.** Redo the bar's tall layout from way D (`src/places/bar/tall.tsx` and a tall table per band; the evening's beer table moved in, D142) and the filter coffee's tall bands from the approved tall mockup (`src/places/filter-coffee/tall-*.tsx`); delete the arch code in `bar-band.tsx` and `coffee-band.tsx`; keep the wide scenes exactly as they are. Tests: the scene-has-movers test also runs tall (every band keeps a mover); `e2e/scenes.spec.ts` shoots every tall scene wide-by-tall under the table. Gate: W8 (bar evening) and W9 (coffee's heaviest band) on the S23, first open (D145).
- **Tasks 10-13** (beach, metro, Big Temple, tea hills, procession): each draws wide and its own tall scene, after the mockup is approved. Each ends with its gate row: W10 beach, W11 metro, W12 Big Temple, W13 tea hills, W14 procession; the place is not merged until the row passes.
- **Task 14** keeps the table part already built (the table draws `PlaceScene`, `now` prop, its tests) and still deletes `src/scene/` and the A25 places.
- **Task 15** shoots 56 images with the table; every tall one is looked at for the hero in the strip with 2, 4 and 6 players (Q24) and at 360 x 640, 360 x 740 and 412 x 915 (Q25).

### A36 change to Task 10 (9 Dec 2026)

A36 (D147-D149) changes the beach's tall night only: delete the `Bulb` and its glow from `src/places/beach/tall-night.tsx`, move the moon to x 305, y 118, radius 20 with its track under it (source `docs/mockups/places/beach-night-moon.js`, option A). Test first: the tall night has no bulb mover and its moon sits at that place. Then W10 is run again on the S23 (D149).

### Task 10: The beach

**Files:** create `src/places/beach/` (window, sea, ledge with two tender coconuts and striped straws, the four bands, `bands.ts`, `beach.css`). Source: `a.js`, `a2.js` (the coconut versions). Movers: the curtain, the kite, the rolling wave line; the ceiling fan in the day band. No tumblers, no steam.

### Task 11: The metro

**Files:** create `src/places/metro/` (city, train, four bands, `bands.ts`, `metro.css`). Source: `p5.js`, `p5b.js`. Mover: the train.

### Task 12: The Big Temple

**Files:** create `src/places/big-temple/` (tower, courtyard, pilgrims, four bands, `bands.ts`, `big-temple.css`). Source: `p3.js`, `p3b.js`. Movers: pilgrims walking, two with flower baskets; oil lamps flicker at night. No pigeons, no flag.

### Task 13: The tea hills and the procession

**Files:** create `src/places/tea-hills/` (source `p2.js`, `p2b.js`; morning mist sea with hilltops and the low pink-gold sky; day pluckers and sliding cloud shadows; evening and night faint mist) and `src/places/procession/` (source `proc-parts.js`, `proc4.js`; three elephants in a row; umbrellas twirl, whisks wave; torches flicker at night).

### Task 14: The table switches over; the A25 places go (D105, D107, D108, D130)

**Files:**
- Modify: `src/places/place-types.ts` (`PlaceBands = Record<TimeBand, BandArt>`), `src/places/load-place.ts` (`PLACE_LOADERS: Record<PlaceId, …>`), `src/table/table-screen.tsx` (`useSceneClock`, `useSceneShape`, `<PlaceScene>` in place of `TableScene`; class `table-${band}` after checking no CSS uses the old class), `src/screens/your-games.tsx` and `src/styles/home.css` (remove the row picture), `src/content/words.ts` (remove `PLACE_NAMES`), `src/main.tsx` (drop the scene CSS imports), `src/table/table.css` (comments that name D105)
- Delete: `src/scene/` (all of it, after `grep -rn "scene/" src test e2e` shows no other user), `test/place-id.test.ts`, `test/place-scene.test.tsx`, `test/scene-life.test.tsx`, `test/time-of-day.test.ts`, `test/scene-css.test.ts`, `e2e/places.spec.ts`, and the `ONNU_PLACES` branch in `playwright.config.ts`
- Test: `test/result-overlay.test.tsx` (replace the D106 D50 block), `test/table-screen.test.tsx`, `test/your-games.test.tsx`

- [ ] **Step 1: Rewrite the tests first.** `table-screen.test.tsx`: with the clock injected at Thursday 2026-12-10 18:00, the table, a spectator's table and a finished game's table each show `place-scene` with `data-place="filter-coffee"` and `data-band="evening"` (Review Focus 4). `your-games.test.tsx`: no row has an element with class `game-row-place`; delete the A24 different-pictures test and the `PLACE_NAMES` keys test. `result-overlay.test.tsx`: the result card shows over a `place-scene`. Cards stay flat: `render(<Card …>)` for a number, a power card and a wild contains no `Gradient` and no `filter` (D126).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/table-screen.test.tsx test/your-games.test.tsx test/result-overlay.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** the changes and deletions. `TableScreen` gets an optional `now` prop for the test, defaulting to the device clock.
- [ ] **Step 4: Run** `pnpm --filter @onnu/web test`. Expected: PASS. `pnpm --filter @onnu/web typecheck` proves every place has all four bands.

### Task 15: Screenshots with the table, checks, finish pull request 2 (D131)

**Files:** modify `e2e/scenes.spec.ts`, `docs/2026-11-27-onnu-phone-checklist.md`, `src/screens/scene-check-screen.tsx` (all places now listed; no code change expected beyond the list).

- [ ] **Step 1: Screenshots with the table.** Extend `e2e/scenes.spec.ts`: for each place and band, set `page.clock` to that weekday and hour (Monday 2026-12-07 to Sunday 2026-12-13; hours 7, 12, 18, 23), open a two-player table as `e2e/places.spec.ts` did, skip the deal, and shoot at 1280×720 and 360×740. That makes 56 images in `test-results/scenes/table/`. Look at every one. Nothing the player needs sits under a hero, and the 360 px table reads. Then show Joshua.
- [ ] **Step 2: Build** and record each place's chunk size and the main chunk's size.
- [ ] **Step 3: Run** `pnpm check` and `pnpm e2e`. Paste both outputs. Expected: all pass.
- [ ] **Step 4: Checklist** rows: W3 — the table shows today's place in the current band (laptop and S23); W4 — its mover moves; W5 — with Android's "Remove animations" on, the scene shows and nothing moves; W6 — Home rows show no place picture.
- [ ] **Step 5: Review** the diff, list what was not verified (the iPhone, Q21), and commit when Joshua asks: `feat(web): seven places by weekday on every table (A32 part 2)`. Then one Opus whole-branch review per pull request before merge, as for A25.

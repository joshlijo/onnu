# Table redesign and the deal (A25) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The table fills its empty space with life: a 1.5× phone fan, flying cards, a real deck, a chappal that deals and marks the turn (Part 1); a place per room at four times of day, shown on Home too (Part 2); the card characters, big moments, moods and a win party (Part 3).

**Architecture:** Web-only apart from one protocol field (`StateFrame.game`). Every choice behind a movement is a pure function in its own file with unit tests (fan slices, deal order, place for a room, mood for a player); components read those and animate with `motion` (D97), animating only `transform` and `opacity`. Animations start only from a live frame's `event` (a resync has `event: null`), except the deal, which starts from the device's own dealt-game memory.

**Tech Stack:** TypeScript, React 19, `motion` 14.14.0 (`motion/react`), Vitest on happy-dom, Playwright, Cloudflare Durable Objects (one server line).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A25: D96–D114, C12–C15, Q13–Q15 (and the revised D22, D23, D27, D52, D56, D59, D92).

**Branch:** `feat/table-redesign`, cut from `main` 66c8824. Part 1 commits the spec and this plan with its code (C1). Parts 2 and 3 each get a new branch from `main` after the previous part merges (`feat/table-places`, `feat/table-characters`). One commit per part (D96).

**Parts 2 and 3 are outlines.** Their tasks name files, interfaces and tests; before each part is built, its tasks are refined against the merged code of the part before (an amendment to this plan if anything decided changes).

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no default exports, files under about 200 lines, kebab-case file names. `table-screen.tsx` (116 lines) and `table.css` (137) grow: new pieces go in new files under `apps/web/src/table/` and `apps/web/src/scene/`.
- Flat only (D18): no gradients, glows, blurred shadows or `filter: blur`; fireflies, the lighthouse lamp and confetti are flat shapes.
- Only `transform` and `opacity` animate (D97). Idle loops pause while `document.visibilityState` is `hidden`.
- `prefers-reduced-motion: reduce`: the deal still plays; nothing else moves (D98). One hook, `useReducedMotion` from `motion/react`, is the only reader.
- No card id below the top card reaches a client (D29, `security.md`): the pile's under-cards are only top cards this screen was already sent (D100).
- Words on screen live only in `apps/web/src/content/words.ts` (D51), as neutral placeholders. Card names on banners come from `cardLabel` (already rule identifiers).
- Test player ids are `"a"`, `"b"`, `"c"`; no personal words in tests or fixtures.
- New dependency: `motion` 14.14.0 in `apps/web` `dependencies`, installed with `pnpm --filter @onnu/web add motion@14.14.0` (Joshua approved, D97). No other new package.
- Done means `pnpm check` passes with its output shown, and `pnpm e2e` still passes.

## Review Focus

1. A resync (reload, reconnect, hello) arrives with `event: null` after a live play: nothing flies and the deal does not replay. (Task 4, test "a resync starts no flight"; Task 6, test "a dealt game is not dealt again".)
2. A move arrives while the deal is still running (the other player is quick): the deal finishes at once and the new board shows, with no card shown twice. (Task 6, test "a newer state ends the deal".)
3. The player taps a card the instant the deal ends, or during it: during it the tap only skips; no move is sent. (Task 6, test "a tap during the deal skips and sends nothing".)
4. A huge hand (25–30 cards after stacks): the fan's slices stay in order, inside the hand, and every playable card keeps a wider slice than every dimmed one. (Task 2, test "30 cards with 2 playable".)
5. Local storage is unavailable or throws (private mode): the deal still plays and the table works. (Task 6, test "a throwing storage still deals".)

---

## Part 1: table and hand (C1)

### Task 1: The game number on every state frame (D102 protocol)

**Files:**
- Modify: `packages/protocol/src/server-frames.ts` (`StateFrame` gains `game: number`)
- Modify: `apps/server/src/room-send.ts` (`stateFrameFor` takes `game`), its callers in `room-send.ts` (`sendState`) and `room.ts:196` (the hello), reading `store.readRoom().gameNumber`
- Modify: `apps/web/src/room/read-frame.ts` (`STATE_KEYS` gains `"game"`, checked as a number)
- Modify: `apps/web/test/frames.ts` and any server test fixture that builds a `StateFrame`
- Test: `apps/server/test/room-rematch.test.ts`, `apps/web/test/read-frame.test.ts`

**Interfaces:**
- Produces: `StateFrame = { type: "state"; seq: number; game: number; event: GameEvent | null } & (…)`; `stateFrameFor(game: GameState, seq: number, gameNumber: number, playerId: PlayerId, event: GameEvent | null): StateFrame | null`.

- [ ] **Step 1: Write the failing tests.** In `room-rematch.test.ts`: "the state frame carries the game number": the first game's frames have `game: 1`; after a rematch, the next `dealt` frame has `game: 2`; a hello resync during game 2 also has `game: 2`. In `read-frame.test.ts`: "a state frame without a number game is refused" (missing `game`, and `game: "1"`).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/server exec vitest run test/room-rematch.test.ts` and `pnpm --filter @onnu/web exec vitest run test/read-frame.test.ts`. Expected: FAIL (`game` undefined; frame accepted).
- [ ] **Step 3: Implement.** Thread `room.gameNumber` into `stateFrameFor`; the reader requires `typeof value.game === "number"`. Update fixtures.
- [ ] **Step 4: Run `pnpm check`.** Expected: all green.

### Task 2: The phone fan (D99)

**Files:**
- Create: `apps/web/src/table/fan-slots.ts`
- Modify: `apps/web/src/table/hand.tsx` (sets `--slot` and `--fan` per card), `apps/web/src/table/hand.css` (the phone block)
- Test: `apps/web/test/fan-slots.test.ts`, `apps/web/test/hand.test.tsx`

**Interfaces:**
- Produces: `fanSlots(playable: readonly boolean[]): number[]`: one number per card in `[0, 1]`, the card's left edge as a fraction of the room left over after one card's width; constants `PLAYABLE_SLICE_WEIGHT = 3`, `DIMMED_SLICE_WEIGHT = 1.3`, `PHONE_FAN_SCALE = 1.5`.

- [ ] **Step 1: Write the failing tests** in `fan-slots.test.ts`, `describe("D99 fan slots")`:
  - "one card sits in the middle": `fanSlots([true])` equals `[0.5]`.
  - "even slices when nothing is playable": `fanSlots([false, false, false])` equals `[0, 0.5, 1]`.
  - "a playable card's slice is 3 to 1.3": for `[true, false, false]`, slot 1 − slot 0 equals `3 / 4.3` and slot 2 − slot 1 equals `1.3 / 4.3` (to 6 places).
  - "the last card's slice is not counted": `fanSlots([false, true])` equals `[0, 1]`.
  - "30 cards with 2 playable": slots rise strictly, start at 0, end at 1, and each playable card's slice is wider than every dimmed card's.
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/fan-slots.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `fanSlots`.** Weight each card but the last; slot *i* is the running sum of weights before it over the total.
- [ ] **Step 4: Wire the fan.** `Hand` passes `--slot` (from `fanSlots(cards.map(isPlayable))`) beside today's `--fan` angle. In `hand.css`, inside `@media (max-width: 700px)`: the hand is `position: relative` with a fixed height, each `.hand-card` is `position: absolute; left: calc(var(--slot) * (100% - var(--phone-card-w)))` with `--phone-card-w: calc(1.5 * clamp(3.4rem, 8vw, 5.6rem))` applied as the card's width, the arc kept (`rotate: var(--fan)`), and today's `overflow-x: auto` and `rotate: 0deg` rules removed. The laptop rules are unchanged.
- [ ] **Step 5: Add to `hand.test.tsx`:** "each card carries its slot": three cards, one playable, the buttons' `--slot` values equal `fanSlots` for that hand. Run `pnpm --filter @onnu/web test`. Expected: PASS.

### Task 3: The messy pile and the deck (D100 pile, D101)

**Files:**
- Create: `apps/web/src/table/pile-memory.ts`, `apps/web/src/table/deck.ts`, `apps/web/src/table/use-pile-history.ts`
- Modify: `apps/web/src/table/piles.tsx`, `apps/web/src/table/table.css` (or a new `piles.css` if `table.css` passes 200 lines)
- Test: `apps/web/test/pile-memory.test.ts`, `apps/web/test/deck.test.ts`, `apps/web/test/table-screen.test.tsx`

**Interfaces:**
- Produces: `rememberTop(history: readonly Card[], previousTop: Card | null, nextTop: Card): Card[]` (at most `MAX_UNDER_CARDS = 3`, newest last; a top with the same id as `previousTop` adds nothing); `underAngle(index: number, cardId: string): number` (degrees in `[-12, 12]`, the same for the same input); `deckLayers(drawPileCount: number): number` (`0` at 0, else `min(MAX_DECK_LAYERS = 6, ceil(count / DECK_CARDS_PER_LAYER = 15))`); `deckHint(actions: TableActions, view: PlayerView): boolean` (`actions.canDraw && view.playableCardIds.length === 0`); `usePileHistory(topCard: Card): Card[]`.

- [ ] **Step 1: Write the failing tests.** `pile-memory.test.ts`: "keeps the last three tops, newest last"; "the same top again adds nothing"; "a fresh screen has no history" (`rememberTop([], null, top)` equals `[]`); "the angle is stable and within 12 degrees". `deck.test.ts`: "95 cards draw 6 layers, 16 draw 2, 1 draws 1, 0 draws 0"; "the hint shows only when drawing is the only move" (cases: my turn with nothing playable → true; with a playable card → false; a stack coming → false; not my turn → false). `table-screen.test.tsx`: "a fresh table shows plain edges under the top card" (the under-cards carry no face: test id `under-edge`, count 3); "a played card's predecessor peeks out" (render, then a new state with a new top: one `under-card` showing the old top's label).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/pile-memory.test.ts test/deck.test.ts test/table-screen.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** the pure functions, then `Piles`: the draw pile renders `deckLayers` offset backs and gets class `wiggle` when `deckHint` is true (the CSS keyframe is a small `rotate`, off under reduced motion); the discard renders the remembered tops (or three blank `under-edge` cards when the history is empty) at `underAngle` under the top card. The history lives in `usePileHistory`, in memory only. On phones (`max-width: 700px`) the table's middle row takes the free height and the pile cards are 1.35× today's `.card-pile` width, so the piles sit higher and larger (D99).
- [ ] **Step 4: Run `pnpm --filter @onnu/web test`.** Expected: PASS.

### Task 4: Cards that fly (D100 flights, D97 dependency)

**Files:**
- Modify: `apps/web/package.json` (via `pnpm --filter @onnu/web add motion@14.14.0`)
- Create: `apps/web/src/table/flights.ts`, `apps/web/src/table/seat-anchors.ts`, `apps/web/src/table/flight-layer.tsx`
- Modify: `apps/web/src/table/table-screen.tsx` (renders `FlightLayer`), `apps/web/src/table/opponents.tsx`, `apps/web/src/table/hand.tsx`, `apps/web/src/table/piles.tsx` (each marks its anchor with `data-anchor`)
- Test: `apps/web/test/flights.test.ts`, `apps/web/test/table-screen.test.tsx`

**Interfaces:**
- Produces: `type Anchor = { kind: "seat"; playerId: PlayerId } | { kind: "hand" } | { kind: "deck" } | { kind: "pile" }`; `type Flight = { from: Anchor; to: Anchor; card: Card | null; count: number }` (`card: null` is a back); `flightsFor(event: GameEvent | null, viewer: PlayerId | null): Flight[]`; `anchorSelector(anchor: Anchor): string` (`[data-anchor="seat:b"]`, `"hand"`, `"deck"`, `"pile"`); `FLIGHT_MS = 450`; `<FlightLayer flights={Flight[]} />`.

- [ ] **Step 1: Write the failing tests** in `flights.test.ts`, `describe("D100 flights")`:
  - "a resync starts no flight": `flightsFor(null, "a")` equals `[]`.
  - "an opponent's play flies from their seat to the pile": `played` by `"b"` → `[{ from: seat b, to: pile, card, count: 1 }]`.
  - "my play flies from my hand": `played` by `"a"` with viewer `"a"` → from `hand`.
  - "a draw of 2 flies two backs to the drawer": `drew` by `"b"`, count 2 → `[{ from: deck, to: seat b, card: null, count: 2 }]`; by the viewer → to `hand`.
  - "taking a stack of 8 flies eight backs"; "a catch flies the penalty to the target"; "a pass, a call and a deal fly nothing" (the deal is Task 6's).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/flights.test.ts`. Expected: FAIL.
- [ ] **Step 3: Install `motion`** with the command in Global Constraints and confirm `pnpm --filter @onnu/web build` still builds; note the `dist/assets/*.js` total size before and after in the commit body (D97).
- [ ] **Step 4: Implement** `flightsFor` and `FlightLayer`: an absolutely positioned, `pointer-events: none` layer; for each flight it reads the two anchors' `getBoundingClientRect()`, renders `count` cards (staggered 60 ms), and animates them with `motion` from the first rect to the second over `FLIGHT_MS` with a small overshoot, then removes them. With reduced motion it renders nothing. The table passes `flightsFor(state.event, viewer)`, keyed by `state.seq` so each frame flies once.
- [ ] **Step 5: Add to `table-screen.test.tsx`:** "a live play renders a flight and a resync does not": a frame with a `played` event renders one `flight` test id; the same seq resent with `event: null` renders none. Run `pnpm --filter @onnu/web test`. Expected: PASS.

### Task 5: The chappal marks the turn (D103)

**Files:**
- Create: `apps/web/src/table/chappal.tsx` (the art, from the mockup's `chappal(ink, face)` in `docs/mockups/onnu-card-set.html`), `apps/web/src/table/chappal-marker.tsx`
- Modify: `apps/web/src/table/opponents.tsx` (the ▶ `turn-marker` span goes), `apps/web/src/table/table-screen.tsx`
- Test: `apps/web/test/table-screen.test.tsx`, `apps/web/test/spectator.test.tsx`

**Interfaces:**
- Consumes: `Anchor`, `anchorSelector` (Task 4).
- Produces: `<ChappalMarker turn={Anchor | null} spin={boolean} />`, test id `turn-marker`, accessible name "Their turn" when on a seat and `WORDS.yourTurn` when on the hand; `HOP_MS = 600`.

- [ ] **Step 1: Write the failing tests.** "the chappal sits by the player whose turn it is" (turn `"b"`: `turn-marker` has `data-at="seat:b"`); "on my turn it sits by my hand" (`data-at="hand"`, and the `my-turn` pill still shows); "an Addi venuma play spins it" (`data-spin="true"` after a `played` event whose card kind is `addi-venuma`); "a finished game has no marker". In `spectator.test.tsx`: "a spectator sees the marker".
- [ ] **Step 2: Run them to see them fail.** Expected: FAIL (the old marker has no `data-at`).
- [ ] **Step 3: Implement.** The marker is fixed-positioned beside its anchor's rect (re-read on resize); when `turn` changes it hops on an arc (x/y keyframes with a raised midpoint) over `HOP_MS`; reduced motion moves it without the hop.
- [ ] **Step 4: Update `apps/web/e2e/two-player-game.spec.ts`** only if it reads the old marker (it reads `my-turn`, which stays). Run `pnpm --filter @onnu/web test`. Expected: PASS.

### Task 6: The deal (D102, D113)

**Files:**
- Create: `apps/web/src/table/deal-order.ts`, `apps/web/src/table/dealt-games.ts`, `apps/web/src/table/use-deal.ts`, `apps/web/src/table/deal-layer.tsx`
- Modify: `apps/web/src/table/table-screen.tsx` (`data-dealing`, the skip tap, the hand lock), `apps/web/e2e/play-turn.ts` and `two-player-game.spec.ts` (skip each deal)
- Test: `apps/web/test/deal-order.test.ts`, `apps/web/test/dealt-games.test.ts`, `apps/web/test/table-screen.test.tsx`, `apps/web/test/spectator.test.tsx`

**Interfaces:**
- Consumes: `Anchor`, `FlightLayer`'s animation approach (Task 4), `ChappalMarker` (Task 5).
- Produces: `dealOrder(players: readonly { id: PlayerId; cardCount: number }[], first: PlayerId, direction: 1 | -1): PlayerId[]` (round the table from `first`, one card per seat per round, skipping a seat that has all its cards); `dealGapMs(totalCards: number): number` (`min(DEAL_GAP_MS = 95, DEAL_MAX_MS = 4000 / totalCards)`); `hasDealt(storage: Storage | null, roomId: string, game: number): boolean` and `markDealt(storage: Storage | null, roomId: string, game: number): void` (key `onnu.dealt.<roomId>`, value the game number; any storage error counts as not dealt and is swallowed); `useDeal(args: { roomId: string; game: number; status: "playing" | "finished"; seq: number }): { dealing: boolean; skip: () => void }`.

- [ ] **Step 1: Write the failing tests.** `deal-order.test.ts`: "two seats of seven alternate, first player first" (14 ids, `b a b a …` when `b` goes first); "three seats with counts 7, 2, 5 deal round by round and drop full seats"; "direction −1 goes the other way". `dealGapMs`: "95 ms for 14 cards; 4000/42 ms for six seats of seven". `dealt-games.test.ts`: "a new game is not dealt, then is after markDealt"; "game 2 is new after game 1"; "a throwing storage still deals" (`getItem` throws → `hasDealt` false; `markDealt` does not throw); "a null storage still deals". `table-screen.test.tsx`: "a new game deals" (`table` has `data-dealing="true"`); "a dealt game is not dealt again" (storage already holds the game → no `data-dealing`); "a finished game does not deal"; "a tap during the deal skips and sends nothing" (click a hand card while dealing: `data-dealing` clears, `send` not called); "a newer state ends the deal" (seq rises while dealing → `data-dealing` clears); "reduce motion still deals" (`matchMedia` reduced → still `data-dealing="true"`). In `spectator.test.tsx`: "a spectator is dealt to the seats only" (`data-dealing="true"`, no `hand` anchor in the deal layer).
- [ ] **Step 2: Run them to see them fail.** `pnpm --filter @onnu/web exec vitest run test/deal-order.test.ts test/dealt-games.test.ts test/table-screen.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** `useDeal` starts when the game is `playing` and not yet dealt on this device, calls `markDealt` at the start (so a reload mid-deal does not replay), and ends on its timer, on `skip`, or when `seq` rises. `DealLayer` (a sibling of `FlightLayer`) shows the chappal at the deck flicking one back per id in `dealOrder` every `dealGapMs`, each flying to its seat (to the hand for the viewer); the viewer's backs then turn over together (scaleX to 0 and back), the top card turns up on the pile, and the chappal hops to the turn (Task 5's marker takes over). While dealing, the real hand and pile are hidden (`visibility: hidden`), the hand is `locked`, and a pointerdown anywhere on `.table` calls `skip`. Spectators: the same, with no `hand` anchor.
- [ ] **Step 4: Skip the deal in the e2e game.** In `play-turn.ts` add `async function skipDeal(page: Page): Promise<void>` that clicks the table when `[data-dealing="true"]` is present and waits until it is gone; call it after Start and after each Play again in `two-player-game.spec.ts`.
- [ ] **Step 5: Run `pnpm check` and `pnpm e2e`.** Expected: both pass.

### Task 7: Phone rows, review and C1 (D104)

**Files:**
- Modify: `docs/2026-11-27-onnu-phone-checklist.md` (new rows T1–T6 for Part 1, named so they don't clash with A-numbers)

- [ ] **Step 1: Add the Part 1 rows:** T1 the fan at 7, 15 and 25 cards (corners readable, playable cards tappable; answers Q14); T2 a new game deals with the chappal, then it hops to the first player; T3 a rematch deals; T4 a later first look on the other device deals today's counts; T5 a tap skips the deal; T6 plays and draws fly, the pile shows earlier cards, the deck thins and wiggles when Draw is the only move.
- [ ] **Step 2: Re-read the diff as a reviewer** (naming, error paths, reduced motion, no ids below the top card) and run `pnpm check`. Expected: green, output pasted.
- [ ] **Step 3: Commit C1 when Joshua asks:** the spec (A25), this plan and Tasks 1–7, one commit, message `feat(web): the table's phone fan, flying cards and the chappal deal; spec amendment A25`, with the bundle size before and after in the body. No co-author lines.

---

## Part 2: places (C2, outline)

### Task 8: Places and four times of day (D105, D106)

- Files: create `apps/web/src/scene/places.ts`; modify `apps/web/src/scene/time-of-day.ts`, `use-time-of-day.ts`; tests `apps/web/test/places.test.ts`, `time-of-day.test.ts`.
- Interfaces: `type PlaceId = "palms" | "lighthouse" | "backwater" | "tea-hills" | "jungle-elephant" | "paddy-fields"`; `placeFor(roomId: string): PlaceId` (a stable string hash of the id, modulo 6); `type TimeOfDay = "dawn" | "day" | "golden" | "night"`; `timeOfDay(hour)` with `DAWN_START_HOUR = 6`, `DAY_START_HOUR = 7`, `GOLDEN_START_HOUR = 17`, `NIGHT_START_HOUR = 18`; `PALETTES: Record<PlaceId, Record<TimeOfDay, ScenePalette>>` with `ScenePalette = { sky: string; far: string; near: string; ink: string }`.
- Tests: the four boundaries (5→night, 6→dawn, 7→day, 16→day, 17→golden, 18→night); `placeFor` is stable for one id and reaches all six over 600 random ids; every palette entry exists (a typed `Record` makes a missing one a type error).

### Task 9: The six places drawn (D105, D106; D22 revised)

- Files: create `apps/web/src/scene/place-scene.tsx` and one file per landmark under `apps/web/src/scene/landmarks/`; modify `table-scene.tsx` (the night mat and dotted desk go), `scene.css`, `table-screen.tsx` (passes `placeFor(roomId)`); add `apps/web/e2e/places.spec.ts`, a screenshot run of all 24 place-and-time pictures (not in `pnpm e2e`'s pass/fail; run by hand for D104).
- Tests: `table-scene.test.tsx`: each place renders its landmark test id at each time of day; the night table has no `mat` test id.

### Task 10: Shared life (D107)

- Files: create `apps/web/src/scene/scene-life.tsx`, `scene-life.css`.
- Tests: clouds, kite and birds render by dawn, day and golden hour, stars and fireflies at night; under reduced motion nothing has an animation class; the layer has `pointer-events: none`.

### Task 11: A place on each Home row, rows S1–S3, C2 (D108)

- Files: modify `apps/web/src/screens/your-games.tsx`, `apps/web/src/styles/home.css`, `apps/web/src/content/words.ts` (place names); checklist rows S1–S3 for Part 2 (the place at the current time, Home pictures, the 24-picture screenshot run).
- Tests: `your-games.test.tsx`: each row starts with its room's place picture, named by `placeFor(roomId)`'s words; two rows with the same players and different rooms show different pictures when `placeFor` differs.
- C2 when Joshua asks: `feat(web): every room its own place, at four times of day (A25 Part 2)`.

## Part 3: characters (C3, outline)

### Task 12: Avatar moods (D111)

- Files: create `apps/web/src/avatars/mood.ts`, `apps/web/src/avatars/mood-faces.tsx`; modify `avatar.tsx`, `opponents.tsx`, `result-overlay.tsx`.
- Interfaces: `type Mood = "waiting" | "eager" | "crying" | "asleep" | "party"`; `moodFor(args: { playerId; view; here; event; now; lastEventAt }): Mood`, with `CRY_MIN_TAKEN = 4` and `CRY_MS = 3000`.
- Tests: the order of precedence (party > asleep > crying > eager > waiting); crying ends after 3 s; taking 3 does not cry.

### Task 13: The cast on the hills (D109)

- Files: create `apps/web/src/scene/cast.ts`, `apps/web/src/scene/cast-layer.tsx`, one file reusing each `apps/web/src/cards/faces/*` drawing at hill size; words in `words.ts`.
- Interfaces: `CAST = ["poda", "venda", "konjo", "neraiya", "rainbow-da", "kovam"]`; `phoneCastFor(roomId: string, game: number): [CastId, CastId]` (two different ids, stable); `reactionFor(event: GameEvent | null): CastId | null`.
- Tests: `phoneCastFor` gives two different, stable ids; Addi venuma has no reaction (the chappal spins, D103); a number card has none.

### Task 14: Big moments (D110)

- Files: create `apps/web/src/table/big-moments.ts`, `stack-tower.tsx`, `power-banner.tsx`, `call-pop.tsx`.
- Interfaces: `momentFor(event: GameEvent | null, view): Moment | null`, `type Moment = { kind: "banner"; card: Card } | { kind: "call" } | { kind: "catch" }`; the tower reads `view.stack.count`.
- Tests: Poda, Venda, Addi venuma and Kovam get a banner, Konjo and Neraiya do not (they build the tower), numbers get nothing; the tower shows `+N` while a stack is coming and clears when taken.

### Task 15: The win party, rows K1–K4, C3 (D112)

- Files: create `apps/web/src/table/win-party.tsx`, `win-party.css`; modify `result-overlay.tsx` (shows after the party); checklist rows K1–K4 for Part 3 (cast and reactions, banners and tower, moods, the party).
- Tests: a winner gets the party, then the result card; an ended, expired or no-winner dead game gets no party; reduced motion shows the result card at once.
- C3 when Joshua asks: `feat(web): the card characters, big moments, moods and a win party (A25 Part 3)`.

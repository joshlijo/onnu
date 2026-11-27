# Onnu Plan 3: Phase 1 Web App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `apps/web`, a React + Vite app served by the existing Worker, that lets Joshua play a full Onnu game for 2–6 players in two browsers: identity, room link, lobby, the live table with the final card art and day and night tables, spectators and rematch, proven by one Playwright game.

**Architecture:** A types-only `@onnu/protocol` package holds the frame types both sides use (D44). The Worker serves `apps/web/dist` as static assets and runs only for `/api/*` (D45). In the browser, a plain TypeScript `RoomConnection` owns the WebSocket, reconnects with backoff and resyncs with `hello`. A pure `applyFrame` turns frames into a `RoomModel`, which React reads through `useSyncExternalStore` (D48). Screens are small components; cards are SVG components ported from the mockup (D50).

**Tech Stack:** React 19.3.1, Vite 8.3.8 (A10), @vitejs/plugin-react 6.3.0, Vitest 5.1.2 with happy-dom 21.0.4 and @testing-library/react 16.3.3, @playwright/test 1.65.1, @fontsource/fredoka 5.3.0. Existing: TypeScript 6.0.3, wrangler 4.168, pnpm 12.23.0, Node >=24.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendments A9 (D44–D60), A10 (vite 8.3.8) and A11 (D56 wash, D49 proxy errors, D61 last move), plus D7, D11, D14–D16, D18, D19, D22, D23, D29, D35, D36, D39, D41 and D43. Read `docs/2026-11-27-handoff-plan-3.md` too.

## Global Constraints

- **Branch and commits.** All work is on `feat/plan-3-web` (already created) as six commits: C1 protocol package and docs (end of Task 1); C2 web scaffold, identity and home (end of Task 3); C3 connection and lobby (end of Task 5); C4 card art and the table (end of Task 7); C5 rematch, spectators, errors and day/night (end of Task 8); C6 the Playwright game and CI (end of Task 9). Commit, push, `gh` and installs need Joshua's yes first. Never add `Co-Authored-By` or "Generated with" lines. The pre-commit hook needs `git add -A` first.
- **Dependencies (D52, D55; approved by Joshua 27 Nov 2026).** In `apps/web`: `pnpm add react@^19.3.1 react-dom@^19.3.1 @fontsource/fredoka@^5.3.0 @onnu/protocol@'workspace:*' @onnu/rules@'workspace:*'` and `pnpm add -D vite@~8.3.8 @vitejs/plugin-react@^6.3.0 @types/react@^19.3.3 @types/react-dom@^19.3.0 @testing-library/react@^16.3.3 @testing-library/dom@^10.4.2 happy-dom@^21.0.4 @playwright/test@^1.65.1 vitest@^5.1.2`. At the root: `pnpm add -D -w eslint-plugin-react-hooks@^7.1.1`. Re-run `npm view` first; if a version moved, say so before installing. Nothing else without asking.
- **Code style:** Prettier (no semicolons, double quotes, 2-space indent, es5 trailing commas, 100 columns). Kebab-case files (`lobby-screen.tsx`), PascalCase components and types, camelCase functions. No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`. Default exports only for `vite.config.ts`, `vitest.config.ts` and `playwright.config.ts`. Files under ~200 lines. Name every number (`RECONNECT_FIRST_MS = 500`).
- **Flat only (D18, `ui.md`):** no gradients (including `radial-gradient` and `linear-gradient`), no glows, no blurred shadows. Hard lip shadows (`box-shadow: 0 .08em 0 <ink>`) only. Colour is never the only cue: every number card has its colour's doodle, every power card its corner symbol, and every colour button its doodle and name.
- **Secrecy (D29, D35):** the token lives only in `localStorage` and the `Authorization` header and the `hello` frame. Never in a URL, a log, a test name or a snapshot. The web app renders only what the frames hold.
- **Words (D51):** labels come only from `apps/web/src/content/words.ts`, which holds the neutral placeholders "Last card!", "Catch!" and "Play again". No D17 or D24–D26 words anywhere in this plan's code, tests or commits. Tests find controls by role and `data-testid`, never by these labels. Names in tests are "Player A", "Player B"; ids are `"a"`, `"b"`.
- **Tests (`tests.md`):** test first; a `describe` names the D-number; test names read as rules. Web tests run in Vitest with `environment: "happy-dom"`; no real network or real timers (inject `fetch`, a socket factory and a scheduler).
- **Commands:** Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm build`, `pnpm e2e`, `wrangler types`, `playwright install chromium`). Joshua runs the dev servers. Plan 3 deploys nothing.
- **Done for each task:** the task's tests pass and `pnpm check` exits 0 (and `pnpm e2e` from Task 9 on). Paste the output.

## Review Focus

1. **The socket drops mid-game** (laptop lid, Wi-Fi blip, server restart). Expected: the table shows "Reconnecting…", reconnects with backoff, sends `hello`, and shows the current state; no move is sent twice. Pinned by Task 4 "reconnects after an unexpected close and says hello again" and "does not resend a move after a reconnect".
2. **A double tap** on a card, Draw or Start. Expected: one frame is sent; controls stay locked until a newer `state` or an `error` arrives. Pinned by Task 4 "locks moves until a newer state or an error arrives" and Task 7 "a second tap on a card sends nothing".
3. **Repeated or stale frames.** A resync repeats the same `seq` with `event: null`; a `room` frame arrives for someone else's hello. Expected: an equal `seq` replaces the state, a lower one is ignored, every `room` frame replaces the last. Pinned by Task 4's `applyFrame` tests.
4. **A bad or dead room link** (`/r/abc`, a room never created, `.wrangler` wiped). Expected: a "Room not found" screen with a link home, and no reconnect loop. Pinned by Task 2 "a malformed room id routes home" and Task 4 "stops on close 4404".
5. **A token the server no longer knows** (local data wiped, storage cleared on one device). Expected: the token is forgotten, the identity screen shows, and the player lands back in the same room after choosing a name. Pinned by Task 3 "an unknown token goes back to the identity screen and keeps the room" and Task 4 "stops on close 4401".

---

### Task 1: The protocol package (C1)

**Files:**
- Create: `packages/protocol/package.json` (`"name": "@onnu/protocol"`, `exports: { ".": "./src/index.ts" }`, `scripts.typecheck: "tsc -p tsconfig.json"`, dependency `@onnu/rules: workspace:*`), `packages/protocol/tsconfig.json` (extends base, `include: ["src"]`), `packages/protocol/src/index.ts`, `client-frames.ts`, `server-frames.ts`, `game-event.ts`, `errors.ts`, `http.ts`
- Modify: `apps/server/package.json` (add `@onnu/protocol: workspace:*`), `apps/server/src/client-frames.ts`, `server-frames.ts` (delete; importers switch), `game-event.ts` (keeps `eventFor` only), `errors.ts` (delete; importers switch), `room-send.ts`, `room-store.ts`, `room-lobby.ts`, `room-game.ts`, `http.ts`, `http-bodies.ts`
- Modify: `AGENTS.md` (layout: `packages/protocol`, `apps/web`; commands: `pnpm e2e`)
- Commit: `docs/2026-11-27-onnu-design.md` (A9, already edited) and this plan

**Interfaces:**
- Produces from `@onnu/protocol` (types only, no runtime code): `MoveIntent`, `ClientFrame`, `Phase`, `MemberSummary`, `RoomFrame` (now exported), `StateFrame`, `ErrorCode = RuleErrorCode | SetupErrorCode | ServerErrorCode`, `ErrorFrame { type: "error"; code: ErrorCode; roomId?: string }`, `ServerFrame`, `GameEvent`, `ServerErrorCode`, and the HTTP bodies `PlayerCreated { playerId: string; token: string }`, `Me { id: string; name: string; avatar: string }`, `RoomCreated { roomId: string }`, `HttpError { code: ServerErrorCode }`.
- The shapes are moved exactly as they are in `apps/server/src` today; nothing changes on the wire.

- [ ] **Step 1: Create the package** and move the type declarations, keeping their comments. `game-event.ts` in the server keeps `eventFor` and imports `GameEvent` from `@onnu/protocol`.
- [ ] **Step 2: Switch every server import** listed above to `@onnu/protocol`. `http.ts` annotates its JSON bodies with the HTTP types (`satisfies PlayerCreated` and so on).
- [ ] **Step 3: Run** `pnpm install` then `pnpm check`. Expected: exit 0 and the server's 96 tests still pass. No test changes; the type move is proven by the typecheck.
- [ ] **Step 4: Update `AGENTS.md`** (layout tree and the commands table: web tests `pnpm --filter @onnu/web test`, the game test `pnpm e2e`).
- [ ] **Step 5: Commit C1.** Show `git status`. On Joshua's yes: `git add -A && git commit -m "feat(protocol): share the frame types; spec amendment A9 and Plan 3"`.

### Task 2: Web workspace, assets and routes

**Files:**
- Create: `apps/web/package.json` (scripts `dev: "vite"`, `build: "vite build"`, `typecheck: "tsc -p tsconfig.json"`, `test: "vitest run"`, `e2e: "playwright test"`), `tsconfig.json` (extends base; `lib: ["es2024", "dom", "dom.iterable"]`, `jsx: "react-jsx"`, `types: ["vite/client"]`, `include: ["src", "test", "e2e", "*.ts"]`), `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.tsx`, `src/app.tsx`, `src/route.ts`, `src/styles/base.css`
- Modify: `apps/server/wrangler.jsonc` (D45 `assets` block), `eslint.config.ts` (react-hooks for `apps/web/**`), `package.json` (root `e2e: "pnpm --filter @onnu/web e2e"`)
- Test: `apps/web/test/route.test.ts`

**Interfaces:**
- Produces: `type Route = { name: "home" } | { name: "room"; roomId: string }`; `parseRoute(pathname: string): Route`; `roomPath(roomId: string): string` (`/r/<roomId>`); `useRoute(): Route` and `navigate(path: string): void` (pushState plus a listener set; `popstate` handled). `ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/`, a copy of the server's D36 pattern with a comment saying so (D44 keeps the protocol package types-only).
- `vite.config.ts`: `plugins: [react()]`, `server.proxy: { "/api": { target: "http://localhost:8787", ws: true } }` (D46).
- `vitest.config.ts`: `environment: "happy-dom"`, `include: ["test/**/*.test.{ts,tsx}"]` (so `e2e/` is not picked up).
- `wrangler.jsonc`: `"assets": { "directory": "../web/dist", "not_found_handling": "single-page-application", "run_worker_first": ["/api/*"] }`.

- [ ] **Step 1: Install** the dependencies from Global Constraints (Joshua's yes is already given in D52; re-check `npm view` first).
- [ ] **Step 2: Write the failing tests**, `describe("D47 routes")`: `it("/ is home")`; `it("/r/<22-char id> is that room")`; `it("a malformed room id routes home")` (`/r/abc`, `/r/` plus 23 characters); `it("an unknown path routes home")`; `it("roomPath builds /r/<id>")`.
- [ ] **Step 3: Run** `pnpm --filter @onnu/web test`. Expected: FAIL (`parseRoute` not defined).
- [ ] **Step 4: Implement** `route.ts`, then the scaffold: `index.html` (lang `en-IN`, title "Onnu"), `main.tsx` mounting `<App/>` in `StrictMode`, and `app.tsx` switching on `useRoute()` with placeholder screens.
- [ ] **Step 5: Add the `assets` block.** Then run `pnpm --filter @onnu/server test` with no `apps/web/dist`. If wrangler refuses a missing directory, add `"pretest"` and `"predev"` scripts to `apps/server/package.json`: `node -e "require('node:fs').mkdirSync('../web/dist',{recursive:true})"`, and say so in the task report.
- [ ] **Step 6: Run** `pnpm --filter @onnu/web build` (expected: `dist/index.html` written) and `pnpm check`. Expected: exit 0.

### Task 3: Identity and home (C2)

**Files:**
- Create: `apps/web/src/api.ts`, `src/device-token.ts`, `src/avatars/avatar.tsx`, `src/avatars/avatar-art.tsx`, `src/screens/identity-screen.tsx`, `src/screens/home-screen.tsx`, `src/content/words.ts`
- Modify: `apps/web/src/app.tsx`, `src/main.tsx` (import `@fontsource/fredoka/600.css` and `700.css`)
- Test: `apps/web/test/api.test.ts`, `test/device-token.test.ts`, `test/identity-screen.test.tsx`, `test/app.test.tsx`

**Interfaces:**
- Consumes: `Me`, `PlayerCreated`, `RoomCreated`, `ErrorCode` from `@onnu/protocol`; `useRoute`, `navigate`, `roomPath` (Task 2).
- Produces: `type ApiResult<T> = { ok: true; value: T } | { ok: false; code: ErrorCode | "network" }`; `createPlayer(name: string, avatar: AvatarId, fetchFn?: typeof fetch): Promise<ApiResult<PlayerCreated>>`; `readMe(token: string, fetchFn?): Promise<ApiResult<Me>>`; `createRoom(token: string, fetchFn?): Promise<ApiResult<RoomCreated>>`. Bearer header per D35. A non-JSON or unexpected body is `{ ok: false, code: "bad_message" }`; a thrown fetch is `"network"`. Each body is checked with `isRecord`/`hasExactKeys` from `@onnu/rules`, never cast.
- Produces: `TOKEN_KEY = "onnu.token"`; `readToken(storage: Storage): string | null`; `saveToken(storage: Storage, token: string): void`; `forgetToken(storage: Storage): void`.
- Produces: `AVATAR_IDS = ["cat", "dog", "fox", "owl", "frog", "bear", "bunny", "panda"] as const`, `type AvatarId`, `<Avatar id={string} size={number} />` (an id outside `AVATAR_IDS`, for example from an older device, draws a plain ink circle). The art is flat SVG in the card style (pastel fill, ink outline, D58).
- Produces: `WORDS = { callLastCard: "Last card!", catch: "Catch!", rematch: "Play again" } as const` (D51).
- `App` holds `me: Me | null` and `token`. On load: no token → identity; `readMe` 401 (`unknown_token`) → `forgetToken`, identity, and the current route is kept, so a room link rejoins after the name is chosen.

- [ ] **Step 1: Write the failing tests:**
  - `describe("D35 api")`: `it("createPlayer posts name and avatar as JSON and returns the token")`; `it("readMe sends the bearer header")` (assert on the fake fetch's `Request`); `it("a 401 returns unknown_token")`; `it("a thrown fetch returns network")`; `it("a body with extra keys returns bad_message")`.
  - `describe("D35 device token")`: `it("saves, reads and forgets the token under onnu.token")`.
  - `describe("D16 identity screen")`: `it("Continue is disabled until a name is typed")` (whitespace only counts as empty); `it("shows the server's invalid_name error")`; `it("offers the eight D58 avatars")` (8 radio inputs).
  - `describe("D47 app")`: `it("an unknown token goes back to the identity screen and keeps the room")` (start at `/r/<id>`, `readMe` answers 401, assert identity shows and the route is still the room).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces. Home shows the player's avatar and name and a "New room" button: `createRoom`, then `navigate(roomPath(roomId))`.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.
- [ ] **Step 5: Commit C2.** On Joshua's yes: `git add -A && git commit -m "feat(web): scaffold, static assets, identity and home"`.

### Task 4: Room connection and model

**Files:**
- Create: `apps/web/src/room/room-model.ts`, `src/room/apply-frame.ts`, `src/room/read-frame.ts`, `src/room/room-connection.ts`, `src/room/use-room.ts`, `src/room/error-text.ts`
- Test: `apps/web/test/apply-frame.test.ts`, `test/read-frame.test.ts`, `test/room-connection.test.ts`, `test/error-text.test.ts`

**Interfaces:**
- Consumes: `ServerFrame`, `ClientFrame`, `RoomFrame`, `StateFrame`, `ErrorFrame`, `ErrorCode` from `@onnu/protocol`.
- Produces: `type ConnectionStatus = "connecting" | "open" | "reconnecting" | "unknown-token" | "room-not-found"`; `type RoomModel = { status: ConnectionStatus; room: RoomFrame | null; state: StateFrame | null; error: ErrorFrame | null; pending: boolean }`; `INITIAL_MODEL`.
- Produces: `applyFrame(model: RoomModel, frame: ServerFrame): RoomModel` (pure). `room` replaces `room`. `state` replaces `state` when `frame.seq >= (model.state?.seq ?? 0)`, else is ignored; either way a newer-or-equal state clears `pending`. `error` sets `error` and clears `pending`.
- Produces: `readServerFrame(raw: unknown): ServerFrame | null`: a string that parses to a record whose `type` is `room`, `state` or `error` with that frame's top-level keys. Nested shapes are trusted: the same-origin server is the authority (D29). No casts: narrow with `isRecord`/`hasExactKeys` and a type predicate.
- Produces: `type SocketLike = { send(data: string): void; close(): void; addEventListener(type: "open" | "message" | "close", fn: (event: { data?: unknown; code?: number }) => void): void }`; `type Scheduler = (fn: () => void, ms: number) => () => void`.
- Produces: `class RoomConnection` with `constructor(options: { roomId: string; token: string; openSocket: (url: string) => SocketLike; schedule: Scheduler; url: string })`, `connect(): void`, `send(frame: ClientFrame): void` (sets `pending` for `move`, `start`, `set-rules` and `rematch`; refused while `pending`), `subscribe(listener: () => void): () => void`, `getModel(): RoomModel`, `dispose(): void`. Constants: `RECONNECT_FIRST_MS = 500`, `RECONNECT_MAX_MS = 8000`, `TRY_AGAIN_MS = 1000`, `CLOSE_UNAUTHENTICATED = 4401`, `CLOSE_ROOM_NOT_FOUND = 4404`.
- Produces: `roomSocketUrl(location: { protocol: string; host: string }, roomId: string): string` (`wss:` under `https:`, else `ws:`; path `/api/rooms/<id>/ws`).
- Produces: `useRoom(roomId: string, token: string): { model: RoomModel; send: (frame: ClientFrame) => void }` via `useSyncExternalStore`; it creates the connection in an effect and disposes it on cleanup (StrictMode-safe).
- Produces: `ERROR_TEXT: Record<ErrorCode, string>` and `errorText(code: ErrorCode): string` (D49), plain English, for example `not_your_turn: "It's not your turn yet"`, `not_host: "Only the host can do that"`, `not_enough_players: "You need at least two players"`, `try_again: "The server is busy. Try again"`.

- [ ] **Step 1: Write the failing tests:**
  - `describe("D48 applyFrame")`: `it("every room frame replaces the last")`; `it("a state with a higher seq replaces the held one")`; `it("a state with the same seq replaces it (a resync)")`; `it("a state with a lower seq is ignored")`; `it("an error is kept and clears pending")`.
  - `describe("D41 readServerFrame")`: `it("reads room, state and error frames")`; `it("returns null for non-JSON, an unknown type or extra top-level keys")`.
  - `describe("D48 RoomConnection")`, with a fake socket and a manual scheduler: `it("sends hello with the token on open")`; `it("reconnects after an unexpected close and says hello again")` (delays 500, 1000, 2000 … capped at 8000; reset after a successful open); `it("stops on close 4401 with status unknown-token")`; `it("stops on close 4404 with status room-not-found")`; `it("locks moves until a newer state or an error arrives")` (a second `send` while pending writes nothing); `it("does not resend a move after a reconnect")`; `it("re-sends a frame once after try_again, then keeps the error")` (D49); `it("dispose closes the socket and cancels any retry")`.
  - `describe("D49 error text")`: `it("has a non-empty line for every code")` (iterate `Object.entries(ERROR_TEXT)`; the `Record` type makes a missing code a typecheck failure).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces. On `try_again` the connection re-sends the frame it last sent (the hello, if that is what failed) once after `TRY_AGAIN_MS`; a second `try_again` for it stays in `error`.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.

### Task 5: Lobby (C3)

**Files:**
- Create: `apps/web/src/screens/room-screen.tsx` (picks lobby, table or a status screen from the model), `src/screens/lobby-screen.tsx`, `src/screens/room-status-screen.tsx` ("Connecting…", "Room not found" with a Home link), `src/ui/toast.tsx`, `src/ui/already-open-banner.tsx`
- Modify: `apps/web/src/app.tsx` (room route renders `RoomScreen`; `unknown-token` status forgets the token as in Task 3)
- Test: `apps/web/test/lobby-screen.test.tsx`, `test/room-screen.test.tsx`

**Interfaces:**
- Consumes: `RoomModel`, `useRoom`, `errorText` (Task 4); `Avatar` (Task 3).
- Produces: `<LobbyScreen room={RoomFrame} me={Me} send={(f: ClientFrame) => void} pending={boolean} />`. It shows seats in order with avatar and name (host marked), the waiting list, a "Copy link" button (`navigator.clipboard.writeText(location.href)`), the D11 rules (stacking on or off, catch penalty 2 or 4, signature cards on or off), editable only by the host and sent as `set-rules` with the full `RoomRules`, and Start for the host only, enabled with two or more seats.
- Produces: `<Toast error={ErrorFrame | null} />` showing `errorText(code)`, dismissed on the next frame; `<AlreadyOpenBanner roomId={string} />` with a link to `roomPath(roomId)` for `game_already_open` (D36, D49).

- [ ] **Step 1: Write the failing tests:**
  - `describe("D43 lobby")`: `it("only the host sees Start")`; `it("Start is disabled with one seat")`; `it("Start sends {type: start}")`; `it("a rules change sends set-rules with all three rules")`; `it("a guest sees the rules but cannot change them")`; `it("lists waiting members apart from seats")`.
  - `describe("D49 room screen")`: `it("shows Room not found for status room-not-found")`; `it("game_already_open shows a link to that room")`; `it("phase playing shows the table")` (look for `data-testid="table"`).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces. A stub `TableScreen` with `data-testid="table"` is fine until Task 7.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.
- [ ] **Step 5: Commit C3.** On Joshua's yes: `git add -A && git commit -m "feat(web): room connection, resync and the lobby"`.

### Task 6: Card art

**Files:**
- Create: `apps/web/src/cards/card.tsx`, `card-back.tsx`, `number-face.tsx`, `doodles.tsx`, `corner-symbol.tsx`, `card-label.ts`, `card-tokens.css`, and `faces/poda.tsx`, `venda.tsx`, `konjo.tsx`, `neraiya.tsx`, `rainbow-da.tsx`, `addi-venuma.tsx`, `kovam.tsx`
- Test: `apps/web/test/card.test.tsx`

**Interfaces:**
- Consumes: `Card`, `Colour` from `@onnu/rules`.
- Produces: `<Card card={Card} size="hand" | "pile" | "small" />`, an SVG with `role="img"` and `aria-label={cardLabel(card)}`; `<CardBack />` (the word "Onnu" with ஒன்று); `cardLabel(card: Card): string` ("Red 5", "Blue Poda", "Neraiya"); `<Doodle colour={Colour} />` (red heart, yellow star, green leaf, blue drop); `COLOUR_NAME: Record<Colour, string>`.
- `card-tokens.css` carries the mockup's tokens: `.k-red { --tint: #ffe1e1; --cink: #c23434 }`, `.k-yellow { --tint: #fff0cc; --cink: #a86d00 }`, `.k-green { --tint: #d6f4e7; --cink: #17845a }`, `.k-blue { --tint: #e1e7ff; --cink: #3755cc }`, `.k-wild { --tint: #ffffff; --cink: #c4622d }`, `--ink: #3a2d57`, aspect ratio `5 / 7.4`.
- Each face component is a port of the matching drawing in `docs/mockups/onnu-card-set.html` (`head`, `chappal` and the card functions), drawn from the D19 table, as JSX with typed props (`ink: string`). Exact pixels are not binding; the drawings are.

- [ ] **Step 1: Write the failing tests**, `describe("D18 D19 card art")`: `it("every card in the deck renders with a label")` (render each card from `buildDeck(DEFAULT_ROOM_RULES)`; `aria-label` matches `cardLabel`); `it("a number card shows its colour's doodle")` (a `data-doodle` attribute equals the colour); `it("every power card shows its corner symbol")` (`data-testid="corner-symbol"`); `it("no card uses a gradient")` (the rendered markup contains no `Gradient` element and no `gradient(`).
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** by porting the mockup's drawings, one face per file.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0. The visual check against the mockup happens in Task 7, once the cards are on a real table.

### Task 7: The live table (C4)

**Files:**
- Create: `apps/web/src/table/table-screen.tsx`, `opponents.tsx`, `piles.tsx`, `hand.tsx`, `action-bar.tsx`, `colour-picker.tsx`, `sort-hand.ts`, `table-actions.ts`, `table.css`
- Modify: `apps/web/src/screens/room-screen.tsx` (render the real table)
- Test: `apps/web/test/sort-hand.test.ts`, `test/table-actions.test.ts`, `test/hand.test.tsx`, `test/table-screen.test.tsx`

**Interfaces:**
- Consumes: `StateFrame`, `RoomFrame`, `MoveIntent` (Task 1); `Card`, `PlayerView`, `isWild` from `@onnu/rules`; `<Card>`, `<CardBack>`, `<Doodle>` (Task 6); `WORDS` (Task 3).
- Produces: `sortHand(hand: Card[]): Card[]` (D56): colour order red, yellow, green, blue, then wilds; within a colour numbers by value, then `poda`, `venda`, `konjo`, `kovam`; wilds `rainbow-da`, `neraiya`, `addi-venuma`; ties keep the input order.
- Produces: `tableActions(view: PlayerView): { myTurn: boolean; canDraw: boolean; canPass: boolean; canTakeStack: boolean; showCallLastCard: boolean; showCatch: boolean }`: `myTurn = status === "playing" && turn === me`; `canDraw = myTurn && stack === null && drawnCardId === null`; `canPass = myTurn && drawnCardId !== null`; `canTakeStack = myTurn && stack !== null`; `showCallLastCard = onnu?.playerId === me && !onnu.called`; `showCatch = onnu !== null && onnu.playerId !== me && !onnu.called`.
- Produces: `<Hand cards={Card[]} playable={ReadonlySet<string>} locked={boolean} onPlay={(card: Card) => void} />`, `data-testid="hand"`; each card is a `<button>`, raised when playable, otherwise `disabled` with the `dimmed` class (opacity 0.45, D56). `<ColourPicker onPick={(c: Colour) => void} onCancel={() => void} />` with four buttons showing doodle and name (D57).
- The layout follows the mockup (D23): opponents in a row on top (avatar, name, card count as a number and small card backs, a turn marker), then the draw pile with its count, the top card and the active colour (doodle plus name), a stack counter when `stack` is set, then the hand (with `data-testid="my-turn"` on the table while `myTurn`) and the action bar (Draw, Pass, Take stack, and `WORDS.callLastCard` / `WORDS.catch` while the D7 window is open). Under 700 px wide it stacks in portrait and the hand scrolls sideways.

- [ ] **Step 1: Write the failing tests:**
  - `describe("D56 sortHand")`: `it("sorts by colour, then number, then power kind, with wilds last")`; `it("keeps two equal cards in their input order")`.
  - `describe("D1 D5 D7 tableActions")`: one `it` per field, both ways, for example `it("offers Take stack, not Draw, when a stack is coming at me")`, `it("offers Pass only after a playable draw")`, `it("shows the catch button to others while the window is open and uncalled")`.
  - `describe("D56 hand")`: `it("cards not in playableCardIds are disabled and dimmed")`; `it("a second tap on a card sends nothing")` (locked after the first `onPlay`).
  - `describe("D57 table")`: `it("playing a wild opens the colour picker and sends the chosen colour")`; `it("playing a coloured card sends no colour")`; `it("shows each opponent's card count and whose turn it is")`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces. Moves are sent as `{ type: "move", move: MoveIntent }`.
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.
- [ ] **Step 5: Visual check with Joshua.** He runs both dev servers (D46) and opens a room in two browsers; compare the cards and table with `docs/mockups/onnu-card-set.html` on a laptop width and a phone width. Record his verdict and any fixes in the task report.
- [ ] **Step 6: Commit C4.** On Joshua's yes: `git add -A && git commit -m "feat(web): card art and the live table"`.

### Task 8: Rematch, spectators, result and day/night (C5)

**Files:**
- Create: `apps/web/src/table/result-overlay.tsx`, `src/table/spectator-pill.tsx`, `src/scene/time-of-day.ts`, `src/scene/use-time-of-day.ts`, `src/scene/table-scene.tsx` (sun and hills by day; moon and an SVG dot pattern by night)
- Modify: `apps/web/src/table/table-screen.tsx`
- Test: `apps/web/test/time-of-day.test.ts`, `test/result-overlay.test.tsx`, `test/spectator.test.tsx`

**Interfaces:**
- Consumes: `StateFrame` (both roles), `RoomFrame`, `WORDS.rematch`.
- Produces: `DAY_START_HOUR = 6`, `NIGHT_START_HOUR = 18`, `timeOfDay(hour: number): "day" | "night"`; `useTimeOfDay(now?: () => Date): "day" | "night"`, re-read every `TIME_CHECK_MS = 60_000` (D59).
- Produces: `<ResultOverlay view={PlayerView | SpectatorView} room={RoomFrame} canRematch={boolean} onRematch={() => void} />` (D60): the winner's avatar and name, or "No winner" with "Out of cards" when `endReason === "dead"` and `winner === null`; cards left per seat; the `WORDS.rematch` button only when `canRematch` (role `seat`).
- Produces: `<SpectatorPill full={boolean} />`: "Watching. You're in the next game", or "Watching. The table is full" when six are seated (D39, D60). With role `spectator` the table renders no hand and no action bar.

- [ ] **Step 0 (A11, added 27 Nov 2026):** also build D61 (`src/table/event-text.ts` with `describe("D61 last move")` tests, and the Kovam and bounced chips), contain the table as in the mockup, and fan the hand slightly (Joshua's visual check).
- [ ] **Step 1: Write the failing tests:**
  - `describe("D22 D59 time of day")`: `it("06:00 to 17:59 is day")`, `it("18:00 to 05:59 is night")` (hours 5, 6, 17, 18, 0).
  - `describe("D60 result")`: `it("names the winner")`; `it("a dead game with a tie shows No winner")`; `it("only seats get the rematch button, and it sends {type: rematch}")`.
  - `describe("D39 spectators")`: `it("a spectator sees the table, the pill and no hand")`; `it("the pill says the table is full when six are seated")`.
  - In `table-scene` (inside `result-overlay.test.tsx` or its own file): `it("the night table draws its dots without a gradient")`.
- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces. The scene sits behind the table and uses the mockup's day colours (`#fff3f6` table, hills `#f9d2de`, `#d3efe2`, `#dfe5ff`, sun `#ffd98c`) and night colours (`#2a2244` desk).
- [ ] **Step 4: Run** `pnpm check`. Expected: exit 0.
- [ ] **Step 5: Commit C5.** On Joshua's yes: `git add -A && git commit -m "feat(web): rematch, spectators, results and day and night tables"`.

### Task 9: The two-browser game and CI (C6)

**Files:**
- Create: `apps/web/playwright.config.ts`, `apps/web/e2e/two-player-game.spec.ts`, `apps/web/e2e/play-turn.ts`
- Modify: `.github/workflows/ci.yml` (an `e2e` job), `.gitignore` (`test-results`, `playwright-report`)
- Docs: `docs/2026-11-27-handoff-plan-4.md` (next steps: Phase 2), memory note

**Interfaces:**
- `playwright.config.ts`: `testDir: "e2e"`, one `chromium` project, `timeout: 300_000` (D54's 5 minutes), `webServer: { command: "pnpm build && pnpm --filter @onnu/server exec wrangler dev --port 8788", url: "http://localhost:8788", reuseExistingServer: false, timeout: 120_000 }`, `use.baseURL: "http://localhost:8788"`. Port 8788 so it never clashes with Joshua's 8787.
- Produces: `playTurn(page: Page): Promise<"played" | "drew" | "took" | "none">` in `play-turn.ts` (D54), for the page showing `data-testid="my-turn"`: click the first enabled card in `getByTestId("hand")` (then the first colour button if the picker opens); otherwise Take stack if enabled; otherwise Draw if enabled; otherwise `"none"`. After a play, wait for the hand to unlock and click the last-card button if it shows (D7).
- `MAX_MOVES = 800`.

- [ ] **Step 1: Write the test**, `describe("D30 two-player game")`, `it("two browsers play a full game to a result and agree on it")`: two `browser.newContext()`; A picks "Player A" and `cat`, creates a room; B opens the same `/r/<id>` and picks "Player B" and `dog`; A taps Start; loop up to `MAX_MOVES`, calling `playTurn` on whichever page shows `data-testid="my-turn"`, until both show `data-testid="result"`; assert both show the same winner text; then A taps the rematch button and both see a new table (`data-testid="hand"` again). On hitting `MAX_MOVES`, fail with both pages' turn state.
- [ ] **Step 2: Install the browser** with `pnpm --filter @onnu/web exec playwright install chromium`, then run `pnpm e2e`. Expected: PASS. If it fails, use `superpowers:systematic-debugging`; do not raise `MAX_MOVES` without saying why.
- [ ] **Step 3: Add the CI job:** `e2e` on `ubuntu-latest`, `timeout-minutes: 15`, the same pinned checkout, pnpm and Node steps as `check`, then `pnpm install --frozen-lockfile`, `pnpm --filter @onnu/web exec playwright install --with-deps chromium`, `pnpm e2e`.
- [ ] **Step 4: Run** `pnpm check` and `pnpm e2e`. Expected: both exit 0.
- [ ] **Step 5: Write the Plan 4 handoff** (what Phase 1 delivered, the open items, the branches kept) and update the memory note.
- [ ] **Step 6: Commit C6.** On Joshua's yes: `git add -A && git commit -m "test(web): two-browser game in Playwright and the CI e2e job"`. Then a whole-branch review before the PR.

# You, her note and pet names (A45 Part 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** You can edit your name and avatar everywhere, a one-use link opens as an envelope and a letter and joins two players as a pair, and the pair see pet names.

**Architecture:** The Directory gains the welcome links and the single pair (schema version 5). Rooms keep plain names and learn two new calls: create with two members, and update a member. The web swaps pet names by player id; the Directory swaps them in turn pings.

**Tech Stack:** TypeScript, Cloudflare Workers and Durable Objects (SQLite), React 19, Vitest (workers pool and happy-dom), Playwright.

**Spec:** `docs/2026-11-27-onnu-design.md`: D174–D178 (A45) and D192–D195 (A48). Mockups in `docs/mockups/home/`: `note-screen.html` (N2 then N1), `inner-screens.html` ("Edit you"), `profile-layouts.html` (3).

**Branch:** `feat/a45-part2-note`. One commit for the whole part, only when Joshua asks, no co-author lines.

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console` (the script writes with `process.stdout.write`), files under about 200 lines, kebab-case names. No new dependency.
- Test first. A `describe` names the D-number it pins. Player ids in tests are `"a"`, `"b"`.
- Every word on screen is in `apps/web/src/content/` (D51). The starting titles (D17) and the note (spec section "Welcome note") are typed only into `apps/web/src/content/welcome.ts`. No test, fixture, server file or commit message repeats them: tests import the constants or use made-up titles.
- Names and pet names: trimmed, 1–20 visible characters (D43, D175).
- Secrets: `WELCOME_KEY` is named, never printed. Read and edit `.env.template` with the file tools; a hook blocks shell commands that name it.
- Request bodies are parsed with exact keys; anything else is `bad_message`.
- Done = `pnpm check` output shown, plus `pnpm e2e` once.

## Conflicts with the code, and how the tasks settle them

| # | Conflict | Settled by |
|---|---|---|
| 1 | iPhone app opens the used link at every launch | D192, Task 5 |
| 2 | A lost reply burns the link | D193, Tasks 2 and 5 |
| 3 | A second used link was unspecified | D194, Task 2 |
| 4 | Home list has no ids; ping has no mover id | D195, Task 4 |
| 5 | A Room gains members only through `hello` | `Room.createPair`, Task 2 |
| 6 | Directory and Room share no transaction | Room first, link used last, Task 2 |
| 7 | `joinOnce` never updates a member's name | `hello` refreshes, Task 1 |
| 8 | `listedRoomIds` skips finished rooms and old lobbies | `roomsOf`, Task 1 |
| 9 | Unknown paths are rewritten to `/`, dropping the token | `hi` route, Task 5 |
| 10 | Stored held pings are parsed with exact keys, so adding the mover's id would drop a live game's timers | Parser accepts a missing id, Task 4 |
| 11 | `/api/me` is read once at start, so an app already open never learns it is now in a pair | Re-read when the page comes back, Task 4 |

One limit that is Claude's call: an edit tells at most 40 rooms, newest first (a free Worker allows 50 subrequests per request). Older rooms update at your next visit, which D174 already allows.

## Review Focus

- A game in progress at deploy time with a ping held overnight: its timers still load and the ping still goes (Task 4).
- Continue tapped twice on the name screen: one player, one pair, one room for the guest (Task 2).
- Joshua opens her link on his own phone to check it: he lands on Home and the link stays unused (Task 5).
- One room fails to answer during an edit: Save succeeds and every other room updates (Task 1).
- The app already open on the sender's phone when the link is used: pet names and the pet-name field appear on return, with no reload (Task 4).

## Words (all in `content/`, neutral ones are Claude's)

| Where | Words |
|---|---|
| Envelope | "Tap to open" (mockup N2) |
| Letter button | "Continue" (mockup N1) |
| Used or unknown link | "That link has already been used" |
| Profile | an "Edit" button beside your name; below it "<what you call them> calls you <what they call you>" |
| Edit screen | "Edit", "Your name", "What you call <their name>", "Your avatar", "Save" (mockup) |
| Note tile | "A note", "Read it again" (mockup) |

## File Structure

Server (`apps/server/`):

| File | Responsibility |
|---|---|
| `src/directory-calls.ts` (create) | `DirectoryCalls`, `directory()`, `directoryCalls`, `playerFor`, `enterRoomAs`, moved out of `directory.ts` to keep it small |
| `src/http-common.ts` (create) | `json`, `fail`, `readJson`, `caller` and the status constants, moved out of `http.ts` |
| `src/http-me.ts` (create) | `GET` and `PUT /api/me` |
| `src/http-welcome.ts` (create) | The three welcome routes |
| `src/directory-welcome.ts` (create) | Welcome links: make, check, use |
| `src/directory-pair.ts` (create) | The pair: read it for a player, set a pet name, name for a ping |
| `src/directory-rooms.ts`, `directory-schema.ts`, `directory.ts`, `http.ts`, `http-bodies.ts` (modify) | All rooms of a player; version 5; delegations; routes; parsers |
| `src/room.ts`, `room-store.ts`, `room-store-members.ts` (modify) | `createPair`, `updateMember` |
| `src/schedule/timer-facts.ts`, `ping-schedule.ts`, `src/room-timers.ts` (modify) | The mover's id on a ping |
| `scripts/welcome.ts` (create) | Joshua's command |

Web (`apps/web/src/`):

| File | Responsibility |
|---|---|
| `ui/avatar-picker.tsx` (create) | The avatar grid, moved out of `identity-screen.tsx` |
| `screens/edit-screen.tsx` (create) | Edit you |
| `pet-names.ts` (create) | Pure swaps for a room frame and the games list |
| `welcome/welcome-flow.tsx`, `welcome/envelope.tsx`, `welcome/letter.tsx` (create) | The `/hi` path |
| `welcome/claim-key.ts` (create) | D193's saved key |
| `screens/note-screen.tsx` (create) | `/me/note` |
| `content/welcome.ts` (create), `content/profile.ts` (modify) | Words, note, starting titles |
| `styles/welcome.css` (create), `styles/profile.css` (modify) | Look |
| `route.ts`, `app.tsx`, `signed-in.tsx`, `use-session.ts`, `api.ts`, `read-games.ts`, `screens/profile-screen.tsx`, `screens/your-games.tsx`, `screens/room-screen.tsx`, `room/error-text.ts` (modify) | Wiring |

Protocol: `packages/protocol/src/http.ts`, `errors.ts`, `index.ts`.

---

### Task 1: Editing reaches the server and every room (D174)

**Files:** Create `src/directory-calls.ts`, `src/http-common.ts`, `src/http-me.ts`. Modify `directory.ts`, `directory-rooms.ts`, `http.ts`, `http-bodies.ts`, `room.ts`, `room-store.ts`, `room-store-members.ts`, imports of the moved names (including `test/socket.ts`). Test `test/http-me.test.ts`.

**Interfaces:**
- Produces: `PUT /api/me` with `{ name, avatar }` → 200 `Me`; errors `unknown_token`, `invalid_name`, `invalid_avatar`, `bad_message`.
- Produces: `cleanName(value: string): string | null` in `http-bodies.ts`, used by `parsePlayerBody`.
- Produces: `Directory.editPlayer(playerId: string, name: string, avatar: string): string[]` (the room ids to tell); `roomsOf(sql, playerId, limit): string[]`, every phase, newest `changed_at` first; `EDIT_ROOMS_LIMIT = 40` in `constants.ts`.
- Produces: `Room.updateMember(player: Player): void`; `RoomStore.updateMember(player: Player): boolean` (true only if name or avatar differed).

- [ ] **Step 1: Move code with no behaviour change** (`directory-calls.ts`, `http-common.ts`). Run `pnpm --filter @onnu/server test`; expect all pass.
- [ ] **Step 2: Write the failing tests.**

```ts
describe("D174 editing yourself", () => {
  it("changes GET /api/me") // PUT {name:"New A", avatar:"fox"} -> 200; GET shows both
  it("re-sends the room frame to everyone in a game in progress") // b's socket gets a room frame with a's new name and avatar
  it("reaches a finished room too")
  it("saves even when one room fails to answer, and updates the others")
  it("a room that missed it takes the new name at that player's next hello") // directory.editPlayer only, then hello
  it("shows the new name in the other player's Your games")
  it("refuses a 21 character name, an unknown avatar, an extra key and no token")
})
```

For the failing room, follow `test/room-failure.test.ts`'s way of breaking a Room, and expect no fourth "uncaught exception" block beyond what that technique logs; if it adds one, note it in `.claude/rules/tests.md`.

- [ ] **Step 3: Run them.** `pnpm --filter @onnu/server exec vitest run test/http-me.test.ts`. Expect FAIL with 404 for `PUT /api/me`.
- [ ] **Step 4: Implement.** The Worker calls `editPlayer`, then `Promise.allSettled` over `updateMember`. `Room.updateMember` calls `sendRoom` only when the store reports a change. `hello` calls `store.updateMember(player)` after `joinOnce`.
- [ ] **Step 5: Run `pnpm check`.** Expect pass.

---

### Task 2: The welcome link on the server (D176, D177, D193, D194)

**Files:** Create `src/directory-welcome.ts`, `src/directory-pair.ts`, `src/http-welcome.ts`. Modify `directory-schema.ts`, `directory.ts`, `room.ts`, `http.ts`, `http-bodies.ts`, `constants.ts`, protocol `http.ts` and `errors.ts`, web `room/error-text.ts`. Test `test/http-welcome.test.ts`, extend `test/directory-migration.test.ts`.

**Interfaces:**
- Consumes: `takeLinkCode`, `randomId`, `sha256Hex`, `parsePlayerBody`'s rules via `cleanName`.
- Produces (schema 5):
  - `welcome_links (token_hash TEXT PRIMARY KEY, sender_id TEXT NOT NULL, created_at INTEGER NOT NULL, claim_hash TEXT, guest_id TEXT, room_id TEXT, used_at INTEGER)`
  - `pair (id INTEGER PRIMARY KEY CHECK (id = 1), sender_id TEXT NOT NULL, guest_id TEXT NOT NULL, sender_calls TEXT NOT NULL, guest_calls TEXT NOT NULL, paired_at INTEGER NOT NULL)`. `sender_calls` is what the sender sees for the guest.
- Produces (protocol):

```ts
export type WelcomeKeyBody = { key: string; code: string }          // POST /api/welcome
export type WelcomeLink = { path: string }                          // "/hi#<token>"
export type WelcomeCheckBody = { token: string; claim: string }     // POST /api/welcome/check -> 204
export type WelcomeAcceptBody = {                                   // POST /api/welcome/accept -> 201
  token: string; claim: string; name: string; avatar: string
  senderCalls: string; guestCalls: string
}
export type WelcomeAccepted = PlayerCreated & { roomId: string }
// ServerErrorCode gains "welcome_refused" and "welcome_used"
```

- Produces: `Directory.welcomeKey: () => string | null` (reads `env.WELCOME_KEY` as `unknown`; tests swap it like `push`).
- Produces: `Directory.createWelcome(key, code): Promise<string | null>`; `Directory.openWelcome(token, claim): Promise<{ state: "open"; sender: Player } | { state: "claimed" } | null>`; `Directory.useWelcome(input: WelcomeAcceptBody & { guestId: string; roomId: string }): Promise<WelcomeAccepted | null>`.
- Produces: `Room.createPair(roomId: string, sender: Player, guest: Player): void`: sender hosts, both seated, sender first, phase `lobby`.

Rules the implementation must keep:
- Key checked first (compare SHA-256 of both), so a wrong key does not use up the link code. No key configured refuses everything. Wrong key and wrong code give the same `welcome_refused`.
- `createWelcome` deletes every unused link, then stores the new token's hash. The token is 128 random bits (`ID_BYTES`); so is the claim key.
- `accept`: `openWelcome`; if `open`, make `roomId` and `guestId`, call `createPair`, then `useWelcome`. `useWelcome` is one `transactionSync`: unused → insert player and device, replace the `pair` row, `recordMembership` for both with phase `lobby`, mark the link used with the claim hash, guest and room. Used with the same claim hash → add a device for the stored guest and return the stored room. Anything else → null → `welcome_used`.
- If `createPair` throws, the link is untouched and the reply is `try_again`.

- [ ] **Step 1: Write the failing tests.**

```ts
describe("D176 making the link", () => {
  it("gives /hi# and a 22 character token for the key and a link code")
  it("refuses a wrong key and a wrong code with the same code, welcome_refused")
  it("a wrong key leaves the link code usable")
  it("refuses everything when no key is set")
  it("a new link cancels an unused one")
  it("stores neither the token nor the claim key, only hashes")
})
describe("D177 using the link", () => {
  it("checking does not use it") // check twice -> 204, then accept works
  it("makes the guest, with a room the sender hosts and both sit in")
  it("the room is in the sender's Your games at once")
  it("a second device with another claim key gets welcome_used")
  it("an unknown token gets welcome_used")
  it("leaves the link unused when the room cannot be made")
})
describe("D193 retrying", () => {
  it("the same claim key signs in to the same player and room")
  it("two accepts at once with one claim key make one player and one pair")
})
describe("D194 the newest used link", () => {
  it("replaces the pair") // old guest has no pair; sender's partner is the new guest
})
```

Migration test: a version 4 Directory starts, reads version 5, keeps its players and rooms.

- [ ] **Step 2: Run them, expect FAIL** (404).
- [ ] **Step 3: Implement.** Add the two error texts: `welcome_used: "That link has already been used"`, `welcome_refused: "That didn't work. Check the key and the code"`.
- [ ] **Step 4: Run `pnpm check`.** Expect pass.

---

### Task 3: The edit screen (D174, D170)

**Files:** Create `src/ui/avatar-picker.tsx`, `src/screens/edit-screen.tsx`. Modify `route.ts`, `signed-in.tsx`, `app.tsx`, `use-session.ts`, `api.ts`, `screens/identity-screen.tsx`, `screens/profile-screen.tsx`, `content/profile.ts`, `styles/profile.css`. Test `test/edit-screen.test.tsx`, extend `route.test.ts`, `profile-screen.test.tsx`, `api.test.ts`.

**Interfaces:**
- Consumes: `PUT /api/me`.
- Produces: `AvatarPicker({ value: AvatarId, onChange: (id: AvatarId) => void })`.
- Produces: `saveMe(token, body: { name: string; avatar: string }, fetchFn?): Promise<ApiResult<Me>>`.
- Produces: `EditScreen({ me, save, onSaved: (me: Me) => void, onBack, onUnknownToken })`.
- Produces: route `{ name: "edit" }`, `EDIT_PATH = "/me/edit"`; `SignedIn` gains `onMe: (me: Me) => void`.

- [ ] **Step 1: Write the failing tests** (`describe("D174 edit screen")`): opens filled with your name and avatar; Save sends both and goes back to the profile showing the new name; Save is disabled for a blank name and while sending; a server error shows its line and keeps what you typed; the profile's Edit button opens `/me/edit`; `/me/edit` parses.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** The identity screen uses `AvatarPicker`; its tests must pass unchanged.
- [ ] **Step 4: Run `pnpm check`.**

---

### Task 4: Pet names, end to end (D175, D195)

**Files:** Modify protocol `http.ts`, `index.ts`; server `directory-pair.ts`, `directory.ts`, `directory-calls.ts`, `http-me.ts`, `http-bodies.ts`, `room-summary.ts`, `http-games.ts`, `schedule/timer-facts.ts`, `schedule/ping-schedule.ts`, `room-timers.ts`; web `api.ts`, `read-games.ts`, `use-session.ts`, `app.tsx`, `signed-in.tsx`, `screens/your-games.tsx`, `screens/room-screen.tsx`, `screens/profile-screen.tsx`, `screens/edit-screen.tsx`, `content/profile.ts`. Create web `pet-names.ts`. Test `test/pet-names.test.ts` (web), `test/pet-names.test.ts` (server), extend `ping-schedule.test.ts`, `http-games.test.ts`, `your-games.test.tsx`, `edit-screen.test.tsx`, `profile-screen.test.tsx`.

**Interfaces:**
- Produces (protocol):

```ts
export type Pair = {
  partnerId: string
  partnerName: string   // their real name
  youCall: string       // what you see for them
  theyCall: string      // what they see for you
  hasNote: boolean      // true only for the player who opened the link
}
export type Me = { id: string; name: string; avatar: string; pair: Pair | null }
// GameSummary.members items gain `id: string`; GameSummary gains `turnId: string | null`
```

- Produces: `pairFor(sql, playerId): Pair | null`; `setPetName(sql, playerId, petName): void` (does nothing outside the pair); `pingName(sql, recipientId, actorId, actorName): string | null`.
- Produces: `PUT /api/me` body is now exactly `{ name, avatar, petName }`, `petName: string | null`; null leaves it unchanged; an empty or 21 character one is `invalid_name`.
- Produces: `Ping` and `HeldPing` gain `actorId: PlayerId | null`; `DirectoryCalls.ping(playerId, payload, actorId)`. `PingPayload` does not change, so the service worker does not.
- Produces: `renameRoom(room: RoomFrame, pair: Pair | null): RoomFrame`; `renameGames(games: GameSummary[], pair: Pair | null): GameSummary[]` (member names and `turnName`).

- [ ] **Step 1: Write the failing tests.** Use made-up titles such as `"Pet B"`.

```ts
describe("D175 pet names", () => {
  it("each of the pair reads their partner and what they are called from GET /api/me")
  it("anyone else reads pair: null")
  it("hasNote is true for the guest only")
  it("saving a pet name changes only what you see")
  it("a player outside the pair cannot set one")
})
describe("D195 the swap", () => {
  it("renames the partner in both seats and waiting, and nobody else")
  it("renames the partner's row and turn line in Your games")
  it("the turn ping to one of the pair carries the pet name")
  it("a turn ping to a third player carries the real name")
  it("a held ping stored without actorId still parses and sends")
})
describe("D175 an app already open", () => {
  it("re-reads you when the page comes back into view")
  it("a failed re-read keeps you signed in as before")
})
```

Plus screen tests: the profile shows "<youCall> calls you <theyCall>" only with a pair; the edit screen shows "What you call <partnerName>" only with a pair.

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** `parseHeldPing` accepts the old three keys (`actorId: null`) or all four. `renameRoom` is applied once, in `RoomRoute`, so the lobby, table, last move and result card need no change. `useSession` re-reads `/api/me` on `visibilitychange` when ready; only a good answer or `unknown_token` changes anything.
- [ ] **Step 4: Run `pnpm check`.**

---

### Task 5: Her first open (D177, D192, D193)

**Files:** Create `src/welcome/welcome-flow.tsx`, `envelope.tsx`, `letter.tsx`, `claim-key.ts`, `src/content/welcome.ts`, `src/styles/welcome.css`. Modify `route.ts`, `app.tsx`, `api.ts`, `main.tsx`. Test `test/welcome-flow.test.tsx`, extend `route.test.ts`.

**Interfaces:**
- Consumes: `/api/welcome/check`, `/api/welcome/accept`, `IdentityScreen` (no `redeem`, so no "I have a code"), `InstallStepsScreen`, `PlaceScene`, `useSceneClock`, `useSceneShape`, `MeRetryScreen`.
- Produces: route `{ name: "hi" }`, `HI_PATH = "/hi"`.
- Produces: `claimKey(storage: Storage): string`: reads `"onnu.welcome-claim"`, or makes 16 random bytes as base64url and saves them.
- Produces: `checkWelcome(token, claim, fetchFn?)`, `acceptWelcome(body, fetchFn?)`.
- Produces: `Letter({ action?: ReactNode })`, reused by Task 6.
- Produces: `WELCOME = { tapToOpen: "Tap to open", go: "Continue", note: readonly string[] (one per paragraph), titles: { senderCalls, guestCalls } }`. Copy the note exactly from the spec's "Welcome note" section, and the titles from D17: `guestCalls` is what she sees for him, `senderCalls` what he sees for her.

Flow, for a device with no token: check → envelope → tap → letter over today's place → Continue → iPhone steps if D75 asks → name and avatar → accept → save the token → replace the route with the new room.

- [ ] **Step 1: Write the failing tests.**

```ts
describe("D177 her first open", () => {
  it("shows the envelope, then on a tap the letter, then the name screen")
  it("on an iPhone in Safari the steps come between the letter and the name")
  it("keeps #token in the address until the name is saved") // iOS adds this address
  it("saving the name sends the titles from content and opens the new room")
  it("a used link shows its line on the name screen, at /")
  it("an unreachable server offers a retry and keeps the link")
  it("/hi with no token in the address goes Home")
})
describe("D192 a device that has a player", () => {
  it("goes straight Home and never calls the welcome routes")
})
describe("D193 retrying", () => {
  it("a second Continue after a network failure sends the same claim key")
})
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** `PlayerApp` renders `WelcomeFlow` for route `hi` before the session switch, and only when the session is `identity`. Envelope and paper styles come from `note-screen.html`; flat only (D18). The envelope is a button named by "Tap to open".
- [ ] **Step 4: Run `pnpm check`.**

---

### Task 6: Reading the note again (D178, D170)

**Files:** Create `src/screens/note-screen.tsx`. Modify `route.ts`, `signed-in.tsx`, `screens/profile-screen.tsx`, `content/profile.ts`, `styles/profile.css`. Test extend `profile-screen.test.tsx`, `profile-pages.test.tsx`, `route.test.ts`.

**Interfaces:**
- Consumes: `Letter` (Task 5), `me.pair.hasNote` (Task 4).
- Produces: route `{ name: "note" }`, `NOTE_PATH = "/me/note"`.

- [ ] **Step 1: Write the failing tests** (`describe("D178 the note again")`): the tile shows only when `hasNote`; it opens `/me/note` with the letter and no envelope; Back goes to the profile; `/me/note` without a note goes to `/me`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** Tile order: A note, Card album, How to play (Score arrives in Part 3).
- [ ] **Step 4: Run `pnpm check`.**

---

### Task 7: Joshua's command (D176)

**Files:** Create `apps/server/scripts/welcome.ts`. Modify `apps/server/package.json` (`"welcome": "node scripts/welcome.ts"`), `.env.template` (`WELCOME_KEY=` with a one-line comment), `AGENTS.md` (command table row).

- [ ] **Step 1: Implement.** Three prompts on stdin: site (`https://...`), key (typed characters not echoed), link code. Refuse arguments. `POST <site>/api/welcome`; on 201 print `<site><path>` and nothing else; on a failure print the error code and exit 1. Never print the key.
- [ ] **Step 2: Run `pnpm check`.** (`typecheck` covers `scripts/`.)
- [ ] **Step 3:** Joshua runs it against `wrangler dev` with a local key, if he wants to see it before deploy. Claude does not.

---

### Task 8: Finish

- [ ] **Step 1:** Screenshots of the envelope, letter, edit screen and profile at 360 × 740 and 390 × 844, compared with the mockups; measure that nothing touches. Show Joshua before asking to commit.
- [ ] **Step 2:** Compare the note in `content/welcome.ts` with the spec's section, line by line.
- [ ] **Step 3:** Add phone rows to the checklist: WL1 envelope and letter read well; WL2 the link opens a new player into a lobby the sender hosts (test link, before reveal day); WL3 pet names on Home, lobby, table, result and the turn notification; WL4 editing your name shows on the other phone mid-game; WL5 the note again from the profile.
- [ ] **Step 4:** `pnpm check` and `pnpm e2e`; show the output.
- [ ] **Step 5:** Whole-branch review.

After merge, Joshua: `wrangler secret put WELCOME_KEY` (a long random value), then deploy. Test with his own throwaway link; the real one replaces it (D194). Q33 (iPhone path) stays open until a test iPhone.

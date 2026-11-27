# Onnu Plan 4: Phase 2 Phone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Onnu works on a phone between turns: the server knows who is here, pings whoever is away when it is their turn (with a 4-hour reminder, a 12-hour warning and quiet hours), expires a game 72 hours after its last move, installs as a home-screen app on Android and iPhone, and links a second device by QR or typed code. Joshua deploys it once and checks it on his phone.

**Architecture:** Presence rides on the socket's hibernation attachment and a new `presence` frame (D63). The Directory holds devices, push subscriptions and link codes, and sends Web Push itself with hand-written WebCrypto (D69, D70, D77). Each Room keeps one row of timer facts; pure functions in `apps/server/src/schedule/` turn those facts, the clock and presence into pings, an expiry and the next alarm time (D65). The web app gets a manifest, a push-only classic service worker built by its own Vite config, a pings button, an iOS install gate and the link screens (D72–D76).

**Tech Stack:** Existing: TypeScript 6.0.3, wrangler 4.168, `@cloudflare/vitest-plugin` 1.9.2, Vitest 5.1.2, React 19.3.1, Vite 8.3.8, happy-dom 21.0.4, Playwright 1.65.1, pnpm 12.23.0, Node >=24. New: `uqr` 0.1.3 (web, D78, A13).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendments A12 (D62–D81, C6–C9, Q6) and A13 (D62 order, D66 `expireGame`, D72 `GET /api/push-key`, D73 own Vite config, D78 `uqr`), plus D7, D12, D13, D16, D21, D26, D28, D29, D34–D37, D41, D45, D48, D49, D51. Read `docs/2026-11-27-handoff-plan-4.md` too.

## Global Constraints

- **Branch and commits.** All work is on `feat/plan-4-phone` (already created) as five commits (D62, A13): C1 presence, with the spec and this plan (end of Task 2); C2 Web Push on the server (end of Task 5); C3 the alarm and expiry (end of Task 8); C4 the PWA and iPhone path (end of Task 10); C5 device linking (end of Task 12). Commit, push, `gh` and installs need Joshua's yes first. Never add `Co-Authored-By` or "Generated with" lines. The pre-commit hook needs `git add -A` first.
- **Dependencies.** Only `uqr@0.1.3` in `apps/web` (Task 12). Run `npm view uqr version time.modified` first and say so if it moved. Nothing else without asking.
- **Code style:** Prettier (no semicolons, double quotes, 2-space indent, es5 trailing commas, 100 columns). Kebab-case files, PascalCase types, camelCase functions. No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`. Default exports only for the tool configs and the Worker entry. Files under ~200 lines. Name every number (`REMINDER_AFTER_MS = 4 * HOUR_MS`).
- **Flat only (D18, `ui.md`):** the dot, the steps drawing, the QR code and the icon are flat. No gradients, glows or blurred shadows.
- **Secrets (D35, D76, security.md):** the token lives only in `localStorage`, the `Authorization` header and `hello`. A link code appears only in the `/link#<code>` fragment and on screen, never in a query string, a log or a test name. The VAPID private key is never printed. Claude never reads `.dev.vars`.
- **Words (D51, D71, CLAUDE.md):** ping words, the expired line, the install steps and the link screen's labels live only in `apps/web/src/content/`, as neutral placeholders. No D13, D17 or D24–D26 words in code, tests or commits. The server sends codes only. Test names use "Player A", "Player B"; ids `"a"`, `"b"`.
- **No pings to her (D80, security.md):** nothing in this plan subscribes, links or pings any device but Joshua's own.
- **Time:** the server never calls `Date.now()` directly in Room or Directory logic; both get an injected `now: () => number` field, swapped in tests through `runInDurableObject` like `rng` (D65). IST is fixed UTC+05:30 (D68).
- **Tests (`tests.md`):** test first; a `describe` names the D-number; test names read as rules. No real network or timers: inject `fetch`, the clock and the scheduler. Baseline: rules 435, server 96, web 128.
- **Commands:** Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm build`, `pnpm e2e`, `pnpm --filter @onnu/server types`). Joshua runs the dev servers, `vapid` (it calls `wrangler secret put`), `wrangler login` and `wrangler deploy`.
- **Done for each task:** the task's tests pass and `pnpm check` exits 0; `pnpm e2e` still passes at each commit. Paste the output.

## Review Focus

1. **A phone kills the tab without a `visibilitychange`** (low memory, Wi-Fi gone). Expected: once the socket closes the player is away and gets the next turn ping. Pinned by Task 1 "a socket that closes makes its player away".
2. **One player on two devices**, the laptop tab hidden and the phone open. Expected: here, so no ping; away only when every socket is hidden or closed. Pinned by Task 1 "a player is here while any of their sockets is visible".
3. **A push service that fails** (410 for an old phone, 500, or `fetch` throwing). Expected: a 404 or 410 deletes that subscription; anything else is ignored; the move or alarm that caused the ping always succeeds. Pinned by Task 5 "a 410 deletes the subscription" and Task 8 "a ping that throws does not fail the move".
4. **An alarm that fires late, with several things overdue** (the object was unloaded for days). Expected: if 72 hours have passed the game expires once and no reminder or warning is sent; otherwise every overdue event runs in time order in one step. Pinned by Task 7 "an alarm past expiry only expires".
5. **A stale alarm after the game changed** (finished, rematched, or a move reset the clocks). Expected: an alarm on a lobby or finished room does nothing and clears itself; after a rematch the new deal's facts replace the old ones. Pinned by Task 8 "an alarm after the game finished does nothing" and "a rematch starts fresh timers".

---

### Task 1: Presence on the server

**Files:**
- Modify: `packages/protocol/src/client-frames.ts`, `packages/protocol/src/server-frames.ts`
- Modify: `apps/server/src/client-frames.ts`, `apps/server/src/room-send.ts`, `apps/server/src/room.ts`
- Create: `apps/server/src/room-presence.ts`
- Test: `apps/server/test/room-presence.test.ts`, extend `apps/server/test/client-frames.test.ts`

**Interfaces:**
- Produces (protocol): `ClientFrame` gains `{ type: "presence"; visible: boolean }`. `MemberSummary` becomes `{ id: PlayerId; name: string; avatar: string; here: boolean }`.
- Produces (server): `Session = { playerId: PlayerId; visible: boolean }` in `room-send.ts` (a hello keeps the old `visible` if the socket's player is the same, else `false`). `herePlayers(ctx: DurableObjectState, closing?: WebSocket): Set<PlayerId>` in `room-presence.ts`. `sendRoom(ctx, store, closing?: WebSocket)` fills `here` from it.
- Produces for Task 8: `Room.presenceChanged(before: Set<PlayerId>, after: Set<PlayerId>): void`, a private method that re-sends `room` only when the sets differ (Task 8 adds the `afterPresence` call there).

- [ ] **Step 1: Write the failing tests.** `client-frames.test.ts`: "D63 a presence frame needs a boolean visible" (accepts `{type:"presence",visible:true}`; rejects `visible:"yes"` and an extra key). `room-presence.test.ts`, `describe("D63 presence")`: "a member is away until their page says visible"; "a presence frame re-sends room with here true to everyone"; "a player is here while any of their sockets is visible" (two sockets for A, one hidden); "a socket that closes makes its player away" (close A's only socket; B's next `room` frame has A `here: false`); "a presence frame before hello closes the socket" (the D35 rule still holds); "presence changes no game state" (`seq` is unchanged).
- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/room-presence.test.ts test/client-frames.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Parse the frame in `parseFrameValue`. In `Room.webSocketMessage`, a `presence` frame from a session updates the attachment and calls `presenceChanged`; it never reaches `act`. Add `override webSocketClose(socket)` that computes `herePlayers(ctx, socket)` (the closing socket can still be listed by `getWebSockets()`, so it is excluded) and calls `presenceChanged`.
- [ ] **Step 4: Run** the same command, then `pnpm check`. Expected: PASS; the web typecheck fails only where `MemberSummary` literals lack `here` (`apps/web/test/frames.ts`). Add `here: false` there.

### Task 2: Presence in the browser (C1)

**Files:**
- Modify: `apps/web/src/room/room-connection.ts` (and split out `apps/web/src/room/connection-policy.ts`: the close-code map, backoff constants and `reconnectDelay(attempt: number): number`, so the class stays under 200 lines), `apps/web/src/room/use-room.ts`
- Create: `apps/web/src/ui/presence-dot.tsx`
- Modify: `apps/web/src/table/opponents.tsx`, `apps/web/src/screens/lobby-screen.tsx`, `apps/web/src/styles/` (dot style)
- Test: `apps/web/test/room-connection.test.ts`, `apps/web/test/presence-dot.test.tsx`, `apps/web/test/lobby-screen.test.tsx`
- Commit: `docs/2026-11-27-onnu-design.md` (A12, A13), this plan

**Interfaces:**
- Consumes: Task 1's frame and `MemberSummary.here`.
- Produces: `Options.visible: () => boolean` on `RoomConnection`; `RoomConnection.setVisible(visible: boolean): void` (sends `presence` only while open; never locks; skipped when unchanged). `PresenceDot({ here }: { here: boolean })`, `data-testid="presence-dot"`, `data-here="true" | "false"`, with a visually hidden "here"/"away" for screen readers.

- [ ] **Step 1: Write the failing tests.** "D63 sends presence right after every hello" (the second frame after open is `{type:"presence",visible:<options.visible()>}`, after a reconnect too); "setVisible sends a presence frame and never locks moves"; "setVisible while reconnecting sends nothing, and the next hello carries the current visibility". `presence-dot.test.tsx`: "D64 a filled dot when here, a ring when away". Lobby: "each seat shows its presence dot".
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/room-connection.test.ts test/presence-dot.test.tsx test/lobby-screen.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** `use-room.ts` passes `visible: () => document.visibilityState === "visible"` and calls `setVisible` on `visibilitychange` (next to its existing wake listener). The dot sits on each avatar in `opponents.tsx` and the lobby seat list: filled ink when here, an empty ink ring when away.
- [ ] **Step 4: Run** `pnpm check` and `pnpm e2e`. Expected: both exit 0.
- [ ] **Step 5: Commit C1.** Show `git status`. On Joshua's yes: `git add -A && git commit -m "feat: presence on the table; spec amendments A12 and A13 and Plan 4"`.

### Task 3: Push crypto

**Files:**
- Modify: `apps/server/src/crypto.ts` (export `base64urlEncode(bytes: Uint8Array): string`, add `base64urlDecode(text: string): Uint8Array | null`)
- Create: `apps/server/src/push/encrypt.ts`, `apps/server/src/push/vapid.ts`
- Test: `apps/server/test/push-crypto.test.ts`, `apps/server/test/fixtures/rfc8291.ts`

**Interfaces:**
- Produces: `encryptPayload(plaintext: Uint8Array, subscriber: { p256dh: Uint8Array; auth: Uint8Array }, sender?: { salt: Uint8Array; keyPair: CryptoKeyPair }): Promise<Uint8Array>`: one `aes128gcm` record (RFC 8188 header with record size 4096, then RFC 8291 key derivation). `sender` exists only for the test vector; production makes a fresh salt and ECDH pair per push.
- Produces: `type VapidKeys = { privateJwk: JsonWebKey; publicKey: string }` (public key: base64url raw 65-byte P-256 point). `vapidAuthorization(endpoint: string, keys: VapidKeys, subject: string, now: number): Promise<string>` returns `vapid t=<jwt>, k=<publicKey>`; the JWT is ES256 with `aud` = the endpoint's origin, `exp` = now + `VAPID_TTL_S = 12 * 3600` seconds, `sub` = subject (RFC 8292). `vapidKeysFrom(env: Env): VapidKeys | null` (null when either var is missing or does not parse).

- [ ] **Step 1: Copy RFC 8291 Appendix A** (https://www.rfc-editor.org/rfc/rfc8291#appendix-A) verbatim into `test/fixtures/rfc8291.ts`: plaintext, `auth_secret`, `ua_public`, `as_private`, `as_public`, `salt` and the final message.
- [ ] **Step 2: Write the failing tests.** `describe("D69 push crypto")`: "encrypts the RFC 8291 example to its exact bytes"; "a fresh push uses a new salt each time"; "base64url decodes what it encodes, and rejects a bad character"; "the VAPID token verifies with the public key and carries aud, exp and sub" (verify with `crypto.subtle.verify`); "the VAPID sub is the https origin, never mailto"; "missing keys give null".
- [ ] **Step 3: Run** `pnpm --filter @onnu/server exec vitest run test/push-crypto.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement** with `crypto.subtle` only (ECDH P-256, HKDF SHA-256, AES-GCM, ECDSA P-256). Import the RFC's `as_private` as a JWK built from its `d` and the `x`/`y` of `as_public`.
- [ ] **Step 5: Run** the same command. Expected: PASS.

### Task 4: Directory schema v2: one token per device

**Files:**
- Modify: `apps/server/src/directory-schema.ts`, `apps/server/src/directory.ts`
- Test: `apps/server/test/directory-migration.test.ts`, `apps/server/test/directory.test.ts`

**Interfaces:**
- Produces (schema v2, D77): `devices (token_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL, created_at INTEGER NOT NULL)`; `push_subscriptions (token_hash TEXT PRIMARY KEY, endpoint TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created_at INTEGER NOT NULL)` (one subscription per device); `players (id, name, avatar, created_at)` rebuilt without `token_hash`. `migrateDirectory` reads the stored version and runs v1 → v2 in one transaction (`ctx.storage.transactionSync`): create `devices`, copy each `players.token_hash`, create the new `players`, copy, drop, rename.
- Produces: `Directory.now: () => number` field. `createPlayer` writes a `devices` row. `findPlayer(tokenHash)` joins `devices`.

- [ ] **Step 1: Write the failing tests.** `describe("D77 devices")`: "a v1 Directory migrates to v2 and the old token still finds its player" (seed v1 tables and rows with raw SQL inside `runInDurableObject`, then run `migrateDirectory`); "the migration runs once" (version 2 recorded; a second run changes nothing); "players has no token_hash after the migration"; "a second device token finds the same player"; "a new player gets one device".
- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/directory-migration.test.ts test/directory.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the migration and the queries.
- [ ] **Step 4: Run** the same command, then the whole server suite. Expected: PASS, and the 96 earlier tests unchanged.

### Task 5: Subscriptions, ping and the push routes (C2)

**Files:**
- Create: `packages/protocol/src/ping.ts` (export from the index), `apps/server/src/push/endpoint.ts`, `apps/server/src/push/send-push.ts`, `apps/server/src/directory-push.ts` (the Directory's subscription and ping methods' logic, so `directory.ts` stays small), `apps/server/scripts/vapid.ts`, `.env.template`
- Modify: `packages/protocol/src/http.ts`, `apps/server/src/directory.ts` (`DirectoryCalls.ping`), `apps/server/src/http.ts`, `apps/server/src/http-bodies.ts`, `apps/server/wrangler.jsonc` (`vars`), `apps/server/package.json` (`"vapid": "node scripts/vapid.ts"`), `AGENTS.md` (commands)
- Test: `apps/server/test/push-send.test.ts`, `apps/server/test/http-push.test.ts`

**Interfaces:**
- Produces (protocol): `type PingKind = "turn" | "reminder" | "ending"`; `type PingPayload = { kind: PingKind; roomId: string; actorName: string | null; expiresAt: number | null }`; `PushKey = { publicKey: string }`; `PushSubscriptionBody = { endpoint: string; keys: { p256dh: string; auth: string } }`.
- Produces (server): `isPushEndpoint(url: string): boolean`: https, and the host is `fcm.googleapis.com`, `updates.push.services.mozilla.com`, or ends in `.push.apple.com` or `.notify.windows.com` (D70). `sendPush(subscription: StoredSubscription, payload: PingPayload, deps: { keys: VapidKeys; subject: string; now: number; fetchFn: typeof fetch }): Promise<"sent" | "gone" | "failed">` with headers `Content-Encoding: aes128gcm`, `TTL: 43200` (`PUSH_TTL_S`), `Urgency: high` for `turn`, else `normal`. `Directory.savePush(tokenHash: string, body: PushSubscriptionBody): void`, `deletePush(tokenHash: string): void`, `ping(playerId: string, payload: PingPayload): Promise<void>` (sends to every device of that player; deletes on `gone`; swallows everything else) and the field `pushFetch: typeof fetch`. `DirectoryCalls.ping(playerId, payload): Promise<void>`.
- Produces (HTTP): `GET /api/push-key` → 200 `PushKey` (404 `not_found` when keys are not set); `PUT /api/push` (bearer, body `PushSubscriptionBody`) → 204; `DELETE /api/push` (bearer) → 204. A wrong body or a non-allowlisted endpoint → 400 `bad_message`; no token → 401 `unknown_token`.
- Env: `VAPID_PUBLIC_KEY` and `PUBLIC_ORIGIN` in `wrangler.jsonc` `vars` (D69: the VAPID `sub`); `VAPID_PRIVATE_KEY` as a secret (D79). `.env.template` lists all three names with placeholders.

- [ ] **Step 1: Write the vapid script** (D79): it makes a P-256 pair with WebCrypto. By default it pipes the private JWK on stdin to `wrangler secret put VAPID_PRIVATE_KEY` and prints only the public key, for Joshua to paste into `wrangler.jsonc`. `--dev` writes `VAPID_PRIVATE_KEY` and `VAPID_PUBLIC_KEY` to `apps/server/.dev.vars`, overwriting only those two lines. First confirm `.dev.vars` is in `.gitignore` (by `git check-ignore`, not by reading it). **Ask Joshua to run `pnpm --filter @onnu/server vapid --dev`**, then run `pnpm --filter @onnu/server types`.
- [ ] **Step 2: Write the failing tests.** `push-send.test.ts`, `describe("D69 D70 sending pings")`, with a fake `pushFetch` that records requests (keys made in the test and swapped in through `runInDurableObject`): "ping posts one encrypted request per device of the player"; "a turn ping is urgent and every ping lives 12 hours"; "the request carries a vapid Authorization for the endpoint's origin"; "a 410 deletes the subscription"; "a 404 deletes the subscription"; "a 500 or a throwing fetch leaves it and does not throw"; "a player with no subscriptions sends nothing". `http-push.test.ts`: "GET /api/push-key returns the public key"; "PUT /api/push saves this device's subscription, and a second PUT replaces it"; "an endpoint off the allowlist is refused" (`http://fcm.googleapis.com/x`, `https://example.com/x`, `https://push.apple.com.evil.test/x`); "DELETE /api/push removes only this device's subscription"; "without a token both answer 401".
- [ ] **Step 3: Run** `pnpm --filter @onnu/server exec vitest run test/push-send.test.ts test/http-push.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement.** A subscription body fits `MAX_BODY_BYTES` (1024); keep that cap, and add a test with a 600-character endpoint so a real Apple endpoint is known to fit.
- [ ] **Step 5: Run** `pnpm check` and `pnpm e2e`. Expected: exit 0.
- [ ] **Step 6: Commit C2.** On Joshua's yes: `git add -A && git commit -m "feat(server): Web Push on WebCrypto, devices and push subscriptions"`.

### Task 6: The expired game in the rules

**Files:**
- Modify: `packages/rules/src/state.ts` (`EndReason = "won" | "dead" | "expired"`), `packages/rules/src/parse-state.ts`, `packages/rules/src/index.ts`
- Create: `packages/rules/src/expire.ts`
- Modify: `apps/web/src/content/words.ts` (`expired: "Game expired"`), `apps/web/src/table/result-overlay.tsx`
- Test: `packages/rules/test/expire.test.ts`, `apps/web/test/result-overlay.test.tsx`

**Interfaces:**
- Produces: `expireGame(state: GameState): GameState`: a new state with `status: "finished"`, `winner: null`, `endReason: "expired"`, `onnu: null`, `drawnCardId: null`, `silenced: null`; hands and piles unchanged. A finished state comes back unchanged.

- [ ] **Step 1: Write the failing tests.** `describe("D66 expiry")`: "an expired game is finished with no winner"; "the Onnu window closes and the hands stay"; "a finished game is returned unchanged"; "parseGameState accepts expired"; "both views carry endReason expired". Web: "D66 an expired game shows the expired line and Play again".
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules exec vitest run test/expire.test.ts` and `pnpm --filter @onnu/web exec vitest run test/result-overlay.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** with the existing `cloneState` helper.
- [ ] **Step 4: Run** the same commands. Expected: PASS.

### Task 7: The ping schedule (pure)

**Files:**
- Create: `apps/server/src/schedule/quiet-hours.ts`, `apps/server/src/schedule/timer-facts.ts`, `apps/server/src/schedule/ping-schedule.ts`
- Test: `apps/server/test/quiet-hours.test.ts`, `apps/server/test/ping-schedule.test.ts`

**Interfaces:**
- Produces (`quiet-hours.ts`, D68): `IST_OFFSET_MS = 19_800_000`, `QUIET_START_HOUR = 23`, `QUIET_END_HOUR = 8`; `isQuiet(now: number): boolean` (23:00 is quiet, 08:00 is not); `quietEndsAt(now: number): number` (the next 08:00 IST at or after `now`).
- Produces (`timer-facts.ts`): `HOUR_MS`, `REMINDER_AFTER_MS = 4 * HOUR_MS`, `ENDING_BEFORE_MS = 12 * HOUR_MS`, `EXPIRE_AFTER_MS = 72 * HOUR_MS`. Types:
  ```ts
  type HeldPing = { kind: PingKind; actorName: string | null; withEnding: boolean }
  type TimerFacts = {
    lastMoveAt: number
    turnPlayer: PlayerId
    turnStartedAt: number
    reminder: "waiting" | "owed" | "done" // this turn's reminder
    endingDue: boolean // lastMoveAt + 60 h has passed
    endingSentTo: PlayerId[] // sent, or held for 08:00
    held: Record<PlayerId, HeldPing> // quiet hours, one per player (D68)
  }
  type Ping = { playerId: PlayerId; kind: PingKind; actorName: string | null; expiresAt: number | null }
  type Step = { facts: TimerFacts; pings: Ping[]; expire: boolean }
  type Seen = { seats: PlayerId[]; here: Set<PlayerId>; now: number }
  ```
  `parseTimerFacts(text: string): TimerFacts | null` and `serialiseTimerFacts(facts: TimerFacts): string`.
- Produces (`ping-schedule.ts`, D65–D68): `afterDeal(turnPlayer: PlayerId, seen: Seen): Step`; `afterMove(facts: TimerFacts, turnPlayer: PlayerId, actorName: string, seen: Seen): Step`; `afterPresence(facts: TimerFacts, seen: Seen): Step`; `atAlarm(facts: TimerFacts, seen: Seen): Step`; `nextDue(facts: TimerFacts, now: number): number` (the earliest of: the reminder time while `reminder` is `"waiting"`, the ending time while `!endingDue`, the expiry, and `quietEndsAt(now)` while anything is held).
- The rules these functions keep, each pinned by a test below: a `turn` ping goes only when the turn passes to someone else and they are away (never owed). A move resets `lastMoveAt`, `endingDue` and `endingSentTo`; a move that keeps the same `turnPlayer` (a Poda with two players) keeps `turnStartedAt` and `reminder`. A due reminder or ending goes to an away player and is owed to a here player; `afterPresence` sends what is owed to anyone now away (reminder only while still their turn). Every outgoing ping passes through quiet hours: if `isQuiet(now)` it replaces that player's held ping, keeping `withEnding` true if either one was an ending. At the first alarm outside quiet hours, held pings are released: a held `turn` or `reminder` whose player is no longer `turnPlayer`, or is here, is dropped, but its ending part still goes as an `ending` if `endingDue` is still true and the player is away, otherwise it is owed again. `expiresAt` is always `lastMoveAt + EXPIRE_AFTER_MS` at release time.

- [ ] **Step 1: Write the failing tests.** `quiet-hours.test.ts`, `describe("D68 quiet hours")`: "22:59 IST is not quiet, 23:00 is"; "07:59 IST is quiet, 08:00 is not"; "quiet hours end at the next 08:00 IST, across midnight". `ping-schedule.test.ts`, a table of cases with times written as IST wall-clock helpers (`ist("27 Nov 2026 10:00")`): "D67 the turn passing to an away player pings them with the mover's name"; "a turn passing to a here player sends nothing and owes nothing"; "the same player keeping the turn does not restart the reminder"; "the reminder comes 4 hours after the turn began, once"; "a reminder due while here is sent when they go away"; "an owed reminder is dropped once the turn has passed"; "the warning goes 12 hours before expiry to every away seat, with the expiry time"; "a move after the warning resets it"; "D68 a ping at 02:00 is held until 08:00"; "a later held ping replaces an earlier one, and a held warning rides along"; "a held turn ping is dropped at 08:00 if the turn has passed, but its warning is still sent"; "D66 an alarm past expiry only expires" (no pings); "nextDue picks the earliest of reminder, warning, expiry and 08:00"; "facts survive serialise and parse, and bad JSON parses to null".
- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/quiet-hours.test.ts test/ping-schedule.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** No I/O and no clock reads in `schedule/`; every time comes from `Seen.now`.
- [ ] **Step 4: Run** the same command. Expected: PASS.

### Task 8: Timers on the Room (C3)

**Files:**
- Modify: `apps/server/src/room-schema.ts` (version 2: `timers (id INTEGER PRIMARY KEY CHECK (id = 1), facts_json TEXT NOT NULL)`), `apps/server/src/room-store.ts` (`readTimers(): TimerFacts | null`; `commit` takes `timers?: TimerFacts | null`, where null deletes the row), `apps/server/src/room.ts` (`now` field, `override alarm()`, presence hook), `apps/server/src/room-lobby.ts` (`RoomDeps.now`; deals call `afterDeal`), `apps/server/src/room-game.ts` (`finishedAt: deps.now()`; moves call `afterMove`)
- Create: `apps/server/src/room-timers.ts`
- Test: `apps/server/test/room-timers.test.ts`

**Interfaces:**
- Consumes: Task 7's functions, Task 6's `expireGame`, Task 5's `DirectoryCalls.ping`, Task 1's `herePlayers`.
- Produces (`room-timers.ts`): `seenNow(deps: RoomDeps): Seen`; `applyStep(deps: RoomDeps, roomId: string, step: Step): Promise<void>` (stores the facts, sets the alarm to `nextDue` with `ctx.storage.setAlarm`, sends each ping as `directory.ping(playerId, { kind, roomId, actorName, expiresAt })` with `.catch(() => undefined)`, and expires when `step.expire`); `expireRoomGame(deps: RoomDeps): Promise<void>` (D66: `expireGame`, a results row with `endReason: "expired"`, phase finished, timers deleted, `deleteAlarm`, `sendRoom`, `sendState` with event null, `releaseSet` ignoring failure); `runAlarm(deps: RoomDeps): Promise<void>` (with no open game: `deleteAlarm` and stop).
- `Room.alarm()` and the presence hook run inside `blockConcurrencyWhile`, like moves.

- [ ] **Step 1: Write the failing tests.** Driven by `runDurableObjectAlarm` and the swapped `now`, with a fake Directory recording `ping` calls (as `room-failure.test.ts` swaps one in): "D65 a deal sets an alarm for the reminder"; "D67 a move that passes the turn pings the away player once"; "nobody is pinged while both are here"; "a reminder alarm pings the away player"; "going away with a reminder owed sends it"; "D68 a 02:00 alarm holds the ping and sets the next alarm for 08:00"; "D66 72 hours after the last move the game expires for everyone, with a results row and the claim released"; "a ping that throws does not fail the move"; "an alarm after the game finished does nothing" (and clears the alarm); "a rematch starts fresh timers"; "the room schema migrates from v1 to v2".
- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/room-timers.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** The actor name for a `turn` ping is the mover's member name. The seat list is the game's `players` order.
- [ ] **Step 4: Run** `pnpm check` and `pnpm e2e`. Expected: exit 0.
- [ ] **Step 5: Commit C3.** On Joshua's yes: `git add -A && git commit -m "feat: turn pings, reminders, quiet hours and the 72-hour expiry"`.

### Task 9: Manifest, icons and the service worker

**Files:**
- Create: `apps/web/public/manifest.webmanifest`, `apps/web/src/icons/app-icon.svg`, `apps/web/scripts/render-icons.ts`, `apps/web/public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png` (made by the script), `apps/web/vite.sw.config.ts`, `apps/web/src/sw/sw.ts`, `apps/web/src/sw/tsconfig.json` (`lib: ["es2024", "webworker"]`, includes only `sw.ts`), `apps/web/src/sw/notification.ts`, `apps/web/src/sw/read-ping.ts`, `apps/web/src/sw/register.ts`, `apps/web/src/content/pings.ts`
- Modify: `apps/web/index.html` (manifest link, `apple-touch-icon`, `theme-color`), `apps/web/src/main.tsx` (registers in production only), `apps/web/tsconfig.json` (exclude `src/sw/sw.ts`), `apps/web/package.json` (`build: "vite build && vite build -c vite.sw.config.ts"`, `typecheck` also runs `tsc -p src/sw/tsconfig.json`, `icons: "node scripts/render-icons.ts"`)
- Test: `apps/web/test/notification.test.ts`, `apps/web/test/read-ping.test.ts`

**Interfaces:**
- Consumes: `PingPayload` (Task 5).
- Produces: `readPing(data: unknown): PingPayload | null` (strict: exact keys, right types). `notificationFor(payload: PingPayload): { title: string; body: string; tag: string; url: string }`: words from `PING_WORDS` in `content/pings.ts` (neutral placeholders: `title`, `turn`, `turnBy(name)`, `reminder`, `ending(time)`); `tag` is the room id, so a newer ping replaces an older one; `url` is `/r/<roomId>`; the expiry time is formatted `HH:mm` with `timeZone: "Asia/Kolkata"`. `registerServiceWorker(container: ServiceWorkerContainer | undefined): void`.
- The manifest (D73): `name` and `short_name` "Onnu", `display: "standalone"`, `background_color` and `theme_color` from the paper and ink tokens, the four icons, and no `start_url`. The service worker build (A13): `build.lib` with entry `src/sw/sw.ts`, format `iife`, file `sw.js` in `dist`, `emptyOutDir: false`. `sw.ts` listens to `push` (`readPing`, then `showNotification`; an unreadable payload still shows a plain `title`, because iOS requires every push to show something) and `notificationclick` (focus an open `/r/<roomId>` window, or open one). No `fetch` listener.

- [ ] **Step 1: Write the failing tests.** `describe("D71 ping words")`: "a turn ping names the mover"; "a reminder has no name"; "an ending ping shows the expiry time in IST" (`expiresAt` at 09:00 UTC reads 14:30); "a held turn ping with a warning shows both"; "the tag is the room id and the url its room link". `read-ping.test.ts`: "accepts a ping payload"; "rejects an unknown kind, an extra key or a missing room id".
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/notification.test.ts test/read-ping.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement**, then draw the icon: a flat Onnu card back in the card style, inside the maskable safe zone. Run `pnpm --filter @onnu/web icons` (Playwright Chromium renders the SVG at each size and writes the PNGs).
- [ ] **Step 4: Run** `pnpm --filter @onnu/web build` and check that `dist/sw.js` exists with no `import` statement in it (`grep -c "^import" apps/web/dist/sw.js` prints 0). Then `pnpm check`. Expected: exit 0.

### Task 10: The pings button and the iOS path (C4)

**Files:**
- Create: `apps/web/src/platform.ts`, `apps/web/src/push/push-client.ts`, `apps/web/src/ui/pings-button.tsx`, `apps/web/src/screens/install-steps-screen.tsx`, `apps/web/src/content/install-steps.ts`
- Modify: `apps/web/src/api.ts` (`readPushKey`, `savePush`, `deletePush`), `apps/web/src/device-token.ts` (`readInstallSkipped(storage)`, `saveInstallSkipped(storage)`), `apps/web/src/app.tsx` (the gate), `apps/web/src/screens/home-screen.tsx`, `apps/web/src/screens/lobby-screen.tsx`
- Test: `apps/web/test/platform.test.ts`, `apps/web/test/push-client.test.ts`, `apps/web/test/pings-button.test.tsx`, `apps/web/test/install-gate.test.tsx`

**Interfaces:**
- Consumes: Task 5's routes, Task 9's registration.
- Produces: `isIos(nav: { userAgent: string; maxTouchPoints: number }): boolean` (iPhone, iPod, iPad, or "Macintosh" with `maxTouchPoints > 1`); `isStandalone(win: Window): boolean` (`display-mode: standalone`, or `navigator.standalone === true` read with `Reflect.get`). `type PingsState = "unsupported" | "install" | "off" | "on" | "blocked"`. `PushPlatform = { ios: boolean; standalone: boolean; serviceWorker: ServiceWorkerContainer | undefined; permission: () => NotificationPermission; requestPermission: () => Promise<NotificationPermission> }`. `pingsState(platform: PushPlatform): Promise<PingsState>` (the iOS check first: iOS and not standalone is `"install"`, then no `PushManager` is `"unsupported"`, D72). `turnOnPings(token: string, platform: PushPlatform, fetchFn: typeof fetch): Promise<PingsState>`, `turnOffPings(token, platform, fetchFn): Promise<PingsState>`. `PingsButton({ token, platform, fetchFn, onInstall })`, `data-testid="pings-button"`. `InstallStepsScreen({ onSkip, onBack? })`.

- [ ] **Step 1: Write the failing tests.** `platform.test.ts`: "D75 an iPhone is iOS"; "an iPad that says Macintosh with touch points is iOS"; "a Mac without touch points is not". `push-client.test.ts` (fake platform and fetch): "D72 iOS outside the app means install, even with no PushManager"; "no PushManager elsewhere means unsupported"; "turning on asks permission, subscribes with the server's key and PUTs it"; "a refused permission is blocked and sends nothing"; "turning off unsubscribes and DELETEs". `pings-button.test.tsx`: "shows turn on, then pings on after a tap"; "is hidden when unsupported"; "on iOS outside the app it opens the steps". `install-gate.test.tsx` (`App` with a fake platform): "D75 iOS with no token shows the steps before the name screen"; "Play in Safari instead remembers the choice and shows the name screen"; "a device with a token never sees the steps"; "the home-screen app goes straight to the name screen"; "Android and desktop never see the steps".
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/platform.test.ts test/push-client.test.ts test/pings-button.test.tsx test/install-gate.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.** `App` gets an optional `platform` prop (defaulting to the browser's), as it already takes `fetchFn` and `storage`. The steps screen: three short steps from `content/install-steps.ts` (with one line for other iOS browsers) and a flat drawing of the share icon.
- [ ] **Step 4: Run** `pnpm check` and `pnpm e2e`. Expected: exit 0.
- [ ] **Step 5: Commit C4.** On Joshua's yes: `git add -A && git commit -m "feat(web): home-screen app, push-only service worker, pings button and iOS steps"`.

### Task 11: Link codes on the server

**Files:**
- Create: `apps/server/src/link-code.ts`
- Modify: `apps/server/src/directory-schema.ts` (version 3: `link_codes (code_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`), `apps/server/src/directory.ts`, `apps/server/src/http.ts`, `apps/server/src/http-bodies.ts`, `packages/protocol/src/http.ts`, `packages/protocol/src/errors.ts` (`"invalid_code"`), `apps/web/src/room/error-text.ts` (its line)
- Test: `apps/server/test/link-code.test.ts`, `apps/server/test/http-link.test.ts`

**Interfaces:**
- Produces (protocol): `LinkCode = { code: string; expiresAt: number }`; `DeviceBody = { code: string }`.
- Produces (server, D76): `CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"`, `LINK_CODE_LENGTH = 8`, `LINK_CODE_TTL_MS = 5 * 60 * 1000`. `newLinkCode(): string` (40 bits from `crypto.getRandomValues`, 8 symbols, no dash). `normaliseLinkCode(input: string): string | null` (uppercase; drop dashes and spaces; I and L read as 1, O as 0; null unless exactly 8 Crockford symbols). `Directory.createLinkCode(playerId: string): Promise<LinkCode>`; `redeemLinkCode(code: string): Promise<{ playerId: string; token: string } | null>` (hashes the normalised code; a used or expired code is deleted and gives null; success deletes the row and writes a new `devices` row with a fresh 256-bit token, through a private `addDevice(playerId)` that `createPlayer` now shares).
- Produces (HTTP): `POST /api/link-codes` (bearer) → 201 `LinkCode`; `POST /api/devices` (body `DeviceBody`) → 201 `PlayerCreated`, or 400 `invalid_code`.

- [ ] **Step 1: Write the failing tests.** `describe("D76 link codes")`: "a code is 8 Crockford symbols"; "normalising ignores case and the dash, and reads I, L and O as digits"; "a code links a new device to the same player"; "a code works once"; "a code expires after 5 minutes" (swapped `now`); "only the code's hash is stored"; "the new device's token works for hello and GET /api/me"; "a wrong code is invalid_code"; "making a code needs a token".
- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/link-code.test.ts test/http-link.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the same command and the server suite. Expected: PASS.

### Task 12: Linking in the browser, and the checklist (C5)

**Files:**
- Add dependency: `pnpm --filter @onnu/web add uqr@0.1.3`
- Create: `apps/web/src/ui/qr-code.tsx`, `apps/web/src/screens/link-device-screen.tsx`, `apps/web/src/content/linking.ts`, `docs/2026-11-27-onnu-phone-checklist.md`
- Modify: `apps/web/src/route.ts` (`{ name: "link" }` for `/link`), `apps/web/src/app.tsx`, `apps/web/src/api.ts` (`createLinkCode`, `redeemLinkCode`), `apps/web/src/screens/identity-screen.tsx` ("I have a code"), `apps/web/src/screens/home-screen.tsx` ("Link a device"), `AGENTS.md`
- Test: `apps/web/test/qr-code.test.tsx`, `apps/web/test/link-device.test.tsx`, `apps/web/test/route.test.ts`

**Interfaces:**
- Produces: `QrCode({ text, size }: { text: string; size: number })`: an SVG of flat ink `rect`s from `uqr`'s `encode(text).data`, with a quiet zone; no `dangerouslySetInnerHTML`. `formatLinkCode(code: string): string` (`ABCD-EFGH`). `LinkDeviceScreen({ token, fetchFn, onBack })`: the QR of `${location.origin}/link#<code>`, the code in 4-4 form, the "valid for 5 minutes" line, and "New code".
- `/link` (D76): on load, `App` reads `location.hash`, then immediately `replaceState`s to `/link` with no fragment. With no token, it redeems the code, saves the new token and goes to `/`. With a token, it keeps the existing identity, ignores the code and goes to `/` (a link never replaces who a device is). A failed redeem shows the identity screen with the `invalid_code` line.

- [ ] **Step 1: Write the failing tests.** `qr-code.test.tsx`: "D78 draws one rect per dark module and no inline HTML". `link-device.test.tsx`: "D76 Link a device shows a QR of the link and the code in two fours"; "New code asks for a fresh one"; "I have a code redeems it and opens Home"; "a /link fragment is cleared from the address bar before the request is sent"; "a device that already has a token ignores a link"; "a wrong code shows the invalid line". `route.test.ts`: "/link is the link route".
- [ ] **Step 2: Run** `pnpm --filter @onnu/web exec vitest run test/qr-code.test.tsx test/link-device.test.tsx test/route.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Write the phone checklist** (D80) in `docs/2026-11-27-onnu-phone-checklist.md`: Joshua's first deploy steps (`wrangler login`; `pnpm --filter @onnu/server vapid` then paste the public key into `vars.VAPID_PUBLIC_KEY`; set `vars.PUBLIC_ORIGIN` to the workers.dev origin; `pnpm --filter @onnu/web build`; `wrangler deploy` from `apps/server`), then checks with a pass/fail box each: Android Chrome turn on pings, a turn ping from a laptop move, the 4-hour reminder (there is no short-timer mode, so watch for it), tap opens the room, quiet hours (a move after 23:00 gives a ping at 08:00), link the phone from the laptop by QR and by typed code, install from Chrome's menu and open from the icon; and on a test iPhone if one is available: the steps gate, add to home screen, open from the icon at the same room, a name made inside the app, pings on, and Q6 (the app started with no token). It says the workers.dev address is not shared before reveal.
- [ ] **Step 5: Update `AGENTS.md`** (commands: `vapid`, `icons`; layout: `apps/web/src/sw`, `apps/server/src/push`, `apps/server/src/schedule`).
- [ ] **Step 6: Run** `pnpm check` and `pnpm e2e`. Expected: exit 0.
- [ ] **Step 7: Commit C5.** On Joshua's yes: `git add -A && git commit -m "feat: link a second device by QR or code; phone checklist"`.

### Task 13: Whole-branch review, then Joshua's deploy

- [ ] **Step 1:** A fresh reviewer on the most capable model reads the five commits against A12 and A13 and this plan's Review Focus. Fix what it finds in one commit, with tests, on Joshua's yes.
- [ ] **Step 2:** Joshua opens the PR, deploys with the checklist and ticks it. Claude records the results (and Q6's answer) in the spec as the next amendment.

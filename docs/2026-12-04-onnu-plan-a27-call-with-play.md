# The one-card call in the same move (A27) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native) or superpowers:subagent-driven-development; Joshua chooses by MCQ. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `play` that leaves you on one card can carry `call: true`, so the Onnu window opens already called and nobody can catch you in between. The action bar gets an armed "Onnu!" toggle while you hold two cards.

**Architecture:** The rules decide validity after the card's effect has run (the hand size that counts is the one the window opens on, D7), then mark the window called. The protocol's `MoveIntent` is derived from `Move`, so it follows; the server's intent parser and the `played` event carry the new field. The web keeps the armed flag in `SeatControls` and adds `call: true` to the next play, wild or not.

**Tech Stack:** TypeScript, React 19, Vitest (rules, server on workerd, web on happy-dom), Playwright.

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A27: D118, C19, Q16 (D7 revised, D115 words). Joshua's MCQ calls for this plan (4 Dec 2026): the `played` event gains `called` (so the last-move line says it); the new rule error code is `call_needs_one_card`.

**Branch:** `feat/a27-call-with-play`, cut from `main` b5e0c17 (A28 is PR #20 and touches other web files; rebase if it merges first). One commit per planned part, only when Joshua asks: C1 = Tasks 1-2 (rules, protocol, server, with this plan), C2 = Task 3 (web, checklist rows).

## Global Constraints

- No `any`, no `as` casts (`as const` is fine), no non-null `!`, no `@ts-ignore`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- `packages/rules/src` stays pure (D29). Errors are returned codes, never throws.
- The server validates the new field like every other: unknown fields and wrong types are refused (`security.md`).
- The word on the toggle is `WORDS.callLastCard` (D115). No test, fixture, comment or commit message repeats the word; tests find the toggle by test id and read labels through `WORDS`.
- Not armed means today's behaviour exactly: the window opens uncalled, the late call button works, the catch draws `catchPenalty` (D7).
- Test player ids are `"a"`, `"b"`, `"c"`. Table tests mark game 1 dealt through `test/dealt.ts`.
- Done means `pnpm check` passes with its output shown, and `pnpm e2e` passes.

## Review Focus

1. A play that leaves 2+ cards with `call: true` is refused and changes nothing. (Task 1, "refuses a call on a play that leaves two cards".)
2. A play that wins (0 cards left) with `call: true` is refused, not silently accepted. (Task 1, "refuses a call on the winning play".)
3. A card whose effect changes the mover's hand (the call is judged after the effect): the check uses the final hand, not the hand before the play. (Task 1, "judges the call after the card's effect".)
4. `call: false`, `call: "true"`, `call: 1` and a stray key on a play frame are refused by the server parser; `call` on a draw/pass/take-stack is refused. (Task 2, "refuses a malformed call".)
5. Armed toggle left on when the turn passes, the hand grows (a penalty draw) or the player draws: it must not leak into a later play. (Task 3, "disarms when the hand is no longer two cards".)

---

### Task 1: Rules: `call: true` on a play (D118)

**Files:**
- Modify: `packages/rules/src/moves.ts`, `packages/rules/src/errors.ts`, `packages/rules/src/moves/play-card.ts`
- Test: `packages/rules/test/onnu.test.ts` (new `describe("D118 call with the play")`), `packages/rules/test/untrusted-moves.test.ts`

**Interfaces:**
- Produces: `Move` play member becomes `{ type: "play"; playerId; cardId; colour?: Colour; call?: true }`. `RuleErrorCode` gains `"call_needs_one_card"`. `hasMoveShape` accepts the `call` key on a play only, with the value `true` only; `parseMove` carries it through (key absent when not called, never `call: undefined`).

- [ ] **Step 1: Write the failing tests** in `onnu.test.ts`, using `stateWith` with `HANDS` as in `onOneCard`:
  - "a call-play leaves the window already called": `play(state, "a", "red-1-1", { call: true })` gives `onnu` equal to `{ playerId: "a", called: true }`; extend the `play` helper in `moves-helpers.ts` with an optional `{ colour?, call? }` argument if it lacks one.
  - "nobody can catch a call-play": `catch` by `"b"` afterwards returns `{ ok: false, error: "onnu_already_called" }`.
  - "the late call is refused after a call-play": `call-onnu` by `"a"` returns `onnu_already_called`.
  - "an unarmed play still opens an uncalled window": `onnu` equals `{ playerId: "a", called: false }` (guards D7).
  - "refuses a call on a play that leaves two cards": a three-card hand for `"a"`; error `call_needs_one_card`, input state unchanged.
  - "refuses a call on the winning play": a one-card hand with `call: true`; error `call_needs_one_card`.
  - "judges the call after the card's effect": pick a card from `packages/rules/src/card-effects.ts` whose effect changes the mover's own hand count (read the file; if none does, assert instead that a draw-effect card played with `call: true` onto an opponent still opens the called window), and assert the outcome matches the final hand size.
  - "a wild with a colour carries the call": a wild leaving one card, `colour: "red"`, `call: true` gives a called window and `activeColour` red.
  In `untrusted-moves.test.ts` add to the malformed list: `call: false`, `call: "true"`, `call: 1`, `call: null` on a play, and `call: true` on a draw; each returns `invalid_move`.

- [ ] **Step 2: Run** `pnpm --filter @onnu/rules exec vitest run test/onnu.test.ts test/untrusted-moves.test.ts`. Expected: the new tests FAIL (type errors or wrong results).

- [ ] **Step 3: Implement.** In `moves.ts` add `call?: true` to the play member, add `"call"` to `PLAY_KEYS` and check in `hasMoveShape` that a present `call` is exactly `true`; in `parseMove` return `call: true` only when present. Add the code to `errors.ts`. In `playCard`, after `applyCardEffect`, when `move.call === true`: return `"call_needs_one_card"` unless `draft.onnu?.playerId === move.playerId`, else set `draft.onnu.called = true`. (The window exists exactly when the mover is left on one card, so this one test covers 0, 2+ and effect-changed hands. The draft is thrown away on an error, so refusing late is safe.)

- [ ] **Step 4: Run** the same command, then `pnpm --filter @onnu/rules test`. Expected: PASS.

### Task 2: Protocol and server carry the call; the event says it

**Files:**
- Modify: `apps/server/src/client-frames.ts` (`toIntent`), `apps/server/src/game-event.ts`, `packages/protocol/src/game-event.ts`, `docs/2026-11-27-onnu-design.md` (D118 names the code; D41 notes the event field, both as "Revised by A27")
- Test: `apps/server/test/client-frames.test.ts`, `apps/server/test/game-event.test.ts`, `apps/server/test/room-play.test.ts`

**Interfaces:**
- Consumes: Task 1's `Move` and `parseMove`.
- Produces: `MoveIntent` play member gains `call?: true` (derived, no edit). `GameEvent` `played` becomes `{ kind: "played"; by; card; colour: Colour | null; called: boolean }`; `called` is true when the play carried `call: true`.

- [ ] **Step 1: Write the failing tests.**
  - `client-frames.test.ts`, `describe("D118 call frames")`: "passes call: true on a play through" (`{type:"move",move:{type:"play",cardId:"red-1-1",call:true}}` parses to the same); "refuses a malformed call" for `call: false`, `"true"`, `1`, and `call: true` on a `draw` frame; "leaves call off an ordinary play" (parsed intent has no `call` key).
  - `game-event.test.ts`: the existing played tests now expect `called: false`; add "a call-play's event says it was called" expecting `called: true`.
  - `room-play.test.ts`: a room with a hand of two cards for the mover: a call-play frame leads to a state frame whose `view.onnu` is `{ playerId, called: true }` for every seat, and a `catch` frame from the other seat is answered with the rule error `onnu_already_called` through the existing error path (copy the nearest existing catch test for its helpers).

- [ ] **Step 2: Run** `pnpm --filter @onnu/server exec vitest run test/client-frames.test.ts test/game-event.test.ts test/room-play.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.** `toIntent` copies `call` when the move has it (keep keys absent otherwise). `eventFor` sets `called: move.call === true` on `played`. Add `called: boolean` to the `played` member in `packages/protocol/src/game-event.ts`. Update the spec text: D118 names `call_needs_one_card`; D41 gains "Revised by A27: `played` carries `called`".

- [ ] **Step 4: Run** `pnpm --filter @onnu/server test` and `pnpm typecheck`. Expected: server tests PASS; typecheck lists the web places that build a `played` event (fix them in Task 3; in tests/fixtures add `called: false` now so this task's tests stay green).

### Task 3: Web: the armed toggle and the last-move line

**Files:**
- Modify: `apps/web/src/table/table-actions.ts`, `apps/web/src/table/action-bar.tsx`, `apps/web/src/table/table-screen.tsx`, `apps/web/src/table/event-text.ts`, `apps/web/src/table/table.css` (or the stylesheet that holds `.action-bar .call`; find it with `grep -rn "action-bar" apps/web/src --include=*.css`), `docs/2026-11-27-onnu-phone-checklist.md`
- Test: `apps/web/test/table-actions.test.ts`, `apps/web/test/table-screen.test.tsx`, `apps/web/test/event-text.test.ts`

**Interfaces:**
- Consumes: `MoveIntent` play member with `call?: true`; `GameEvent` played `called`.
- Produces: `TableActions.canArmCall: boolean` (my turn, exactly two cards in hand). `ActionBar` props gain `callArmed: boolean` and `onToggleCall: () => void`; the toggle has `data-testid="arm-call"`, `aria-pressed` set to the armed state, label `WORDS.callLastCard`.

- [ ] **Step 1: Write the failing tests.**
  - `table-actions.test.ts`: `canArmCall` is true on my turn with two cards; false with one, three, or when it is not my turn.
  - `event-text.test.ts`: a played event with `called: true` reads "<name> played <card> and called <WORDS.callLastCard>" (build the expected string from `WORDS`); with a wild colour: "... and picked <colour> and called ..."; `called: false` unchanged.
  - `table-screen.test.tsx`, `describe("D118 armed call")`: "no toggle with three cards"; "armed, the play sends call: true" (click `arm-call`, tap a playable card, expect `{type:"move",move:{type:"play",cardId,call:true}}`); "unarmed, the play has no call key"; "armed wild: the colour pick sends call: true with the colour"; "the toggle clears after the play" (next frame, still two cards on a later turn: `aria-pressed` false); "disarms when the hand is no longer two cards" (arm, then a state frame with three cards, then back to two: not armed); "disarms when the turn leaves you"; "the late call button still shows after an unarmed play to one card" (existing test at `table-screen.test.tsx:128` keeps passing).

- [ ] **Step 2: Run** `pnpm --filter @onnu/web test`. Expected: the new tests FAIL.

- [ ] **Step 3: Implement.**
  - `tableActions`: add `canArmCall: myTurn && view.hand.length === 2`.
  - `SeatControls`: `const [callArmed, setCallArmed] = useState(false)`; the value that counts is `callArmed && actions.canArmCall` (so a hand that is no longer two cards, or a turn that left, cannot send it); reset the state to false when `canArmCall` turns false, and after sending a play. Both play paths (direct tap and the colour picker's `onPick`) add `call: true` only when armed.
  - `ActionBar`: render the toggle when `actions.canArmCall`, disabled when `locked`; styled like `.button.call`, with a visibly pressed state.
  - `event-text.ts`: append " and called <WORDS.callLastCard>" for `called: true`, after the colour part.
  - `flights.ts` needs no change (a play still flies one card).

- [ ] **Step 4: Checklist rows** in `docs/2026-11-27-onnu-phone-checklist.md`: T11 (two cards on my turn: toggle shows; three cards: it does not), T12 (arm, play to one card: the other player sees the line and no catch button), T13 (do not arm, play to one card: the catch button shows for the other player as before).

- [ ] **Step 5: Run** `pnpm check`, then `pnpm e2e`. Expected: both exit 0; paste the output. If the e2e game ends a turn on two cards, it must still pass unarmed.

## Self-review

- Spec coverage: D118 shape and validity (Task 1), "Not armed ... as today" (Task 1 test, Task 3 test), server validation of the new field (Tasks 1-2), toggle appears with exactly two cards and clears after the play, when the turn leaves, or when the hand is not two cards (Task 3), catching, penalty and window close unchanged (no task touches them; Task 1 guard test). Q16 stays open (grace period only if the race still bites).
- Not done on purpose: the grace period (Q16), an auto-call, a "play and call" choice on every tap (D118 options).
- Not verified here: phone use of the toggle (T11-T13), tap target size on a 360 px phone.

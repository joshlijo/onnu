# Handoff: A68, the swap-hands card and Unmaiya? hold-two

This note replaces `docs/2026-12-21-handoff-a65-phone-table.md`. The older untracked notes (`2026-12-15-handoff-after-fixes.md`, `2026-12-15-handoff-after-reveal.md`) are superseded too: commit or delete them with this one.

## Bottom line

- The rules for both cards are decided and written as A68, D256 to D262, on branch `docs/a68-swap-card-and-unmaiya-fix`. Nothing is committed or built.
- The swap card's look is not decided. Two rounds of mockups were drawn and Joshua picked none. Next session starts there.
- After the look: Joshua approves the spec, then a plan, then build (rules, protocol and server first, then card art, then web).

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`: A68, D256 to D262, Q47 to Q50. Also D3, D151, D157, D207, D208 (D3, D151, D157 and D207 carry "Revised by A68" notes).
3. `docs/mockups/cards/swap-faces.html` (open it in a browser; untracked) and, for how the other cards are built, `apps/web/src/cards/` (`card.tsx`, `card-frame.tsx`, `corner-symbol.tsx`, `faces/unmaiya.tsx`, `faces/rainbow-da.tsx`).
4. `packages/rules/src/playable.ts`, `card-effects.ts`, `deck.ts`, `constants.ts`, `moves.ts`, `moves/play-card.ts`.

## State

| Item | Value |
|---|---|
| Branch | `docs/a68-swap-card-and-unmaiya-fix`, from `main` at `b1be183` |
| Changed, not committed | `docs/2026-11-27-onnu-design.md` (A68 row, D256 to D262, Q47 to Q50, revised-in-place notes on D3, D151, D157, D207) |
| Untracked | `docs/mockups/cards/swap-faces.html`, this note, the two 15 Dec notes, `docs/2026-12-21-handoff-a65-phone-table.md` |
| Open PRs | none |
| Deployed | main at `b1be183` (21 Dec, Worker version `2bce53aa`); this work is spec only, nothing to deploy |

## Done

- Brainstorm of Unmaiya? and the swap card, every call by MCQ (decisions below).
- A throwaway bot simulation on a copy of the real engine (scratchpad, since deleted, not in the repo). Its numbers are in D256 and D257. Bots are not people.
- Mockups of the swap card, two rounds (`swap-faces.html`).
- A68 written into the spec (uncommitted).

## Next

1. Draw the swap card's look. Start with several very different directions, small, so Joshua can react before anything is polished (he said "I don't know yet" to what was wrong with round 1 and 2). Use the project's habit: one HTML file in `docs/mockups/cards/`, then a screenshot with `pnpm exec playwright screenshot` to check it before showing. Draw every combination, and ask by MCQ with one recommended.
   - Needs: face, corner symbol (not a horizontal double arrow, that is Thirumbu), the name (Q49, Joshua's pick; goes in `words.ts` only).
   - Also draw Q48: the target picker for 3 or more players and how the table shows the trade.
2. Record the picks in the spec (a short amendment, A69, or in place under A68), Joshua approves the spec.
3. Then `superpowers:writing-plans`, then build with tests first (D262).
4. Parked: split `room.ts`, `room-connection.ts` and `directory.ts` (over 200 lines).

## Open items

| Item | Who |
|---|---|
| Q47 the card's look; Q48 target picker and trade animation; Q49 the name | Joshua, from mockups |
| Q50 do the swap and hold-two feel right in play | Joshua, after playing |
| Q44 real iPhone and S23 check of A65; real Mac Safari check; H8; Q33, I1 to I8, RV3; tick RV1 to RV4 | Joshua |
| Q42 lobby spectator; Q35 piles (parked); Q38 and A28 (watch) | Joshua, when wanted |
| `CLAUDE.md` and `.claude/rules/security.md` still describe the time before the reveal | Joshua decides |

## Already settled

All by MCQ, Joshua; the blind colour is her idea, told by Joshua. Do not re-ask.

| What | Decision |
|---|---|
| Pile-up meant | Dead Unmaiya? copies stuck in one hand |
| Unmaiya? fix | With two or more in hand and no stack facing you, play one as an ordinary wild (D256). Not back to two copies |
| Swap trades | Your whole hand with a player you choose; two players need no choice (D257) |
| Colour | A wild; you name the colour first, blind, before seeing the new hand. Not fixed per colour, not kept, not chosen after (D257) |
| Turn | The seat after you plays, as with any card (D257) |
| Stack | Never playable against a stack; also not under a take, a Kovam silence or when it is not the drawn card (D258) |
| Last card | As your only card it goes out as a plain wild with no swap and you win, no colour asked (D258, D208). Playing it swapped would hand your empty hand, and the win, to the other player |
| Copies and switch | Four copies, deck 124, 108 with the signature switch off; it joins `SIGNATURE_KINDS` (D259) |
| Onnu! | The window opens for the mover only; the swapped-with player gets none (D260) |
| Claude's calls (D261) | `swapWith` on the play move, new error codes, a `swapped` event with no card ids, no new `GameState` field |
| Simulation | Bot simulation chosen as the test, on a throwaway copy, not a playable build |

Facts from the simulation, for D256 and D257: a swap moves about 5 cards; the swapper wins 36 to 58% from behind (fair 25 to 50%); blind colour gave no edge (within about 2 points of fair); the hold-two fix cut stuck turns by about 75 to 80%. 4-player win shares sat 1 to 2 points under fair even with random colours: unexplained.

## Working rules

- A multiple-choice question with one option recommended for every decision. Draw look choices as mockups (every combination) before asking.
- Work on a feature branch. Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs dev servers, `wrangler login`, deploys, deletes, `pnpm e2e` and the fit spec (`ONNU_FIT=1 pnpm --filter @onnu/web exec playwright test e2e/phone-fit.spec.ts`).
- A task is done only when `pnpm check` output is shown.
- Durable Object schema changes run against real data: test the migration on old-shape data (D261 adds no field).
- A change to a numbered decision needs an amendment first (A69 onwards).
- Every rule change starts with a failing test whose `describe` names its D-number. Rules code stays pure (D29).
- Never suggest contacting her; personal words (including this card's name) only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files: stage, `git stash push --include-untracked --keep-index`, commit, pop.
- Audits and mockups: a temporary e2e spec and config with their own web server on port 8789, deleted afterwards. Playwright WebKit is installed (cache only); desktop WebKit needs `serviceWorkers: "block"` or it freezes.
- The scratchpad is cleaned up between days: keep anything that matters in `docs/`.
- Live data holds both real profiles: never wipe or delete the Worker.

# Handoff: A70, build Maathu (the swap-hands card)

This note replaces `docs/2026-12-29-handoff-a68-swap-card.md`. The untracked older notes (`2026-12-15-handoff-after-fixes.md`, `2026-12-15-handoff-after-reveal.md`, `2026-12-21-handoff-a65-phone-table.md`, `2026-12-29-handoff-a68-swap-card.md`) are superseded too: commit or delete them as Joshua decides.

## Bottom line

- The swap card's look, name and picker are decided and approved as A70 (D269 to D275), with D261 revised. Nothing is committed.
- The build plan is written: `docs/2027-01-01-onnu-plan-a68-a70-swap-card.md`, five tasks, tests first.
- Next session: Joshua's yes to commit the docs, pick how to run the plan, then Task 1.

## Read first

1. This note.
2. `docs/2027-01-01-onnu-plan-a68-a70-swap-card.md` (the plan).
3. `docs/2026-11-27-onnu-design.md`: A68 (D257 to D262) and the section "A70: the swap card's look, name and target picker" (D269 to D275); the "Revised by A70" notes on D257 and D261; the D19 table's Maathu row.
4. `docs/mockups/cards/swap-round-6.html` (the face: row G1, column C), `swap-round-4.html` (corner K6, the mask), `docs/mockups/table/swap-real/index.html` (the picker on the real table, P2).
5. The code the plan names: `packages/rules/src/{cards,deck,constants,moves,card-effects,forced-take}.ts`, `moves/play-card.ts`; `apps/server/src/game-event.ts`, `client-frames.ts`; `apps/web/src/table/{seat-controls.tsx,throw-picker.tsx,play-steps.ts,table-actions.ts,flights.ts,event-text.ts}`, `apps/web/src/cards/{card.tsx,corner-symbol.tsx}`.

## State

| Item | Value |
|---|---|
| Branch | `docs/a70-swap-card-look`, from `main` at `73e8334` |
| Changed, not committed | `docs/2026-11-27-onnu-design.md` (A70 row and section, D19 row, notes on D257 and D261, Q47 to Q49 answered) |
| Untracked | the plan, this note, `docs/mockups/cards/swap-round-3.html` to `swap-round-6.html`, `swap-faces.html`, `docs/mockups/table/swap-target.html`, `docs/mockups/table/swap-real/` (six PNGs and an index), the older handoff notes |
| Open PRs | none |
| Deployed | `main` at `73e8334` (A69, 30 Dec, Worker version `0c3069a1`). This work is docs only |

## Done

- Card look: six rounds of mockups (round 3 very different directions, rounds 4 to 6 polishing the bandit). Joshua picked the winking bandit (G1C), the mask corner (K6) and the name Maathu.
- Picker: drawn mockups, then screenshots of the real four-player table with the three pickers added (a throwaway Playwright spec on port 8789, deleted). Joshua picked P2, the "Swap with?" list, and T1, the cards fly.
- A70 written into the spec and approved by Joshua on 1 Jan 2027.
- Plan written and self-reviewed.
- No commits this session.

## Next

1. Ask Joshua (MCQ) to commit the A70 docs on `docs/a70-swap-card-look` (spec, plan, mockups, this note; older notes kept or deleted), and whether that goes as its own PR or ahead of the build branch.
2. Ask Joshua (MCQ) how to run the plan: subagent-driven (recommended: each task depends on the last) or native.
3. Plan Task 1, Step 1: the failing D259 deck tests in `packages/rules/test/deck.test.ts` and the D259 saved-game test in `parse-state.test.ts`.

## Open items

| Item | Who |
|---|---|
| Commit the A70 docs; keep or delete the old handoff notes | Joshua |
| Execution method for the plan | Joshua |
| Q50 do the swap and hold-two feel right in play (after the deploy) | Joshua |
| Q51 Unmaiya? on big stacks in play | Joshua |
| Q44 real iPhone and S23 check of A65; Mac Safari; H8; Q33, I1 to I8, RV3; tick RV1 to RV4 | Joshua |
| Split `room.ts`, `room-connection.ts`, `directory.ts` (over 200 lines) | Claude, parked |
| `CLAUDE.md` and `.claude/rules/security.md` still describe the time before the reveal | Joshua decides |

## Already settled

All by MCQ with Joshua on 1 Jan 2027 unless noted. The rules in A68 (D256 to D262) are settled too: do not re-ask them.

| What | Decision |
|---|---|
| Face | Winking bandit: tilted head, mask band, left eye sideways, right eye winking, centred pink tongue under the smile, blush under the eyes, mask tails streaming back with two speed dashes, sack of cards on a strap (D269). Not the toothy grin ("yuck"), not the plain, beanie or give-and-take bandits |
| Corner | The mask, filled in the trim colour (D270). He liked none of the arrow corners |
| Name | Maathu, only in `words.ts` (D271) |
| Picker | "Swap with?" list after the colour, in Kovam's throw box, clockwise like the chips (D252); Cancel takes back the play; two players get no list (D272) |
| Onnu! | Toggle in the list when another player holds one card; call sent only with a one-card pick; two players: the action-bar toggle shows when the other player holds one card (D273; the last part is Claude's call) |
| Trade on the table | Two bundles of backs cross between the seats; new hand arrives like a draw; line "Fay swapped with Gus and picked Green" (D274) |
| Pile card in the event | The `swapped` event names the played swap card (public pile top), never a hand card (D261 revised) |
| Two-player `swapWith` | The web names the other player without asking; D261 requires it (D275 wording fixed to match) |
| Mockups of in-game screens | Shown on the real running app, not hand-drawn tables (saved to memory) |

## Working rules

- A multiple-choice question with one option recommended for every decision. Draw look choices as mockups (every combination) before asking; in-game screens as screenshots of the real app.
- Work on a feature branch. Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs dev servers, `wrangler login`, deploys, deletes, `pnpm e2e` and the fit spec (`ONNU_FIT=1 pnpm --filter @onnu/web exec playwright test e2e/phone-fit.spec.ts`).
- A task is done only when `pnpm check` output is shown.
- Durable Object schema changes run against real data (A70 adds no `GameState` field; a 120-card game must still load, D259).
- A change to a numbered decision needs an amendment first (A71 onwards).
- Every rule change starts with a failing test whose `describe` names its D-number. Rules code stays pure (D29).
- Never suggest contacting her; personal words (including Maathu) only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`. No nicknames as fake names in mockups.
- The pre-commit hook refuses with unstaged or untracked files: stage, `git stash push --include-untracked --keep-index`, commit, pop.
- Audits and mockups: a temporary e2e spec and config with their own web server on port 8789, deleted afterwards. Components render to HTML in Node with `react-dom/server` for real-table mockups. Playwright WebKit is installed (cache only); desktop WebKit needs `serviceWorkers: "block"` or it freezes.
- The scratchpad is cleaned up between days: keep anything that matters in `docs/`.
- Live data holds both real profiles: never wipe or delete the Worker.

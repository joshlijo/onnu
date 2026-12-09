# Handoff: A42 table polish is built and pushed (9 Dec 2026)

This note replaces `docs/2026-12-09-handoff-a37-unmaiya.md`.

## Bottom line

- Joshua played the deployed Unmaiya? build and asked for three changes. They are written as spec amendment A42 (D162 to D164) and a four-task plan. All four tasks are built, test first, and pushed as four commits.
- The A42 work sits on `feat/a42-table-polish`, stacked on PR #30 (Unmaiya?, draft, CI green), because A42 reads A37 to A41.
- Joshua still owes the S23 rows U1 to U7 and the Q29 verdict on #30, and now the new rows R1 to R4 for A42.

## Read first

1. `docs/2026-12-09-onnu-plan-a42-table-polish.md`: the plan (Tasks 1 to 4, Global Constraints, Review Focus).
2. `docs/2026-11-27-onnu-design.md`: the A42 row, D162 to D164, C40, Q32; D60 and D158 (revised in place).
3. `docs/mockups/cards/unmaiya-name-size.html`: the approved option A (10.5).
4. `.superpowers/sdd/2026-12-09-onnu-plan-a42-table-polish/progress.md`: the task ledger (git-ignored).
5. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `feat/a42-table-polish`, head `b0cdf72` (plus this note's docs commit), pushed, cut from `feat/a37-unmaiya` |
| Uncommitted | nothing after the docs commit |
| PR for A42 | none yet |
| PR #30 | `feat/a37-unmaiya`, draft, CI green on `4dad936` (`check` 1m52s, `e2e` 1m20s) |
| Main | `fdaef8f` |
| Deployed | Joshua deployed `feat/a42-table-polish` at `b0cdf72` as version `84d71d8b` (A42 and the A37 to A41 work are live); rows R1 to R4 are not run |

## Done (this session)

| What | Sha |
|---|---|
| Earlier: e2e picks a colour for Unmaiya?, server-test log note, spec A42 | `0df559e`, `eef03bc`, `4dad936`, `f3860e2` |
| Task 1, D163: Take N only for the player who must take | `065e631` |
| Task 2, D162: `RoomFrame.wins`, `readWins`, win tally on the result card | `9760585` |
| Task 3, D164: Unmaiya?'s name at 10.5, own pill width (64.4) | `0c626e5` |
| Task 4: phone checklist rows R1 to R4 | `b0cdf72` |

Evidence before the commits: `pnpm check` exit 0 (rules 496, server 269, web 595 tests, only the three expected log blocks) and `pnpm e2e` 1 passed.

## Next

1. Joshua runs R1 to R4 on the S23 and laptop, plus U1 to U7 and Q29 for #30.
2. Open the A42 PR as a draft, base `feat/a37-unmaiya`, when Joshua says yes.
3. When #30 merges: rebase onto `main`, retarget the A42 PR.
4. After #30 merges: the Thirumbu rename (Q31) is spec A43 plus a plan on its own branch. Ask Joshua by MCQ first.

## Notes from the build

- `apps/server/src/room-store.ts` is 203 lines, just over the ~200 guide. Splitting it needs a design call.
- The rematch test expects the dealt-in watcher at 0 wins (D39 seats them at the rematch).
- Every room frame carries `wins` (not only at game end); a missing `ROOM_KEYS` entry would drop every room frame, and `read-frame.test.ts` pins it.

## Open items

| Item | Who |
|---|---|
| S23 rows U1 to U7 and the Q29 verdict (then Claude rewords Q29: two cards, draw of 8, and marks #30 ready) | Joshua |
| Q27 (beach wide night) and W15 to W18 on the S23 | Joshua |
| H8 (a 7-day-old lobby, from about 10 Dec), Q10, Q12, Q16, T1 to T6 | Joshua |
| Later: profile page brainstorm; 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |
| Unreachable `honestCall` guard in `card-effects.ts` | Claude, only if Joshua asks |
| Cleaning up `backup/*` branches | Joshua |

## Already settled (do not re-ask)

- Off-turn under a stack, the action bar shows the normal greyed Draw and Pass (not a hidden bar). The `+N` stack badge stays (D163).
- The result card shows the winner and a win tally per seated player for this room across rematches; cards left go from the screen. Games with no winner count for nobody. Tally comes from the `results` rows, no new storage (D162).
- Unmaiya?'s name is 10.5 with a pill 18 high and side padding 14 (option A); 11 touches the corner symbol and 12 runs into it (D164, Q32).
- A42 lives on a branch stacked on #30. The Thirumbu rename moves from A42 to A43.
- Build A42 natively in a fresh session (no subagents).
- The server-test log blocks are expected and documented; leave them.
- The name is Unmaiya?; two copies (deck 118); an honest Neraiya costs the caller 4 + 4; no hill figure until Part 3 (Q30); the reverse card becomes Thirumbu (Q31).
- PRs are rebase-merged, one commit per part.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words ("Unmaiya?", "Kallam!", "Sathyam!") only in `apps/web/src/content/words.ts`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- Local branches `backup/*` are kept on purpose.

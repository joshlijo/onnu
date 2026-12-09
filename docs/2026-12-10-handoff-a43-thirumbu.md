# Handoff: A37 to A42 are on main, A43 (Thirumbu rename) is next (10 Dec 2026)

This note replaces `docs/2026-12-09-handoff-a42-table-polish.md`.

## Bottom line

- Unmaiya? (A37 to A41) and the table polish (A42) are merged into `main` and deployed; S23 rows U1 to U7 and R1 to R4 passed, and Q29 is answered ("feels right").
- Nothing is open on a branch. The next piece of work is A43, renaming the reverse card from Venda to Thirumbu (Q31), as a spec amendment and plan on its own branch.
- No A43 design exists yet. Joshua paused before the first MCQ.

## Read first

1. `docs/2026-11-27-onnu-design.md`: A41 row and Q31 (the rename revises D3, D19, D33, D51 and D109 in place), plus the amendment rules.
2. `docs/2026-12-10-handoff-a43-thirumbu.md`: this note.
3. `apps/web/src/content/words.ts`: where card names live (D51); no personal word goes anywhere else.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.
5. The `decision-spec` skill (spec with numbered decisions before any code).

## State

| Item | Value |
|---|---|
| `origin/main` | `1e296c7` (A37 to A42 all in) |
| Local branch | `feat/a42-table-polish`, merged; local `main` is behind origin |
| Open PRs | none |
| CI | #30 green (`2be0326`), #31 green on `78d3d31` (run 48378892127) |
| Deployed | Joshua deployed `84d71d8b` (A42 code); `main` differs from it only in docs |
| Uncommitted | this note |

## Done

| What | Sha on main |
|---|---|
| #30 Unmaiya? (A37 to A41), U1 to U7 pass, Q29 answered | `5825088` |
| A42 spec | `d189e84` |
| D163: Take N only for the player who must take | `0de977f` |
| D162: `RoomFrame.wins`, `readWins`, win tally on the result card | `84a5ae1` |
| D164: Unmaiya?'s name at 10.5, own pill width | `f21ceee` |
| Checklist rows R1 to R4, then R1 to R4 pass | `cf10270`, `1e296c7` |

Evidence: `pnpm check` exit 0 (rules 496, server 269, web 595 tests) and `pnpm e2e` 1 passed before the commits.

## Next

1. Safety first: backup branch and patch of local `main`, then `git fetch` and fast-forward or rebase with autostash to `origin/main`.
2. A43: cut `feat/a43-thirumbu` off `origin/main`. Use `decision-spec`: ask the scope and naming calls as MCQs (does "Thirumbu" go in `words.ts` only? which D-numbers are revised? any card-art or label change?). Then write the plan and stop for Joshua's yes before code.
3. Build only after Joshua approves the spec and plan.

## Open items

| Item | Who |
|---|---|
| Q27 and W15 to W18 (S23, from PR #28) | Joshua |
| H8 (a 7-day-old lobby, from about 10 Dec 2026), Q10, Q12, Q16, T1 to T6 | Joshua |
| Delete the merged remote branches `feat/a37-unmaiya` and `feat/a42-table-polish`, and the `backup/*` branches | Joshua |
| Later: profile page brainstorm; 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |
| Split `apps/server/src/room-store.ts` (203 lines, over the ~200 guide) | Joshua decides when |
| Unreachable `honestCall` guard in `card-effects.ts` | Claude, only if Joshua asks |

## Already settled (do not re-ask)

- The name is Unmaiya?; two copies (deck 118); an honest Neraiya costs the caller 4 + 4 = 8; as your only card with no stack facing you it goes out as a plain wild (A40).
- Q29: the numbers feel right; `NERAIYA_DRAW` and `UNMAIYA_EXTRA_DRAW` stay at 4.
- No hill figure for Unmaiya? until Part 3 (Q30).
- The reverse card becomes Thirumbu, later, as its own amendment (A43) and pull request (A41, Q31).
- Off-turn under a stack the bar shows a greyed Draw and Pass, with the `+N` badge (D163). The result card shows winner and a per-room win tally, no cards left (D162). Unmaiya?'s name is 10.5, pill 18, padding 14 (D164).
- The three server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`; Joshua force-pushes.
- A force push plus retarget may start no CI run: close and reopen the PR, then check the run's head sha.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/words.ts`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- Local branches `backup/*` are kept on purpose.

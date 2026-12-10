# Handoff: A37 to A44 are on main, the profile page and Home redesign are next (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a43-thirumbu.md`.

## Bottom line

- Unmaiya? (A37 to A41), the table polish (A42), the Thirumbu rename (A43) and the `room-store.ts` split (A44) are merged and deployed (A44 needs no deploy). Nothing is in flight.
- Next is a brainstorm and spec for two things in a new session: a profile page, and a redesign of Home. No design exists yet for either.
- One docs commit, `73ba3c1` (S23 rows W15 to W18 and T1 to T6 pass, Q14 and Q27 answered), is on a local branch and not pushed.

## Read first

1. `docs/2026-11-27-onnu-design.md`: the amendment table (last row A44), D47 (URLs), D88 to D92 (Home and "Your games"), D130 (Home rows show no place picture), D72 (the pings button), and the open questions table.
2. `docs/2026-12-03-onnu-plan-a21-home-front-door.md`: how Home is built today.
3. `apps/web/src/content/words.ts`: personal words live only here.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.
5. The `superpowers:brainstorming` and `decision-spec` skills. Draw every look option as a mockup before its MCQ.

## State

| Item | Value |
|---|---|
| `origin/main` | `d34afaf` (A44 evidence); local `main` matches it |
| Current branch | `docs/s23-rows-w-t-q27`, one commit ahead of `main` (`73ba3c1`), not pushed |
| Open PRs | none |
| CI | green on PR #32 (`11ce741`) and PR #33 (`c73123c`) |
| Deployed | A43 deployed by Joshua (Thirumbu seen on the S23); A44 is a pure refactor |
| Backups | `backup/*` local branches kept on purpose, newest `backup/main-before-sync-a44` |
| Remote branches | only `main` |

## Done

| What | Sha on main |
|---|---|
| A43 spec and plan | `1562362` |
| A43 rename, venda to thirumbu (D165) | `90432a1` |
| D165 evidence, Thirumbu on the S23 | `756d39f` |
| A44 spec and plan | `c4e5667` |
| A44 member queries moved out of `room-store.ts` (D166), 178 lines | `ee36967` |
| D166 evidence and handoff update | `d34afaf` |
| S23 rows W15 to W18, T1 to T6 pass; Q14 and Q27 answered (not on main yet) | `73ba3c1` |

Evidence: `pnpm check` exit 0 (rules 496, server 269, web 595 tests) before each commit; `pnpm e2e` 1 passed for A43.

## Next

1. Safety: if `73ba3c1` is not on `origin/main` yet, ask Joshua to push it (PR or straight to `main`, his call), then back up local `main` (branch plus patch) and fast-forward it.
2. Cut a branch off `origin/main`. Use `superpowers:brainstorming`, then `decision-spec`: a spec and plan for the profile page and for the Home redesign, with each scope call as an MCQ and every look choice drawn as mockups first. Take the next amendment number (A45) and decision numbers from D167.
3. Open scope questions for the first MCQs: do the profile page and the Home redesign share one amendment or two? What does a profile hold (name, avatar, wins, pings)? What stays on Home (New room, "Your games", the pings button)? Where do links to the profile sit (D86's corner menu)?
4. Stop for Joshua's yes before any code.

## Open items

| Item | Who |
|---|---|
| H8 (needs a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q16 (play games; is the unarmed-player race still a problem) | Joshua |
| Q10 (keep the push line) and Q12 (no leaving rooms for now): recorded answers, confirm or reopen | Joshua |
| Push `73ba3c1` | Joshua |
| Delete the old local branches (merged `feat/a37-unmaiya`, `feat/a42-table-polish`, `feat/a43-thirumbu`, `docs/a43-evidence` and others) and `backup/*` if wanted | Joshua |
| Later: 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |
| Unreachable `honestCall` guard in `card-effects.ts` | Claude, only if Joshua asks |

## Already settled (do not re-ask)

- The reverse card is Thirumbu: kind id `thirumbu`, name in `POWER_NAME`, no migration, art unchanged (A43, D165).
- The member queries live in `room-store-members.ts`; `RoomStore` keeps its public methods (A44, D166).
- Unmaiya?: two copies (deck 118), an honest Neraiya costs the caller 4 + 4 = 8, plain wild as your only card with no stack facing you (A40); Q29 "feels right"; no hill figure until Part 3 (Q30).
- Q14 answered yes (the fan keeps playable cards tappable at 25 cards); Q27 answered, the moon shows.
- Off-turn under a stack the bar shows a greyed Draw and Pass with the `+N` badge (D163); the result card shows winner and a per-room win tally (D162); Unmaiya?'s name is 10.5 (D164).
- The three server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`; Joshua force-pushes.
- A force push plus retarget may start no CI run: close and reopen the PR, then check the run's head sha.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/words.ts`; never read the WhatsApp export in `~/Downloads`. Nothing is sent to her device before reveal day.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- Local branches `backup/*` are kept on purpose.

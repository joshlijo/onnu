# Handoff: A45 and A46 are specified and planned, build the card fixes next (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-profile-home.md`.

## Bottom line

- The brainstorm for the profile page and the new Home is done. A45 (Home and profile, three parts) and A46 (card art fixes) are approved specs, each with a plan. No code has changed.
- Build A46 first: it is small, web art only, and Joshua asked for it after zooming in on the cards.
- Then A45 Part 1. Parts 2 and 3 get their own plans after Part 1 ships.

## Read first

1. `docs/2026-12-10-onnu-plan-a46-cards.md`: the plan to execute.
2. `docs/2026-11-27-onnu-design.md`: A46 (D182 to D186), then A45 (D167 to D181).
3. `docs/mockups/cards/tidy-final.html`: the approved cards. Open its source for exact SVG.
4. `docs/2026-12-10-onnu-plan-a45-part1-home.md`: the plan after that; mockups in `docs/mockups/home/`.
5. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| `main` before this docs commit | `d47b19b` (PR #34, CI green: `check`, `e2e`) |
| This docs commit | branch `docs/a45-profile-home`, to be rebase-merged once CI is green; check `git log origin/main` |
| Code | unchanged since A44 |
| Deployed | A43 (by Joshua); nothing newer to deploy |
| Backups | `backup/*` local branches kept on purpose, newest `backup/main-before-a45` (patch in `.git/patches/`) |

## Done

| What | Sha or place |
|---|---|
| S23 rows W15 to W18, T1 to T6 pass; Q14, Q27 answered | `d47b19b` |
| A45 spec (D167 to D181), A46 spec (D182 to D186), both approved | this docs commit |
| Plans for A46 and A45 Part 1 | this docs commit |
| Mockups for Home, profile and the cards | this docs commit |

## Next

1. Back up local `main` (branch plus patch), fast-forward it, cut `feat/a46-card-tidy` off `origin/main`.
2. Ask Joshua how to execute (inline with one reviewer at the end is Claude's recommendation).
3. A46 plan, Task 1, Step 1: the failing test for the one name box in `apps/web/test/card.test.tsx`.
4. Show Joshua the eight real cards on screen before asking to commit.

## Open items

| Item | Who |
|---|---|
| Q33: does the welcome link survive the iPhone add-to-home-screen path (after Part 2) | Joshua |
| Q34: does Home hold its frame rate on the S23 with the scene behind it (after Part 1) | Joshua |
| H8 (needs a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q16 (is the unarmed-player race still a problem) | Joshua |
| Q10 (keep the push line), Q12 (no leaving rooms for now): confirm or reopen | Joshua |
| Delete old local branches and `backup/*` if wanted | Joshua |
| Later: 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |

## Already settled (do not re-ask)

Cards (A46):

- Same name box and 10.5 name on every power card; the box sits halfway between the "bit more" and "as far as it goes" steps.
- Corner symbols are evened by what they paint; Rainbow da's mark is a tiny rainbow; Thirumbu's corner arrows have full heads.
- Rainbow da: two happy clouds and a small sun off to the top right. Turned down: a character holding the rainbow, one big cloud, a taller arch, moved down, bigger, raindrops, a centred sun.
- Thirumbu has solid arrowheads; Addi venuma a bold U-turn; Unmaiya?'s wall is shorter. Poda and Kovam are not nudged.

Home and profile (A45):

- Home is today's place with a games sheet; on a laptop the sheet is a right-hand panel.
- The profile is four tiles (Score, A note, Card album, How to play) over a settings list; a tile is hidden until its part ships; it has its own addresses under `/me`.
- A pings strip stays on Home until pings are on.
- Her note comes from a one-use link made by a command with a Worker secret plus a link code; a sealed envelope, then the letter; Joshua is the room's host.
- Each of the two names the other; the profile shows what your partner calls you.
- Scores: ask each room, all time plus streak, one card per group, counting from reveal day (everything before then).
- The album shows all eight cards; editing your name or avatar changes it everywhere.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking, and measure that nothing touches: Joshua zooms in.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`. Nothing is sent to her device before reveal day.
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`. A force push plus retarget may start no CI run: close and reopen the PR.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- The three server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).

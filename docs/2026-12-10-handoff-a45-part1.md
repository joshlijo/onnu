# Handoff: A46 is merged, build A45 Part 1 (Home and profile) next (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a46-cards.md`.

## Bottom line

- A46, the card fixes, is built, reviewed and on `main` (PR #36). It is not deployed yet.
- Next is A45 Part 1: the new Home and the profile. It is web only, with an approved spec and plan, and no code yet.
- Parts 2 and 3 of A45 get their own plans after Part 1 ships.

## Read first

1. `docs/2026-12-10-onnu-plan-a45-part1-home.md`: the plan to execute (8 tasks).
2. `docs/2026-11-27-onnu-design.md`: amendment A45, Part 1 is D167 to D173.
3. `docs/mockups/home/`: `home-looks.html` (A), `home-laptop.html` (L1), `profile-layouts.html` (3), `inner-screens.html`.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `main`, level with `origin/main` at `2979e25` |
| Uncommitted | this handoff file only (untracked) |
| PRs | none open |
| CI on `main` | green (run 48486039624) |
| Deployed | A43 (by Joshua). A46 is waiting for a deploy |
| Backups | `backup/*` local branches kept on purpose, newest `backup/main-before-a46-merge` (patch in `.git/patches/`) |
| Merged branch | `feat/a46-card-tidy` kept |

## Done

| What | Sha or place |
|---|---|
| A45 and A46 specs, plans and mockups | `b0e52d3` (PR #35) |
| A46: one name box, even corner symbols, new Rainbow da, fixed Thirumbu, Addi venuma and Unmaiya? (D182 to D185) | `2979e25` (PR #36) |
| A46 checks: `pnpm check`, `pnpm e2e`, one fresh reviewer (no critical or important findings), eight real cards shown to Joshua | before the commit |
| Phone rows CT1 and CT2 added, not yet run | `docs/2026-11-27-onnu-phone-checklist.md` |

## Next

1. Back up local `main` (branch plus patch), fetch, cut `feat/a45-home-profile` off `origin/main`.
2. Ask Joshua how to execute (inline with one reviewer at the end is Claude's recommendation; he chose it for A46).
3. A45 Part 1 plan, Task 1 "Routes and going back (D171)", Step 1: the failing tests in `apps/web/test/route.test.ts`.

## Open items

| Item | Who |
|---|---|
| Deploy A46, then phone rows CT1 and CT2 on the S23 | Joshua |
| This handoff file is not committed | Joshua decides when |
| Q34: does Home hold its frame rate on the S23 with the scene behind it (after Part 1) | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path (after Part 2) | Joshua |
| H8 (needs a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q16 (is the unarmed-player race still a problem) | Joshua |
| Q10 (keep the push line), Q12 (no leaving rooms for now): confirm or reopen | Joshua |
| A46 review minors left unfixed: the Addi venuma special case appears twice in `corner-symbol.tsx`; the "7 in from the corner" test sits under the D182 group; the line-weight test samples 3 of 7 symbols | Joshua decides if ever |
| Delete old local branches and `backup/*` if wanted | Joshua |
| Later: 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |

## Already settled (do not re-ask)

Home and profile (A45):

- Home is today's place with a games sheet; on a laptop the sheet is a right-hand panel.
- The profile is four tiles (Score, A note, Card album, How to play) over a settings list; a tile is hidden until its part ships, so Part 1 shows only Card album and How to play. It has its own addresses under `/me`.
- A pings strip stays on Home until pings are on.
- Her note comes from a one-use link made by a command with a Worker secret plus a link code; a sealed envelope, then the letter; Joshua is the room's host.
- Each of the two names the other; the profile shows what your partner calls you.
- Scores: ask each room, all time plus streak, one card per group, counting from reveal day (everything before then).
- The album shows all eight cards; editing your name or avatar changes it everywhere.

Cards (A46): shipped as in `docs/mockups/cards/tidy-final.html`. Do not redraw them.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking, and measure that nothing touches: Joshua zooms in.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`. Nothing is sent to her device before reveal day.
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`. A force push plus retarget may start no CI run: close and reopen the PR.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`. This applies to this handoff file while it is uncommitted.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- The three server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).

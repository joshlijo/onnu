# Handoff: A45 Part 1 is merged, plan A45 Part 2 next (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a45-part1.md`.

## Bottom line

- A45 Part 1 (new Home and profile) plus A47 (Joshua's changes after seeing it) is on `main` (PR #37).
- It is not deployed, and neither is A46. One deploy ships both.
- Next is A45 Part 2: the welcome link, her note, pet names and editing you. It has an approved spec and no plan or code yet.

## Read first

1. `docs/2026-11-27-onnu-design.md`: amendment A45, Part 2 is D174 to D178 (check the section for anything else marked Part 2); A47 is D187 to D191.
2. `docs/mockups/home/`: `note-screen.html` (the envelope and letter), `inner-screens.html` (Edit), `profile-layouts.html` (3).
3. `docs/2026-12-10-onnu-plan-a45-part1-home.md`: how Part 1 was planned and what A47 added.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `main`, level with `origin/main` at `2246567` |
| Uncommitted | this handoff file only (untracked) |
| PRs | none open |
| CI on `main` | green (run 48491956129) |
| Deployed | A43 (by Joshua). A46 and A45 Part 1 are waiting for a deploy |
| Backups | `backup/*` local branches kept on purpose, newest `backup/main-before-a45-part1-merge` (patch in `.git/patches/`) |
| Merged branch | `feat/a45-home-profile` kept |

## Done

| What | Sha |
|---|---|
| Home as today's place, laptop side panel, `/me` profile with Card album and How to play (D167 to D173) | `2246567` |
| A47: phone Home shows the next game plus "All N games", `/games` page, "notifications" wording, install row, `/me/link` (D187 to D191) | `2246567` |
| Fixes from two reviews: double tap on Back, install steps staying open after Back, install row double tap and row after install | `2246567` |
| Checks: `pnpm check` (rules 496, server 269, web 643) and `pnpm e2e`, before the commit and in CI | PR #37 |
| Phone rows HP1 to HP7 added, not yet run | `docs/2026-11-27-onnu-phone-checklist.md` |

The last two install-row fixes have tests but were not re-reviewed.

## Next

1. Ask Joshua whether A46 and Part 1 are deployed and the phone rows run. Fix anything that failed first.
2. Back up local `main` (branch plus patch), fetch, and cut a branch for Part 2 from `origin/main`.
3. Write the Part 2 plan with `superpowers:writing-plans` from D174 to D178: `docs/YYYY-MM-DD-onnu-plan-a45-part2-note.md`. First step: read those decisions against the server code (`apps/server/src`), because Part 2 touches the server, a new Worker secret (`WELCOME_KEY`) and the protocol, and list any conflicts before the tasks.
4. Get the plan approved, then ask how to execute.

## Open items

| Item | Who |
|---|---|
| Deploy, then phone rows CT1, CT2 and HP1 to HP7 on the S23 (HP1 answers Q34, Home's frame rate) | Joshua |
| `wrangler secret put WELCOME_KEY`, when Part 2 is built | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path (after Part 2) | Joshua |
| Redesign the avatars, in its own session | Joshua decides when |
| This handoff file is not committed | Joshua decides when |
| H8 (needs a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q16 (is the unarmed-player race still a problem) | Joshua |
| Q10 (keep the push line), Q12 (no leaving rooms for now): confirm or reopen | Joshua |
| Part 1 minors left unfixed: focus does not move to the new heading on a screen change; a profile page opened directly has no Home behind it for Android's Back; after a reload and a browser Forward the on-screen Back can stop responding; no test with 20 games or for loading, error and empty in the short list; the visually-hidden CSS rule is copied into `profile.css` | Joshua decides if ever |
| A46 review minors: the Addi venuma special case appears twice in `corner-symbol.tsx`; one test sits under the wrong group; the line-weight test samples 3 of 7 symbols | Joshua decides if ever |
| Delete old local branches and `backup/*` if wanted | Joshua |
| Later: 4 to 6 player 360 px phone table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list | Joshua decides when |

## Already settled (do not re-ask)

Part 2 (A45):

- Her note comes from a one-use link made by a command with a Worker secret plus a link code; a sealed envelope, then the letter; Joshua is the room's host.
- Each of the two names the other; the profile shows what your partner calls you.
- Editing your name or avatar changes it everywhere.
- The "A note" tile shows only to the player who opened the welcome link.

Part 3 (scores): ask each room, all time plus streak, one card per group, counting from reveal day (everything before then).

Home and profile as shipped:

- Phone Home shows one game and "All 20 games · 6 more your turn" (both games when there are two); the laptop panel lists all.
- All games is its own page at `/games`.
- On screen the word is "notifications"; code names keep "pings".
- The install row opens the browser's box, or "Install Onnu" steps; iPhone keeps the Safari steps.
- A tile is hidden until its part ships.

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

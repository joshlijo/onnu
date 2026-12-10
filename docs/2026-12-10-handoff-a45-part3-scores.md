# Handoff: A49 is live; next is scores, A45 Part 3 (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a49-build.md`.

## Bottom line

- A49 is built, merged, deployed and passed all its phone rows. Joshua says the new Kovam and four Unmaiya? feel right.
- `main` is green. No PR is open. The only uncommitted file is this note.
- Next: write the plan for scores (D179 to D181), get it approved, then build.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, "Part 3: scores" (D179 to D181) under A45, and D37 and D162.
3. `docs/mockups/home/inner-screens.html` (the Score screen).
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `main`, at `1d40421` |
| PRs | none open |
| CI on `main` | green (run 48523858336) |
| Deployed | A49, by Joshua on 10 Dec. Nothing merged since changes product code |
| Backups | `backup/main-before-a49-merge`, `backup/main-before-flaky-fix`, `backup/main-before-a49-phone-docs` |

## Done this session

| What | Where |
|---|---|
| A49: forced cards wait for Take or show a pop-up, Kovam is a wild that throws one card, four Unmaiya? | PR #39: `5233188`, `5f14ca3`, `bbfd06c`, `111732b` |
| Review fixes inside it: an OK is sent only to its reader; a Kovam drawn before the deploy can still be played | in `bbfd06c` |
| Intermittent web tests fixed (effects not yet run, a fixed expiry date, one slow test); 20 clean runs | PR #40: `3f6c90c` |
| Phone rows F1 to F9 passed, Q37 answered | PR #41: `1d40421` |

## Next

1. Scores, A45 Part 3. There is no plan yet. First step: read D179 to D181 against the current Room results table and Directory, then write the plan with `superpowers:writing-plans` on a new branch, asking any open point by MCQ.
2. Things the plan must cover, from the spec: `GET /api/score` asks every room you are in (D180); only games with a winner count; after the welcome link is used, only later games count; one failed room fails the request with `try_again`; three fun stats need Room schema version 3 (D181).
3. Ask how to execute once the plan is approved.

## Open items

| Item | Who |
|---|---|
| Commit this handoff note | Joshua decides when |
| Phone rows WL4 (reworded) and WL5 | Joshua |
| H8 (a lobby 7 days old, about 17 Dec 2026), Q16, Q10, Q12 | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up so the coffee shows (parked) | Joshua, when he wants it |
| Redesign the avatars, in its own session | Joshua decides when |
| A49 review minors: a thrown card flies from the deck; cards fly in under the pop-up's shade; "three cards means a throw" is written in three places; `NoticeCard` passes `KovamFace` a tint it no longer reads | Joshua decides when |
| Later: Part 2 review minors (PR #38); profile scrolls at 360 px; 4 to 6 player 360 px table too tall; lost push subscription; Chrome's "Tap to copy the URL" notification; A28 watch-list; old local and `backup/*` branches | Joshua decides when |

## Already settled (do not re-ask)

- Scores: ask each room, all time plus streak, one card per set of players, counting from reveal day. No week or month.
- The wild Kovam (throws one) and four Unmaiya? feel right (Q37, 10 Dec).
- The forced-card pop-up reads "You got caught!" / "You picked up 4 cards" and its two siblings; the Kovam card has a red face (Q36).
- Pet names win over renames. No draw-until-playable. Phone table layout: not now.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking, and measure that nothing touches: Joshua zooms in.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`. Nothing is sent to her device before reveal day.
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`. A force push plus retarget may start no CI run: close and reopen the PR.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name `.env*` or `.dev.vars*` files are blocked by a hook; key names only.
- The five server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).
- A web test that reaches a timer must not use a fixed expiry date. Any new pop-up must be answered in `apps/web/e2e/play-turn.ts`.

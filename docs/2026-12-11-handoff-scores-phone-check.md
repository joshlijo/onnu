# Handoff: scores are on main; next is the deploy and phone check (11 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a45-part3-scores.md`.

## Bottom line

- Scores (A45 Part 3, A50) are built, reviewed, merged and pushed. `main` is green.
- The deploy is not yet confirmed. Joshua runs it. Do not roll back afterwards: fix forward.
- Next: phone rows SC1 to SC7, then record the results.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-phone-checklist.md`, "Scores (A45 Part 3 and A50)".
3. `docs/2026-11-27-onnu-design.md`, D179 to D181 and "Scores, settled (A50)" (D212 to D218).
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `main`, at `bdf5419`, same as `origin/main` |
| PRs | none open. Scores went straight to `main` |
| CI on `main` | green (run 48545116547) |
| Deployed | A49 (10 Dec). Scores: not confirmed |
| Backup | `backup/main-before-a45-part3-merge` |
| Uncommitted | this note only |

## Done

| What | Commit |
|---|---|
| Spec A50 (D212 to D218), plan and mockups | `9dca9e9` |
| The rules engine counts biggest stack, most drawn and times caught | `4d4dcd6` |
| `GET /api/score`; results keep the tallies (Room schema 3) | `3433c01` |
| The Score screen at `/me/score` and the Score tile on the profile | `1baf147` |
| End-to-end score check and phone rows SC1 to SC7 | `3425f4c` |
| Review fix: the tally column is added only if missing, so a rollback and redeploy cannot stop a room loading | `bdf5419` |

At `bdf5419`: `pnpm check` passed (rules 578, server 346, web 762). `pnpm e2e` passed at `3425f4c`; the one commit after it touches only the room migration and its test.

## Next

1. Ask Joshua whether scores are deployed. If not, Joshua deploys.
2. Joshua runs SC1 to SC7 with the phone and laptop. SC6 needs a game that was left open from before the deploy.
3. Tick the rows in the checklist with the date and devices, on a docs branch. Commit only when Joshua says yes.
4. A failed row: reproduce it with a failing test first, then fix.

## Open items

| Item | Who |
|---|---|
| Deploy scores, then SC1 to SC7 | Joshua |
| Commit this handoff note | Joshua decides when |
| Phone rows WL4 (reworded) and WL5 | Joshua |
| H8 (a lobby 7 days old, about 17 Dec 2026), Q16, Q10, Q12 | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch after the deploy |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up so the coffee shows (parked) | Joshua, when wanted |
| Redesign the avatars, in its own session | Joshua decides when |
| Scores review minors: a very long two-player score does not shrink (127 : 105 fits at 360 px); a screen reader skips the numbers on the Score tile; a member missing from the newest room would show a blank name; two draws in one winning move would count apart | Joshua decides when |
| A49 review minors: a thrown card flies from the deck; cards fly in under the pop-up's shade; "three cards means a throw" is written in three places; `NoticeCard` passes `KovamFace` a tint it no longer reads | Joshua decides when |
| Later: Part 2 review minors (PR #38); profile scrolls at 360 px; 4 to 6 player 360 px table too tall; lost push subscription; Chrome's "Tap to copy the URL" notification; A28 watch-list; old local and `backup/*` branches | Joshua decides when |

## Already settled (do not re-ask)

- Score asks every dealt room, with no limit; any room failing means "try again" (D212).
- Fun stats count the top card's games. A stack is a Konjo or Neraiya pile, credited to whoever put the last card on it. The rules engine counts them (D213, D214).
- Two players: "You vs <name>" and the score. Three or more: a league table (D215).
- Tile: "7:5" with the name; for a group, your wins; with no games, two avatars and "No games yet"; while loading, "See who's winning" (D216).
- Empty page: "Finish a game and the score shows up here." The year shows on the date only for past years (D217).
- The wild Kovam (throws one) and four Unmaiya? feel right (Q37).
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
- The six server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).
- A web test that reaches a timer must not use a fixed expiry date. Any new pop-up must be answered in `apps/web/e2e/play-turn.ts`.

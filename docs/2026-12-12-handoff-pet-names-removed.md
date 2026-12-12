# Handoff: scores checked, pet names removed, all deployed (12 Dec 2026)

This note replaces `docs/2026-12-11-handoff-scores-phone-check.md`.

## Bottom line

- Scores are live and phone-checked. Pet names are gone: each player has one profile name.
- `main` is green, pushed and deployed. Nothing is half built.
- WL5 passed on 12 Dec 2026. Open: the avatar redesign and some waiting rows.

## Read first

1. This note.
2. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.
3. `docs/2026-11-27-onnu-design.md`, D219 to D223 ("No pet names (A52)").
4. `docs/2026-11-27-onnu-phone-checklist.md`, rows WL1 to WL6 and SC1 to SC7.

## State

| Item | Value |
|---|---|
| Branch | `main`, at `7a72c8e`, same as `origin/main` |
| PRs | none open. Today's commits went straight to `main` |
| CI on `main` | green (run 48988648126) |
| Deployed | yes, up to `7a72c8e` |
| Rollback | do not. Directory schema 6 dropped the pet name columns, and older builds cannot read games saved with score tallies. Fix forward |
| Uncommitted | nothing; this note went in with the WL5 row |

## Done

| What | Commit |
|---|---|
| Profile line "X calls you Y" removed (A51, D219) | `aff3892` |
| Scores phone rows: SC1 to SC5 and SC7 pass; SC6 not run | `cb4f869` |
| Pet names removed everywhere, Directory schema 6 (A52, D220 to D223) | `16a8973` |
| Phone row WL6 passes | `1872a70` |
| Old-app pet name fields removed (D222) | `7a72c8e` |

At `7a72c8e`: `pnpm check` passed (rules 578, server 337, web 750). `pnpm e2e` passed on the same code before an unused test import was removed.

## Next

No plan task is in progress. Ask Joshua what to do first, as a multiple-choice question.

- **Avatar redesign**, in its own session (memory `project-avatar-redesign.md`).

## Open items

| Item | Who |
|---|---|
| H8 (a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up so the coffee shows (parked) | Joshua, when wanted |
| Scores review minors: a very long two-player score does not shrink; a screen reader skips the numbers on the Score tile; a member missing from the newest room would show a blank name; two draws in one winning move would count apart | Joshua decides when |
| A49 review minors: a thrown card flies from the deck; cards fly in under the pop-up's shade; "three cards means a throw" is written in three places; `NoticeCard` passes `KovamFace` a tint it no longer reads | Joshua decides when |
| Later: Part 2 review minors (PR #38); profile scrolls at 360 px; 4 to 6 player 360 px table too tall; lost push subscription; Chrome's "Tap to copy the URL" notification; A28 watch-list; old local and `backup/*` branches | Joshua decides when |

## Already settled (do not re-ask)

- Q10, Q12 and Q16 (12 Dec 2026): the push log line stays; no leaving or hiding rooms for now; no catch grace period.
- No pet names anywhere. The columns are dropped and the old app's fields are gone (D220 to D222).
- The server still sends `turnId` and member ids in "Your games"; they are harmless.
- The profile shows one name, yours (D219).
- Score asks every dealt room, with no limit; any room failing means "try again" (D212).
- Fun stats count the top card's games; the rules engine counts them (D213, D214).
- Two players: "You vs <name>" and the score. Three or more: a league table (D215). Tile states as D216, page words as D217.
- The wild Kovam (throws one) and four Unmaiya? feel right (Q37).
- No draw-until-playable. Phone table layout: not now.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking, and measure that nothing touches: Joshua zooms in.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- A task is done only when `pnpm check` output is shown. Never say "should work".
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`. Nothing is sent to her device before reveal day.
- PRs are rebase-merged, one commit per part. After a rebase-merge of a stacked parent, replay the child with `git rebase --onto origin/main <old parent head>`. A force push plus retarget may start no CI run: close and reopen the PR.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Shell commands that name env or dev-vars files are blocked by a hook; key names only.
- The six server-test "uncaught exception" blocks are expected (`.claude/rules/tests.md`).
- A web test that reaches a timer must not use a fixed expiry date. Any new pop-up must be answered in `apps/web/e2e/play-turn.ts`.
- To check a deploy without credentials, use read-only GETs: a new route answers 401, not 404, or search the live JS bundle.

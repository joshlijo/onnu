# Handoff: review fixes live, nothing half built (12 Dec 2026)

This note replaces `docs/2026-12-12-handoff-pet-names-removed.md`.

## Bottom line

- The review fixes (A53) are live and phone-checked. WL5 passes.
- `main` is green, pushed and deployed. Nothing is half built.
- Open: the avatar redesign, two 360 px layouts, a few older leftovers, H8 and Q33.

## Read first

1. This note.
2. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.
3. `docs/2026-11-27-onnu-design.md`, D224 to D227 ("Review minors (A53)").
4. `docs/2026-11-27-onnu-phone-checklist.md`, rows RM1 to RM3 and H8.

## State

| Item | Value |
|---|---|
| Branch | `main`, at `a311c76`, same as `origin/main` |
| PRs | none open. Today's commits went straight to `main` |
| CI on `main` | green (run 48991662929) |
| Deployed | yes, code up to `d32f897` (`a311c76` is docs only) |
| Rollback | do not. Directory schema 6 dropped the pet name columns, and older builds cannot read games saved with score tallies. Fix forward |
| Uncommitted | this note only |

## Done

| What | Commit |
|---|---|
| Phone row WL5 passes | `66c3b9e` |
| Q10 and Q12 confirmed, Q16 closed | `75f75d7` |
| Review fixes, A53: the notice waits for its cards, a thrown card flies from the thrower, Score numbers spoken and a long pair score smaller | `d32f897` |
| Phone rows RM1 to RM3 pass | `a311c76` |

On the A53 code: `pnpm check` passed (rules 578, server 337, web 759) and `pnpm e2e` passed (1 of 1).

## Next

No plan task is in progress. Ask Joshua what to do first, as a multiple-choice question.

- **Avatar redesign**, in its own session (memory `project-avatar-redesign.md`). First step: brainstorm with mockups.
- **360 px layouts:** the profile scrolls to reach settings, and the 4 to 6 player table is too tall. First step: measure both, then mockups.

## Open items

| Item | Who |
|---|---|
| H8: from about 17 Dec 2026, a lobby nobody started for 7 days is no longer listed, and its link still opens it | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up so the coffee shows (parked) | Joshua, when wanted |
| Older leftovers: Part 2 review minors (PR #38), A28 draw-row watch-list, old `backup/*` and merged branches | Joshua decides when |

## Already settled (do not re-ask)

- Q10, Q12 and Q16: the push log line stays; no leaving or hiding rooms for now; no catch grace period.
- Closed with no change (D227): a blank name for a missing member, two draws in one winning move, a lost push subscription, Chrome's "Tap to copy the URL" notification.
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
- To check a deploy without credentials, use read-only GETs: a new route answers 401, not 404, or search the live JS or CSS bundle.

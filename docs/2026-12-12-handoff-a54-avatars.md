# Handoff: new avatars designed and planned, no code yet (12 Dec 2026)

This note replaces `docs/2026-12-12-handoff-review-minors.md`.

## Bottom line

- The avatar redesign (A54, D228–D236) is approved by Joshua and planned in eight tasks. No code is written.
- Next is Task 1 of the plan, on branch `feat/a54-avatars`.
- Nothing changed in what is deployed.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, "New avatars (A54)", then Q39 and Q40.
3. `docs/2026-12-12-onnu-plan-a54-avatars.md`.
4. The pictures in `docs/mockups/avatars/` (`lineup.png`, `moods.png`, `own-seat.png`, `lobby.png`); `art.js` holds the coordinates to port.

## State

| Item | Value |
|---|---|
| Branch | `feat/a54-avatars`, cut from `main` at `a311c76`, not pushed |
| Commits on it | one docs commit (this note, the spec change, the plan, the mockups, the earlier handoff note) |
| PRs | none open |
| CI | `main` was green (run 48991662929). Nothing run on this branch |
| Deployed | unchanged: code up to `d32f897` |

## Done

| What | Where |
|---|---|
| Brainstorm with mockups; every look choice made by Joshua | spec A54 |
| Spec amendment A54 approved | D228–D236 |
| Plan written | 3 parts, Tasks 1 to 8 |

## Next

Task 1 (`avatars/outline.ts`): write `apps/web/test/outline.test.ts` from the plan and see it fail.

Joshua chose: a new session builds the tasks itself (`superpowers:executing-plans`, no agent per task), then one fresh reviewer checks the whole branch at the end.

## Open items

| Item | Who |
|---|---|
| Q39: do the hand-cut paths look close enough to the mockups (grain) | Joshua, Task 3 |
| Q40: does your own character fit at 360 px, on a laptop and with a full table | Claude measures in Task 7; Joshua decides if it does not |
| H8: from about 17 Dec 2026, a 7-day-old lobby is no longer listed and its link still opens it | Joshua |
| Q33: welcome link on the iPhone home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up (parked) | Joshua |
| 360 px: profile scrolls to reach settings; 4 to 6 player table too tall | Joshua, when wanted |
| Older leftovers: Part 2 review minors (PR #38), A28 draw-row watch-list, old `backup/*` and merged branches | Joshua decides when |
| Seen while drawing mockups: React warns of duplicate keys (`1014.6`) in one of the places' scenes (procession, beach, filter coffee or bar) | Not looked into |

## Already settled (do not re-ask)

- Painted like the places, as little characters on a muted disc; the same eight animals; one drawing at every size.
- Per animal: D229's table. Bunny open smile with teeth; dog side blep with smile; panda one flower, no glasses; fox bright almond eyes.
- All five moods; crying after any forced 4 or more; order win, cry, asleep, eager.
- Away players sleep in the lobby. Your own character stands above your hand.
- Small motion, off under reduced motion. Hand-cut paths, not a live filter. Three parts.
- Q10, Q12 and Q16: the push log line stays; no leaving or hiding rooms; no catch grace period.
- No pet names anywhere (D220 to D222). D227's closed items stay closed.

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

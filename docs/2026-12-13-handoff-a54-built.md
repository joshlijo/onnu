# Handoff: new avatars merged, deployed and phone-checked (13 Dec 2026)

This note replaces `docs/2026-12-12-handoff-a54-avatars.md`.

## Bottom line

- A54 (D228–D236) is built, reviewed once by a fresh agent, and its fixes are committed (A55, Q41).
- PR #42 is rebase-merged (`main` at `9e62339`) and deployed (version `9e82dc4d`).
- Phone rows AV1–AV5 pass. AV6 (six players) is not run.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, "New avatars (A54)", the A55 revision under D233, then Q39 to Q41.
3. `docs/2026-11-27-onnu-phone-checklist.md`, "New avatars".

## State

| Item | Value |
|---|---|
| `main` | `9e62339` after the rebase-merge of PR #42 |
| CI | `check` and `e2e` passed on the PR head `ef1d857` |
| Local checks | at `b251da7` (before the rebase): `pnpm check` passed (rules 578, server 337, web 832); `pnpm e2e` passed 1/1 on the same code |
| Deployed | `9e62339`, version `9e82dc4d` |

## Done

| What | Commit |
|---|---|
| Spec, plan and mockups | `7d2f60d` |
| Eight painted characters (Q39) | `ae209ef` |
| Five moods, sleeping lobby, your own character (Q40) | `b27769b` |
| Blink, tears, z marks, hop | `89861b1` |
| Review fixes: own character clear of pills and the last move (Q41, A55), z marks stop | `b251da7` |

## Next

Nothing is in progress. Take the next item from the open items, on Joshua's call.

## Open items

| Item | Who |
|---|---|
| Phone row AV6 (smooth with six players), not run | Joshua |
| Accepted: short laptop window, 6 players, off turn can cover a long last-move line (Q41) | Closed unless it bothers him |
| Phone repaint cost of the avatar animations is not measured (AV6 covers the table only) | Claude, if AV6 is not smooth |
| Deferred review minors: bunny lashes stay still in a blink; an unknown id hops when eager; the phone forced-pill rule sits in `own-character.css` | Joshua decides when |
| H8: from about 17 Dec 2026, a 7-day-old lobby is no longer listed and its link still opens it | Joshua |
| Q33: welcome link on the iPhone home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up (parked) | Joshua |
| 360 px: profile scrolls to reach settings; 4 to 6 player table too tall | Joshua, when wanted |
| Older leftovers: Part 2 review minors (PR #38), A28 draw-row watch-list, old `backup/*` and merged branches | Joshua decides when |
| React warns of duplicate keys (`1014.6`) in a place scene, seen with the bar | Not looked into |

## Already settled (do not re-ask)

- The look, moods, motion and hand-cut paths of A54.
- Q39: a disc close to a true circle, faint fine speckle grain.
- Q40: a small margin under the forced pill on phones; the party hat drawn lower.
- Q41: a row of its own on phones, a hand box at least 23rem wide on laptops.
- Q10, Q12, Q16; no pet names anywhere (D220 to D222); D227's closed items.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking, and measure that nothing touches: Joshua zooms in. Measure every state: small and large hands, on and off turn, with real text in every line.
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

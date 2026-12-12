# Handoff: new avatars and older review minors, both live (13 Dec 2026)

This note replaces `docs/2026-12-12-handoff-a54-avatars.md`.

## Bottom line

- A54 (PR #42), the bar's duplicate keys (PR #44) and the older review minors (A56, PR #45) are merged and deployed from `main` at `0247b02`.
- Phone rows AV1–AV5 and OM1 pass. AV6 (six players) is not run.
- Nothing is in progress.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, "New avatars (A54)" and "Older review minors (A56)".
3. `docs/2026-11-27-onnu-phone-checklist.md`.

## State

| Item | Value |
|---|---|
| `main` | code at `0247b02` |
| Deployed | `0247b02` (version id not recorded). The live page names the same JS and CSS files as that build |
| Checks | `check` and `e2e` passed on PR #44 and on PR #45 |

## Done

| What | Commit |
|---|---|
| Spec, plan and mockups | `7d2f60d` |
| Eight painted characters (Q39) | `ae209ef` |
| Five moods, sleeping lobby, your own character (Q40) | `b27769b` |
| Blink, tears, z marks, hop | `89861b1` |
| Review fixes: own character clear of pills and the last move (Q41, A55), z marks stop | `b251da7` |
| Bar chandelier duplicate keys | `b70eae2` |
| Older review minors: title focus, pages behind a direct open, 2 s save limit, bunny blink, tidy-ups (D237–D239) | `0247b02` |

## Next

Nothing is in progress. Take the next item from the open items, on Joshua's call.

## Open items

| Item | Who |
|---|---|
| Phone row AV6 (smooth with six players), not run | Joshua |
| H8: from about 17 Dec 2026, a 7-day-old lobby is no longer listed and its link still opens it | Joshua |
| Q33: welcome link on the iPhone home-screen path | Joshua, with a test iPhone |
| Q38: if Score ever says "try again", load it in pages | Watch |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q35: move the phone table's piles up (parked) | Joshua |
| 360 px: profile scrolls to reach settings; 4 to 6 player table too tall | Joshua, when wanted |
| Draw-row watch-list (A28): timing and scrollbar items not tested | Watch |
| Unreachable `honestCall` guard in `card-effects.ts` | Left as it is |
| Old `backup/*` and merged branches | Joshua decides when |

## Already settled (do not re-ask)

- The look, moods, motion and hand-cut paths of A54.
- Q39: a disc close to a true circle, faint fine speckle grain.
- Q40: a small margin under the forced pill on phones; the party hat drawn lower.
- Q41: a row of its own on phones, a hand box at least 23rem wide on laptops.
- Q10, Q12, Q16; no pet names anywhere (D220 to D222); D227's and D240's closed items.
- Phone landscape stays as it is: the table is taller than the screen there, so the hand and draw row are cut off (measured 13 Dec 2026; portrait and laptops are fine).
- The on-screen Back stalling after a reload and Forward was not reproduced in Chromium.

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

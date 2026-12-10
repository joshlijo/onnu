# Handoff: A49 is specified and planned; next is building it (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-forced-draws.md`.

## Bottom line

- Joshua gave all the criticisms. A49 (D197 to D211) is written and approved; the build plan is written.
- No product code has changed. Nothing is committed, pushed or deployed.
- Next: build the plan, starting at Task 1.

## Read first

1. This note.
2. `docs/2026-12-10-onnu-plan-a49-forced-cards-kovam.md` (the plan: 9 tasks, 3 parts).
3. `docs/2026-11-27-onnu-design.md`, section "Forced cards, a stronger Kovam and Unmaiya? (A49)", and conflicts C50 to C56.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `feat/a49-forced-draws-kovam`, at `3bb6789` (same as `origin/main`), no commits yet |
| Uncommitted | design spec (A49), phone checklist (WL rows, from before), the A49 plan, three handoff notes, `docs/mockups/table/` |
| PRs | none open |
| CI on `main` | green (run 48500167298) |
| Deployed | everything on `main`; A49 is not built |
| Backup | `backup/main-before-a49`, `.git/patches/main-before-a49.patch` and `-untracked.tar.gz` |

## Done this session

| What | Evidence |
|---|---|
| A49 spec, approved | MCQ, 10 Dec |
| Kovam simulated, 20,000 two-player games a row: wild throwing two wins 70% for its holder, throwing one 61%, Neraiya 63%, a plain card 47% | temporary test, not kept; figures in D204 |
| Mockups: Kovam throw picker (B chosen), phone table layouts (parked) | `docs/mockups/table/` |
| Build plan | `docs/2026-12-10-onnu-plan-a49-forced-cards-kovam.md` |

## Next

1. Ask Joshua, by MCQ, how to build: in the session with one reviewer at the end (recommended) or separate agents per task. Last asked, he answered "next session".
2. Start Task 1 (Kovam is a wild, four Unmaiya?, old saved games load): write the failing tests in `packages/rules/test/deck.test.ts`, `legacy-state.test.ts` and `kovam.test.ts`.
3. Before Task 7, draw the OK notice and the wild Kovam card face and let Joshua pick (Q36).

## Open items

| Item | Who |
|---|---|
| Q35: move the phone table's piles up so the coffee shows (parked, "leave it for now"; Claude recommends layout C) | Joshua, when he wants it |
| Q36: look of the OK notice and the wild Kovam card | Joshua, from mockups |
| Q37: do the new Kovam and four Unmaiya? feel right | Joshua, after playing |
| Phone rows WL4 and WL5 | Joshua |
| Commit the checklist and handoff notes | Joshua decides when |
| On reveal day, take the link code from the device Joshua will play on | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| A45 Part 3, scores (D179 to D181): specified, no plan | after A49 |
| Redesign the avatars, in its own session | Joshua decides when |
| H8 (a lobby 7 days old, about 17 Dec 2026), Q16, Q10, Q12 | Joshua |
| Later: Part 2 review minors (PR #38); profile scrolls at 360 px; 4 to 6 player 360 px table too tall; lost push subscription; Chrome's "Tap to copy the URL" notification; A28 watch-list; old local and `backup/*` branches | Joshua decides when |

## Already settled (do not re-ask)

All 10 Dec, by MCQ unless noted.

- Kovam: wild, 4 copies, pick a colour; throw **1** card (changed from 2 after the simulation); any card; always keep at least one; target taps Take, then plays numbers only.
- Throw picker: colour first, then a pop-up; Onnu! toggle inside it when the throw leaves one card.
- Unmaiya?: back to 4 copies. A wild that wins asks no colour (answering a Neraiya still asks).
- Forced cards: tap to take when your turn is next; cards at once plus OK when it is not (an honest Unmaiya? call is this kind). Others see "X has to take N". The turn ping says what hit you. A winning card adds the cards with no tap. Taking does not close the Onnu! window if you keep your turn.
- Open games carry on under the new rules.
- Phone table layout: not now.
- Pet names win over renames. The deck gets no draw-until-playable.
- Scores (Part 3): ask each room, all time plus streak, one card per group, counting from reveal day.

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

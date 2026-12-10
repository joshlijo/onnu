# Handoff: A45 Part 2 is live; next is the forced-draw notice (10 Dec 2026)

This note replaces `docs/2026-12-10-handoff-a45-part2.md`.

## Bottom line

- A45 Part 2 plus A48 (welcome link, note, pet names, editing you) is merged, deployed and tested by Joshua with a test link.
- Playing found one real gap: cards you are forced to draw arrive silently. Joshua has chosen how to fix it. No spec, plan or code yet.
- Joshua has one or two more criticisms to give at the start of the next session. Design them together with this, then one deploy.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`: D5, D7, D8 (and A1, A3), D10, D11, D41 (game events), D116 and D119 (drawn cards flying in), D153 and D154 (Unmaiya?).
3. `packages/rules/src/card-effects.ts`, `packages/rules/src/moves/onnu-calls.ts`, `apps/server/src/game-event.ts`, `apps/web/src/table/event-text.ts`, `apps/web/src/table/action-bar.tsx`.
4. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md`.

## State

| Item | Value |
|---|---|
| Branch | `main`, level with `origin/main` at `3bb6789` |
| Uncommitted | `docs/2026-11-27-onnu-phone-checklist.md` (WL rows), this note, `docs/2026-12-10-handoff-a45-part2.md` |
| PRs | none open |
| CI on `main` | green (run 48500167298) |
| Deployed | Everything on `main`, `WELCOME_KEY` set (by Joshua) |
| Backups | `backup/*` local branches kept on purpose, newest `backup/main-before-a45-part2-merge` (patch in `.git/patches/`) |

## Done

| What | Sha or evidence |
|---|---|
| A45 Part 2 plus A48: editing, welcome link, envelope and note, pet names, 360 px name screen fix (PR #38) | `3bb6789` |
| Checks: rules 496, server 316, web 682, `pnpm e2e` | before the commit and in CI |
| Phone rows WL1, WL2, WL3, WL6 pass | Joshua, 10 Dec |
| Deck checked: 100,000 shuffles, all 118 cards on top about equally (chi-square 93, 117 degrees of freedom). 3,000 simulated two-player games: a drawn card was playable 36% of the time, and 30% of games had 6 or more draws in a row with nothing played | temporary test, not kept |
| Name changes checked in two local browsers: a third player's rename shows live; a pair's never does, by design | temporary test, not kept |

## Next

1. Ask Joshua for the other criticisms. Take them all before designing.
2. Back up local `main` (branch plus patch), fetch, cut a branch from `origin/main`.
3. Write the amendment (next is A49, decisions from D197) with `decision-spec`, covering the forced-draw notice below and the new items. List conflicts with the code first.

### The forced-draw notice (chosen, not yet specified)

| When | What happens |
|---|---|
| Addi venuma played with no stack, on you | Your cards wait. A message says "Addi venuma! Take 1 card" and the Draw button reads **Take 1**. After tapping it you still take your turn (D8, A1) |
| +2 or +4 with stacking off | The same, with the right number. You lose your turn, as now |
| Caught with Deiiii!, or your Neraiya bluff caught (not your turn) | Cards go into your hand at once. A message says why and how many, and waits until you tap OK |
| An Unmaiya? call that was honest (you were the caller) | A forced draw too, so it gets a notice. Which of the two styles above is not yet asked |

Cause of the gap: `applyAddiVenuma` draws for the next player inside the same move, and the only event sent is "played". `flightsFor` sends no card to that player either.

To settle in the design:

- Tap to take is a rules change: a pending draw in `GameState`, a move to take it, and stored games from before the deploy must still load.
- The OK notice must survive being away: a resync frame carries no event, so it cannot come from the event alone.
- A winning Addi venuma or +2 (D10): nobody is left to tap.
- What the turn ping says when a take is waiting.
- Whether other players see that a take is waiting.
- Joshua picked from a drawn mockup (tap to take, over a pop-up and a banner): a peach pill with the message above "Your turn", the hand washed out, a large yellow **Take 1** where Draw sits. Draw it again before building if the layout changes.

## Open items

| Item | Who |
|---|---|
| The other one or two criticisms | Joshua, next session |
| Phone rows WL4 (reworded) and WL5 (profile, "A note", then Back) | Joshua |
| Commit the checklist and handoff notes | Joshua decides when |
| On reveal day, take the link code from the device Joshua will play on: whoever gives the code hosts. The real link replaces the test pair | Joshua |
| Q33: does the welcome link survive the iPhone add-to-home-screen path | Joshua, with a test iPhone |
| A45 Part 3, scores (D179 to D181): specified, no plan | after this |
| Redesign the avatars, in its own session | Joshua decides when |
| Part 2 review minors: an app left open across a deploy needs closing once; a re-read on return can briefly show the old name after a save; the pet-name field starts empty if the pair arrives while Edit is open; one hung room delays Save | Joshua decides if ever |
| H8 (needs a lobby 7 days old, about 17 Dec 2026) | Joshua |
| Q16 (is the unarmed-player race still a problem) | Joshua |
| Q10 (keep the push line), Q12 (no leaving rooms for now): confirm or reopen | Joshua |
| Later: profile scrolls at 360 px to reach settings; 4 to 6 player 360 px table taller than the screen; app noticing a lost push subscription; Chrome's "Tap to copy the URL" notification; A28 draw-row watch-list; old local branches and `backup/*` | Joshua decides when |

## Already settled (do not re-ask)

10 Dec, after playing:

- Forced draws: tap to take when your turn is next; "cards now, tap OK" when it is not. All forced draws get a notice, not only Addi venuma.
- Pet names win over renames. No change.
- The deck stays as it is: no draw-until-playable, no extra wild cards.
- The notice is built in a new session with Joshua's other feedback.

Scores (Part 3): ask each room, all time plus streak, one card per group, counting from reveal day (everything before then).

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

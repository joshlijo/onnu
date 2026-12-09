# Handoff: Unmaiya? is built, waiting on the S23 (9 Dec 2026)

This note replaces `docs/2026-11-27-handoff-plan-4.md`.

## Bottom line

- The Unmaiya? card (spec A37 to A41) is built, reviewed, committed and pushed as draft PR #30. `pnpm check` and `pnpm e2e` passed.
- It waits for Joshua's S23 rows U1 to U7 and a play-test (Q29). Nobody has seen the card face in a browser yet.
- After PR #30 merges, the next job is renaming the reverse card from Venda to Thirumbu (Q31), as its own spec amendment, plan and PR.

## Read first

1. `docs/2026-11-27-onnu-design.md`: section "Unmaiya?, the bluff-catcher (A37)" (D150 to D161), then the A38 to A41 rows, then D118 (revised by A39).
2. `docs/2026-12-09-onnu-plan-a37-unmaiya.md`: the plan that was built (its numbers were updated for A40).
3. `docs/2026-11-27-onnu-phone-checklist.md`: the section "Unmaiya?, the bluff-catcher", rows U1 to U7 (unticked).
4. `docs/mockups/cards/unmaiya-faces-4.html` and `unmaiya-corners.html`: the approved art.
5. Memory: `~/.claude/projects/-Users-joshlijo-code-onnu/memory/project-onnu-plan-status.md` (last entries).

## State

| Item | Value |
|---|---|
| Branch | `feat/a37-unmaiya`, head `573b8c9`, pushed, no upstream surprises |
| PR | #30, draft, CI (`check`, `e2e`) was still running at the last look |
| Main | `fdaef8f` (PR #28 places and PR #29 docs are merged) |
| Deployed | nothing from this work |
| Local only | branch `backup/a37-before-rebase` (kept on purpose); the three working-round mockup pages are in `~/code/onnu-backups/a37-working-rounds/` |

## Done

| What | Sha |
|---|---|
| Rules, plus the card's face, corner symbol, words and sort slot | `48a80ba` |
| `challenged` event through protocol, server and web | `2777246` |
| Spec A39 and A40, plan numbers, phone rows U1 to U7 | `9e3e898` |
| Review minors: `called` on the event, parser checks the stored flag, a not-your-turn test | `1cc7ff5` |
| Spec A41: Q30 and Q31 answered | `573b8c9` |
| Spelling fixed to Unmaiya? (spec A38), docs PR #29 merged | `fdaef8f` |

Checks at the last commit: rules 496, server 264, web 590, `pnpm e2e` passed.

## Next

1. Check CI on PR #30 (`gh pr checks 30`). If red, fix it.
2. Wait for Joshua's S23 results for U1 to U7 and his Q29 verdict (do four cards, a fine of 2 and a draw of 6 feel right; the shipped numbers are two cards and a draw of 8, so Q29's wording needs updating in the spec when he answers). Then mark #30 ready (`gh pr ready 30`); Joshua decides when to merge (when he says "merge", rebase-merge it, as for #28 and #29).
3. After #30 merges: write the Thirumbu rename as spec amendment A42 plus a plan on a new branch off `main`. It revises D3, D19, D33, D51 and D109 and renames the kind id `venda`, the name on the art, the tests and the words. Ask Joshua by MCQ before starting.

## Open items

| Item | Who |
|---|---|
| S23 rows U1 to U7 (U1 is the first look at the face in a browser) | Joshua |
| Q29: is the card fair in play (spec text still says four cards, a fine of 2, a draw of 6; now two cards, 8) | Joshua |
| Q27 (beach wide night) and W15 to W18 on the S23: PR #28 merged before they were done | Joshua |
| Thirumbu rename (Q31) | Claude, after #30 merges |
| Unreachable `honestCall` guard in `card-effects.ts` (defensive, no test pins it) | Claude, only if Joshua asks |
| Server test logs print three "uncaught exception" blocks on a green run: investigated, expected (deliberate Durable Object failures in the A8 and D91 tests), documented in `.claude/rules/tests.md`; no action | none |
| Cleaning up the `backup/*` branches | Joshua |

## Already settled (do not re-ask)

- The name is **Unmaiya?** (Tamil *unmai*, truth); kind id `unmaiya`, card ids `unmaiya-1` and `unmaiya-2`, words key `unmaiyaName`.
- Two copies, deck 118. An honest Neraiya costs the caller 4 + 4 (8). As your only card with no stack facing you it goes out as a plain wild (A40, chosen after a simulation).
- A call-play on Unmaiya? is accepted when the hand held 2 cards and falls away silently when the outcome leaves more than one card (A39).
- The `challenged` event carries the public card, the colour, the loser's draw `count` and `called`; never a hand or the stored flag. A saved game without the `neraiyaBluff` key loads as null.
- The face is the doubter peeking round a wall; the corner symbol is the side eye; only Unmaiya?'s name is set at font 9.5. No hill figure until Part 3 (Q30).
- The reverse card is to be renamed Thirumbu (Q31), later, as its own PR.
- PRs are rebase-merged to keep one commit per part.

## Working rules

- A multiple-choice question with one option recommended for every decision, Claude's own calls included. Draw look choices as mockups before asking.
- Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines. Joshua pushes force pushes himself.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes. Claude runs only commands that finish (`pnpm check`, `vitest run`, `pnpm e2e`).
- It is a surprise: never suggest contacting her; personal words ("Unmaiya?", "Kallam!", "Sathyam!") only in `apps/web/src/content/words.ts`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files: stage the commit's files, `git stash push --include-untracked --keep-index`, commit, `git stash pop`.
- Local branches `backup/*` are kept on purpose.

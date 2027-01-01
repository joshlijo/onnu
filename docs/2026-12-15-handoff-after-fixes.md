# Handoff: after the 15 Dec fixes

This note replaces `docs/2026-12-15-handoff-after-reveal.md` (still untracked; commit it with this one or delete it).

## Bottom line

- Her first-game list is half done. The iPhone blank-background bug and three layout faults are fixed, merged and deployed.
- Open from her list: the Unmaiya? pile-up and her swap-hands card. Running out of cards is already handled (D10 reshuffle, D40 dead game).
- The live data holds both real profiles. Never wipe or delete the Worker.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, amendments A61 and A62, and D3, D10, D40, D150 to D161, D207 (the deck and Unmaiya?).
3. `packages/rules/src/playable.ts`, `card-effects.ts`, `deck.ts` and `constants.ts`.

## State

| Item | Value |
|---|---|
| Branch | `main`, same as `origin/main`, at `6d9539d` |
| Open PRs | none |
| CI on `6d9539d` | passed (run 49475576990) |
| Deployed | yes, 15 Dec 2026, Worker version `96775deb`; the live JS and CSS names matched a local build of `6d9539d` |
| Left over | branches `fix/scene-filter-region`, `fix/scene-edges-big-screens`, `fix/phone-layout`, local and on origin (remote deletes are Joshua's) |
| Not committed | `docs/2026-12-15-handoff-after-reveal.md` and this note |

## Done on 15 Dec

| What | PR | Sha |
|---|---|---|
| Blank iPhone and Safari backgrounds: the edge filter is pinned to the scene (WebKit draws nothing when a filter area is too large) | #47 | `6750dab` |
| Edges left off above 15 million device pixels, for very large Safari screens (A61, D126 revised) | #48 | `7808a19` |
| Phone table closes up on screens 700 px tall or less; the fan is 1.75rem inset; the laptop Home scene sits beside the panel (A62, D99 and D168 revised) | #49 | `6d9539d` |

Checked: all 28 scenes in WebKit at iPhone SE, 14 Pro and 15 Pro Max sizes; every screen and a full game in WebKit and Chromium at iPhone, S23 and laptop sizes; the S23 passed the bar evening gate (700 ms, 58 fps).

## Next

1. Brainstorm the Unmaiya? fix or redesign and the swap-hands card together, since both change the 120-card deck. First step: ask Joshua what he wants for each (what the swap exchanges, who it can target, how many copies, what Unmaiya? should do when held in numbers), as multiple choice, and draw any card look as mockups before asking. No code before a spec with numbered decisions (A63 onwards).
2. Split `room.ts`, `room-connection.ts` and `directory.ts` (over 200 lines).

## Open items

| Item | Who |
|---|---|
| Real Mac Safari check: link a device at `/link`, Home loads, the avatar opens (headless WebKit froze at the push check) | Joshua |
| Her real iPhone: scenes and how smoothly they move (not seen yet) | Joshua, when she plays |
| H8: needs a 7-day-old lobby; earliest 21 Dec | Joshua |
| Q33, I1 to I8 and RV3: need an iPhone | Joshua |
| Tick reveal-day rows RV1 to RV4 (RV4 is the D247 wake-up check) | Joshua |
| AV6: smooth with six players | Joshua |
| 360 px profile scrolls; 4 to 6 player table too tall; short-screen spacing with 4 to 6 players unmeasured. Mockups first | Joshua, when wanted |
| Q35 phone piles (parked); reopen D240 (reload on return) for future updates | Joshua, when wanted |
| Q38 Score "try again"; A28 draw-row timing and scrollbar | Watch |
| `CLAUDE.md` and `.claude/rules/security.md` still describe the time before the reveal | Joshua decides |

## Already settled

- Metro first, then the cards. The scene fix is finished; cards come after (15 Dec).
- Pin the filter; edges off only when huge; draw/pass tighter spacing; narrower fan; scene beside the panel on laptops (15 Dec, from mockups).
- An app left open across a deploy needs one close; D240 stays as it is (15 Dec).
- Her idea of letters to Joshua is a separate thing, not Onnu (15 Dec).
- Score, album, rules and link screens stay as they are; no sign-out (14 Dec).
- Phone landscape stays cut off; the unreachable `honestCall` guard stays (13 Dec).
- Keep the push log line; no leaving or hiding rooms; no grace period; no pet names (12 Dec).

## Working rules

- A multiple-choice question with one option recommended for every decision. Draw look choices as mockups before asking.
- Work on a feature branch. Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs dev servers, `wrangler login`, deploys and deletes (he may ask Claude to deploy in a session; confirm).
- A task is done only when `pnpm check` output is shown.
- Durable Object schema changes run against real data: test the migration on old-shape data.
- A change to a numbered decision needs an amendment first (A63 onwards).
- Never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files: stage, `git stash push --include-untracked --keep-index`, commit, pop.
- Audits and mockups: a temporary e2e spec and config with their own web server on port 8789, deleted afterwards. Playwright WebKit is installed (cache only); desktop WebKit needs `serviceWorkers: "block"` or it freezes.

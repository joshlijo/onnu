# Handoff: after the reveal (15 Dec 2026)

This note replaces `docs/2026-12-14-handoff-reveal-day.md`.

## Bottom line

- Onnu was revealed on 14 Dec 2026 and the first game was played. It went down very well, with some hiccups and some fair points.
- Next: Joshua brings that list, and it is worked through.
- The live data now holds both real profiles. Never wipe or delete the Worker.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, amendments A57 to A60.
3. `docs/2026-11-27-onnu-phone-checklist.md`, "Reveal day".

## State

| Item | Value |
|---|---|
| Branch | `main`, same as `origin/main`, at `b05a42c` |
| Open PRs | none |
| CI on `b05a42c` | passed (run 49259378209) |
| Deployed | the live JS and CSS file names matched a local build of `b05a42c` before the reveal |
| Left over | branch `feat/a60-bear-eyes`, local and on origin, after PR #46 merged |
| Not committed | this note |

## Done on 14 Dec

| What | Sha |
|---|---|
| New welcome letter (A57) | `49615bb` |
| Edit, name screen and profile fill the screen (A58) | `309480b` |
| Whole-codebase review fixes (A59) | `2d4a9c5` |
| New VAPID public key after the wipe | `d54b17e` |
| The bear blinks (A60, PR #46) | `b05a42c` |

The Worker was wiped and redeployed, profiles were made on the laptop and phone, and the real welcome link was made and used.

## Next

1. Ask Joshua for the hiccups and the points raised in the first game. Do not guess them.
2. For each: reproduce or confirm from the code, then agree the change by multiple choice. A change to a numbered decision needs an amendment (A61 onwards) first.

## Open items

| Item | Who |
|---|---|
| Split `room.ts`, `room-connection.ts` and `directory.ts` (over 200 lines) | Claude |
| H8: needs a 7-day-old lobby; earliest 21 Dec | Joshua |
| Q33, I1 to I8 and RV3: need an iPhone | Joshua |
| Tick reveal-day rows RV1 to RV4 (RV4 is the D247 wake-up check) | Joshua |
| AV6: smooth with six players | Joshua |
| 360 px: profile scrolls to settings; 4 to 6 player table too tall. Mockups first | Joshua, when wanted |
| Q35: move the phone table's piles up (parked) | Joshua |
| Q38: if Score ever says "try again", load it in pages | Watch |
| Draw-row timing and scrollbar (A28) | Watch |
| `CLAUDE.md` and `.claude/rules/security.md` still describe the time before the reveal | Joshua decides |

## Already settled

- Score, album, rules and link screens stay as they are (14 Dec).
- No sign-out; the Link a device wording is unchanged (14 Dec).
- Phone landscape stays cut off; the unreachable `honestCall` guard stays (13 Dec).
- One overlap accepted: short laptop, 6 players, off turn (13 Dec).
- Keep the push log line; no leaving or hiding rooms; no grace period; no pet names (12 Dec).

## Working rules

- A multiple-choice question with one option recommended for every decision. Draw look choices as mockups before asking.
- Work on a feature branch. Commit, push, merge, install and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs dev servers, `wrangler login`, deploys and deletes.
- A task is done only when `pnpm check` output is shown.
- Durable Object schema changes now run against real data: test the migration on old-shape data.
- Never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files.

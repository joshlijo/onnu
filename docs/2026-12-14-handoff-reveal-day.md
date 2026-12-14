# Handoff: reveal day (14 Dec 2026)

This note replaces `docs/2026-12-13-handoff-a54-built.md`.

## Bottom line

- The first game is planned for tonight, after 9 pm IST.
- The new welcome letter (A57), the filled screens (A58) and the review fixes (A59) are on `main`.
- When this was written, the server wipe and the deploy that carries A59 were still to run.

## Read first

1. This note.
2. `docs/2026-11-27-onnu-design.md`, amendments A57 to A59.
3. `docs/2026-11-27-onnu-phone-checklist.md`, "Reveal day".

## State

| Item | Value |
|---|---|
| Branch | `main`, same as `origin/main` |
| Open PRs | none |
| Local checks at A59 | `pnpm check`: rules 578, server 339, web 859. `pnpm e2e`: 1 passed |
| Deployed | A57 and A58. A59 not yet |

## Next, in order (Joshua runs these)

1. Wipe: `pnpm --filter @onnu/server exec wrangler delete`.
2. `pnpm --filter @onnu/web build`, then `pnpm --filter @onnu/server exec wrangler deploy`.
3. `pnpm --filter @onnu/server vapid`. The public key goes into `apps/server/wrangler.jsonc`; run `pnpm --filter @onnu/server types` and `pnpm check`, commit, deploy again.
4. Set a new `WELCOME_KEY`: `openssl rand -base64 32 | tee /dev/tty | pnpm --filter @onnu/server exec wrangler secret put WELCOME_KEY`. Save it; it cannot be read back.
5. Make your profile again on the laptop and phone.
6. Make the real link with `pnpm --filter @onnu/server welcome`, using a link code from the profile you will play on. Do not run it again after sending: it cancels the earlier unused link.

## Open items

| Item | Who |
|---|---|
| Split `room.ts`, `room-connection.ts` and `directory.ts` (over 200 lines) | Claude, after tonight |
| Q33: welcome link on the iPhone home-screen path; phone rows I1 to I8 | Joshua, with an iPhone |
| Phone row AV6 (six players) | Joshua |
| H8: needs a 7-day-old lobby; the wipe removes the current ones | Joshua |
| Q38: if Score ever says "try again", load it in pages | Watch |
| Draw-row watch-list (A28) | Watch |
| 360 px: profile scrolls to settings; 4 to 6 player table too tall | Joshua, when wanted |
| Q35: move the phone table's piles up (parked) | Joshua |

## Local files (14 Dec)

- `~/code/onnu-backups` keeps the all-branches bundle, `places-mockups`, `a37-working-rounds`, the plan 2 patch and the memory log. The other old patches are deleted.
- 32 mockup files that nothing referred to are removed; git history has them.

## Working rules

- A multiple-choice question with one option recommended for every decision. Draw look choices as mockups before asking.
- Commit, push and deploy only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs dev servers, `wrangler login`, deploys and deletes.
- A task is done only when `pnpm check` output is shown.
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read the WhatsApp export in `~/Downloads`.
- The pre-commit hook refuses with unstaged or untracked files.

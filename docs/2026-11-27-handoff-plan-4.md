# Handoff: Phase 1 done, then Plan 4 (Phase 2, phone)

27 Nov 2026. Plan 3 (the Phase 1 web app) is built on `feat/plan-3-web`, six commits C1–C6 plus one review-fix commit on top of `main` at `ee2eed8`. It is not merged and nothing is deployed. This note replaces `docs/2026-11-27-handoff-plan-3.md` for anything about the current state.

## Read first, in this order

1. `CLAUDE.md` and `AGENTS.md`, then `.claude/rules/quality.md` and `security.md` (and `ui.md` for `apps/web`).
2. `docs/2026-11-27-onnu-design.md`: the spec (D1–D61, amendments A1–A11). For Plan 4 read D12, D13, D16, D26, D28 and D32 closely.
3. This note.
4. `docs/2026-11-27-onnu-plan-3-web.md` for the shape a plan takes here.

## What Phase 1 delivered (D32)

| Area | State |
|---|---|
| Protocol | `packages/protocol`: the frame and HTTP body types, types only (D44) |
| Serving | One Worker: `apps/web/dist` as static assets, the Worker only for `/api/*` (D45) |
| Identity | Name and one of eight avatars; token in `localStorage` and the `Authorization` header only (D16, D35, D58) |
| Room | `/r/<id>` links; lobby with seats, waiting list, host rules (D11) and Start; "Room not found"; the `game_already_open` banner (D36, D47, D49) |
| Connection | `RoomConnection` outside React: hello on every open, backoff 0.5 s to 8 s, stops on 4401 and 4404, `try_again` re-sent once, a 5 s watchdog and wake events for dead sockets, controls locked while reconnecting (D48, D49) |
| Table | Final card art as SVG (D18, D19, D50), sorted hand with raised playable cards and a solid wash on the rest (D56, A11), colour picker (D57), Draw, Pass, Take N, last-card and catch buttons (D7), last-move line and Kovam and bounce chips (D61) |
| End of game | Result card with "<name> wins" or "You win", cards left and Play again; spectators watch with a pill (D39, D60) |
| Scenes | Full-bleed day (sun and hills) and night (dotted desk, stitched mat, moon) by local hour, checked once a minute (D22, D59). The night table has not been seen in a browser yet |
| Tests | Rules 435, server 96, web 128 (Vitest on happy-dom), and one Playwright game in two browsers (`pnpm e2e`, its own CI job, D53, D54) |

## Calls made during Plan 3 (all Joshua's, by MCQ)

- A10: `vite` is `~8.3.8`; 8.4.0 was inside pnpm's minimum-release-age window. Move up once it has aged.
- A11: a solid wash for unplayable cards; proxy error pages count as network failures; the D61 last-move line.
- The scene is full-bleed with the play in a centred column (not the mockup's framed table).
- `RoomConnection` clears `pending` on any close; the error toast clears on the next room or state frame.
- The Playwright server keeps its state in `apps/web/.e2e-state`, wiped per run.
- Review fixes: a `room` frame answers `set-rules`; a pending frame unanswered for 5 s, or a page waking with one waiting, forces a reconnect; a malformed `/r/` link is rewritten to `/`.

## Open items

| # | Item | Who |
|---|---|---|
| 1 | Look at the night table after 18:00 IST | Joshua |
| 2 | PR for `feat/plan-3-web`; the whole-branch review is done and all nine findings are fixed with tests | Joshua |
| 3 | Move `vite` to 8.4.x once it has aged (A10) | Builder |
| 4 | The checkbox and radio style in the lobby is the browser's own, tinted with the ink colour | Polish, Phase 3 |

## Plan 4 scope (Phase 2, D32): phone

To brainstorm with Joshua, each decision as an MCQ: live versus turn-by-turn presence (D12), the 72-hour expiry and reminders on the Room alarm (D13, D21), Web Push and VAPID keys (D28), the PWA install and the iPhone path (D26's steps screen, without the welcome note text, which is Phase 3), and QR linking of a second device (D16).

## Working rules (unchanged)

- A multiple-choice question with one option recommended for every decision, Claude's own calls included.
- Commit, push, `gh`, merges, installs and downloads only after Joshua says yes. No `Co-Authored-By` or "Generated with" lines.
- Joshua runs the dev servers, `wrangler login`, deploys and deletes.
- It is a surprise: never suggest contacting her; personal words only in `apps/web/src/content/`; never read `~/Downloads`.
- Local branches `feat/plan-2-server`, `docs/handoff-plan-3` and the `backup/*` branches are kept on purpose.

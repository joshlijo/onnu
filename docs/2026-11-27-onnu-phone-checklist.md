# Onnu phone checklist (Plan 4, D80)

Joshua's first deploy and the checks on a real phone. Tick each box with the date and the device. Claude records the results, and Q6's answer, in the spec as the next amendment.

**Do not share the workers.dev address before reveal.** Nothing in this list subscribes, links or pings any device but Joshua's own (D80, security.md).

## 1. First deploy

All from the repo root unless it says otherwise.

| # | Step | Done |
|---|---|---|
| 1 | `pnpm --filter @onnu/server exec wrangler login` | [ ] |
| 2 | `pnpm --filter @onnu/server vapid`: pipes the private key into `wrangler secret put VAPID_PRIVATE_KEY` and prints only the public key | [ ] |
| 3 | Paste that public key into `apps/server/wrangler.jsonc` as `vars.VAPID_PUBLIC_KEY` | [ ] |
| 4 | Set `vars.PUBLIC_ORIGIN` in the same file to the workers.dev origin, for example `https://onnu.<subdomain>.workers.dev` (https, no trailing slash). Pings stay off until both vars are set | [ ] |
| 5 | `pnpm --filter @onnu/server types`, then `pnpm check` | [ ] |
| 6 | `pnpm --filter @onnu/web build` (writes `apps/web/dist`, including `sw.js`) | [ ] |
| 7 | `cd apps/server && pnpm exec wrangler deploy` | [ ] |
| 8 | Open the address on the laptop, make a name, and check `/sw.js` loads | [ ] |

## 2. Android, Chrome

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| A1 | Home shows "Turn on pings"; tapping it asks permission once, then shows "Pings on" | [ ] | [ ] | |
| A2 | Link the phone from the laptop by **QR**: Home, Link a device, scan with the phone camera; the phone opens Home as the same player | [ ] | [ ] | |
| A3 | Link again by **typed code** (I have a code on the name screen), on a second browser or after clearing site data | [ ] | [ ] | |
| A4 | Turn on pings on the phone, open a room on the laptop, leave the phone's tab in the background, and make a move that passes the turn: a turn ping arrives naming the mover | [ ] | [ ] | |
| A5 | Tap the ping: it opens or focuses that room | [ ] | [ ] | |
| A6 | 4-hour reminder: leave a turn untouched with the phone away (there is no short-timer mode, so watch for it) | [ ] | [ ] | |
| A7 | Quiet hours: a move after 23:00 IST gives the ping at 08:00, not at night | [ ] | [ ] | |
| A8 | Presence dot: the laptop shows the phone's player as here while the room is open on the phone, away once it is in the background | [ ] | [ ] | |
| A9 | Install from Chrome's menu (Add to Home screen / Install), open from the icon: it opens the page it was added from | [ ] | [ ] | |
| A10 | "Pings on" turns pings off again; a move then sends nothing | [ ] | [ ] | |

## 3. iPhone, if a test iPhone is available

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| I1 | Opening a room link in Safari with no name shows the add-to-home-screen steps before the name screen | [ ] | [ ] | |
| I2 | Add to Home Screen from Safari's share sheet; the icon is the Onnu card back | [ ] | [ ] | |
| I3 | Open from the icon: it opens the same room link | [ ] | [ ] | |
| I4 | **Q6:** the home-screen app starts with no name (its storage is apart from Safari's). Write the iOS version | [ ] | [ ] | |
| I5 | Make a name inside the app; it joins the room | [ ] | [ ] | |
| I6 | Turn on pings inside the app; a laptop move gives a turn ping | [ ] | [ ] | |
| I7 | "Play in Safari instead" in Safari: the name screen shows and the steps do not come back | [ ] | [ ] | |
| I8 | Link the installed app to the laptop's player by typed code | [ ] | [ ] | |

## 4. Results

| Date | Device and OS | Checks passed | Checks failed | Q6 answer |
|---|---|---|---|---|
| | | | | |

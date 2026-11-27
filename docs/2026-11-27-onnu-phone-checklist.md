# Onnu phone checklist (Plan 4, D80)

Joshua's first deploy and the checks on a real phone. Tick each box with the date and the device. Claude records the results, and Q6's answer, in the spec as the next amendment.

**Do not share the workers.dev address before reveal.** Nothing in this list subscribes, links or pings any device but Joshua's own (D80, security.md).

## 1. First deploy

All from the repo root unless it says otherwise. The Worker is deployed once with pings off, so that it exists before its secret is set and its address is known.

| # | Step | Done |
|---|---|---|
| 1 | `pnpm --filter @onnu/server exec wrangler login` | [ ] |
| 2 | `pnpm --filter @onnu/web build` (writes `apps/web/dist`, including `sw.js`) | [ ] |
| 3 | `cd apps/server && pnpm exec wrangler deploy`. Note the address it prints. Pings are off: both vars are still empty | [ ] |
| 4 | `pnpm --filter @onnu/server vapid`: pipes the private key into `wrangler secret put VAPID_PRIVATE_KEY` and prints only the public key | [ ] |
| 5 | In `apps/server/wrangler.jsonc`, set `vars.VAPID_PUBLIC_KEY` to that public key and `vars.PUBLIC_ORIGIN` to the address from step 3 (https, no trailing slash). A public key that is not the secret's pair turns pings off, so a paste error shows as no "Turn on pings" button | [ ] |
| 6 | `pnpm --filter @onnu/server types`, then `pnpm check` | [ ] |
| 7 | `cd apps/server && pnpm exec wrangler deploy` again | [ ] |
| 8 | Open the address on the laptop, make a name (this is **Player A**), and check `/sw.js` loads and Home shows "Turn on pings" | [ ] |

## 2. Android, Chrome

Two players are needed for pings: a ping goes only when the turn passes to someone else. **Player A** is Joshua on the laptop and the phone (linked, the same player). **Player B** is a second Chrome profile or a guest window on the laptop, with its own name.

Start with a phone that has no Onnu site data, so linking comes first.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| A1 | Link the phone by **QR**: on the laptop, Home, Link a device; scan with the phone camera. The phone opens Home as Player A, with no name screen | [ ] | [ ] | |
| A2 | Link by **typed code**: on a second phone browser (or after clearing site data), "I have a code" on the name screen, type the code shown on the laptop | [ ] | [ ] | |
| A3 | On the phone, "Turn on pings" asks permission once, then shows "Pings on" | [ ] | [ ] | |
| A4 | Player A makes a room on the laptop; Player B joins it from the second profile; start the game. Close Player A's laptop tab, put the phone's tab in the background, and make a move as Player B that passes the turn to A: a turn ping arrives naming B | [ ] | [ ] | |
| A5 | Tap the ping: it opens or focuses that room | [ ] | [ ] | |
| A6 | Presence dot: with the room open and visible on the phone, Player B sees A's dot filled; with the phone's tab in the background, a ring | [ ] | [ ] | |
| A7 | Dead socket (A15): with the room visible on the phone, turn on airplane mode, wait 2 minutes, move as B, then turn airplane mode off: the turn ping still arrives | [ ] | [ ] | |
| A8 | 4-hour reminder: leave A's turn untouched with the phone away (there is no short-timer mode, so watch for it) | [ ] | [ ] | |
| A9 | Leave the A4 turn ping unread until the reminder replaces it: the reminder still buzzes | [ ] | [ ] | |
| A10 | Quiet hours: a move by B after 23:00 IST gives A's ping at 08:00, not at night | [ ] | [ ] | |
| A11 | Install from Chrome's menu while on a room page, then open from the icon: it opens that room. Go Home and reload: still the app, still Player A | [ ] | [ ] | |
| A12 | "Pings on" turns pings off again; a move by B then sends nothing | [ ] | [ ] | |

## 3. iPhone, if a test iPhone is available

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| I1 | Opening a room link in Safari with no name shows the add-to-home-screen steps before the name screen | [ ] | [ ] | |
| I2 | Add to Home Screen from Safari's share sheet; the icon is the Onnu card back | [ ] | [ ] | |
| I3 | Open from the icon: it opens the same room link | [ ] | [ ] | |
| I4 | **Q6:** the home-screen app starts with no name (its storage is apart from Safari's). Write the iOS version | [ ] | [ ] | |
| I5 | Make a name inside the app, or link it to Player A by typed code ("I have a code"); it joins the room | [ ] | [ ] | |
| I6 | Turn on pings inside the app, on its first launch; with the app closed, a move by the other player gives a turn ping | [ ] | [ ] | |
| I7 | "Play in Safari instead" in Safari: the name screen shows and the steps do not come back | [ ] | [ ] | |

## 4. Results

| Date | Device and OS | Checks passed | Checks failed | Q6 answer |
|---|---|---|---|---|
| | | | | |

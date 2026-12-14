# Onnu phone checklist (Plan 4, D80)

Joshua's first deploy and the checks on a real phone. Tick each box with the date and the device. Claude records the results, and Q6's answer, in the spec as the next amendment.

**Do not share the workers.dev address before reveal.** Nothing in this list subscribes, links or pings any device but Joshua's own (D80, security.md).

## 1. First deploy

All from the repo root unless it says otherwise. The Worker is deployed once with pings off, so that it exists before its secret is set and its address is known.

| # | Step | Done |
|---|---|---|
| 1 | `pnpm --filter @onnu/server exec wrangler login` | [x] 28 Nov 2026 |
| 2 | `pnpm --filter @onnu/web build` (writes `apps/web/dist`, including `sw.js`) | [x] 28 Nov 2026 |
| 3 | `cd apps/server && pnpm exec wrangler deploy`. Note the address it prints. Pings are off: both vars are still empty | [x] 28 Nov 2026 (version `042e740d`) |
| 4 | `pnpm --filter @onnu/server vapid`: pipes the private key into `wrangler secret put VAPID_PRIVATE_KEY` and prints only the public key | [x] 28 Nov 2026 |
| 5 | In `apps/server/wrangler.jsonc`, set `vars.VAPID_PUBLIC_KEY` to that public key and `vars.PUBLIC_ORIGIN` to the address from step 3 (https, no trailing slash). A public key that is not the secret's pair turns pings off, so a paste error shows as no "Turn on pings" button | [x] 28 Nov 2026, on branch `docs/first-deploy-a16` |
| 6 | `pnpm --filter @onnu/server types`, then `pnpm check` | [x] 28 Nov 2026, after a test fix (A16) |
| 7 | `cd apps/server && pnpm exec wrangler deploy` again | [x] 28 Nov 2026 (version `c1b54a3b`); `GET /api/push-key` 200 |
| 8 | Open the address on the laptop, make a name (this is **Player A**), and check `/sw.js` loads and Home shows "Turn on pings" | [x] 28 Nov 2026, Brave on macOS |

## 2. Android, Chrome

Two players are needed for pings: a ping goes only when the turn passes to someone else. **Player A** is Joshua on the laptop and the phone (linked, the same player). **Player B** is a second Chrome profile or a guest window on the laptop, with its own name.

Start with a phone that has no Onnu site data, so linking comes first.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| A1 | Link the phone by **QR**: on the laptop, Home, Link a device; scan with the phone camera. The phone opens Home as Player A, with no name screen | [x] | [ ] | 28 Nov 2026, S23, Chrome |
| A2 | Link by **typed code**: on a second phone browser (or after clearing site data), "I have a code" on the name screen, type the code shown on the laptop | [x] | [ ] | 28 Nov 2026, Chrome incognito on the S23 |
| A3 | On the phone, "Turn on pings" asks permission once, then shows "Pings on" | [x] | [ ] | 28 Nov 2026; Chrome asked once |
| A4 | Player A makes a room on the laptop; Player B joins it from the second profile; start the game. Close Player A's laptop tab, put the phone's tab in the background, and make a move as Player B that passes the turn to A: a turn ping arrives naming B | [x] | [ ] | 28 Nov 2026; arrived at once. A made the room on the phone; B was a Brave private window on the laptop (Brave turns Web Push off by default, so B is not a ping target) |
| A5 | Tap the ping: it opens or focuses that room | [x] | [ ] | 28 Nov 2026; opened the same room |
| A6 | Presence dot: with the room open and visible on the phone, Player B sees A's dot filled; with the phone's tab in the background, a ring | [x] | [ ] | 28 Nov 2026; filled while visible, a ring straight away in the background |
| A7 | Dead socket (A15): with the room visible on the phone, turn on airplane mode, wait 2 minutes, move as B, then turn airplane mode off: the turn ping still arrives | [x] | [ ] | 28 Nov 2026; arrived after airplane mode went off and opened on A's turn. Chrome hid it behind "Possible spam" until Show notification; "Always allow" was then tapped, so later pings on this phone are not a test of that (Q8) |
| A8 | 4-hour reminder: leave A's turn untouched with the phone away (there is no short-timer mode, so watch for it) | [x] | [ ] | 28 Nov 2026: inconclusive. No reminder seen after 4+ hours on A's turn; the app was opened and closed at about 2 hours (by design that does not reset the clock). No Worker logs, so the cause is unknown; to rerun. 2 Dec 2026 rerun (D85): passed. A's turn began 16:15:52 IST; the reminder ran at 20:15:52 and logged `devices: 1`, `sent`, 201; the S23 buzzed. The 2-hour app open was skipped on purpose (server tests R1–R3 cover it). Before the rerun, Android's app settings had to allow notifications for the installed Onnu app (Q9, A19) |
| A9 | Leave the A4 turn ping unread until the reminder replaces it: the reminder still buzzes | [ ] | [ ] | Inconclusive with A8. 2 Dec 2026: not tested. The turn ping at 16:15 IST went to 0 devices (the phone re-subscribed at 16:40), so no unread ping was there for the reminder to replace. Run again on the next phone pass. 3 Dec 2026: not rerun, by Joshua's choice (A20). Our side is covered by `apps/web/test/notification.test.ts:48` (the tag is the room, `renotify: true`); only Chrome's own handling is untested. The iPhone gets the same check as I8 |
| A10 | Quiet hours: a move by B after 23:00 IST gives A's ping at 08:00, not at night | [ ] | [ ] | Not run |
| A11 | Install from Chrome's menu while on a room page, then open from the icon: it opens that room. Go Home and reload: still the app, still Player A | [x] | [ ] | 28 Nov 2026; Chrome 158's menu item is "Install and create shortcut", then Install (not Create shortcut). Card-back icon, no address bar, opens the room it was added from, still the app after a reload |
| A12 | "Pings on" turns pings off again; a move by B then sends nothing | [ ] | [ ] | Not run |

### Corner menu and End game (A18, D86–D87)

Run on the installed Onnu app on the phone (Player A) with Player B on the laptop, after the deploy that carries A18.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| M1 | In the lobby, the corner menu shows Home only (no game is being played) | [x] | [ ] | 3 Dec 2026, S23, installed app, version `460c0a13` |
| M2 | Home leaves the room the app was installed from and shows Home | [x] | [ ] | 3 Dec 2026, as M1 |
| M3 | From Home on the phone, make a new room; Player B joins it from the laptop and the host starts the game | [x] | [ ] | 3 Dec 2026, as M1 |
| M4 | As the host, the menu shows End game; tapping it shows the confirm panel ("End this game for everyone?", Cancel and End game) | [x] | [ ] | 3 Dec 2026, as M1 |
| M5 | Cancel closes the panel and the game carries on unchanged | [x] | [ ] | 3 Dec 2026, as M1 |
| M6 | Player B's menu (not the host) shows Home only | [x] | [ ] | 3 Dec 2026, as M1 |
| M7 | End game: both players see the no-winner result card ("Game ended") with Play again | [x] | [ ] | 3 Dec 2026, as M1 |
| M8 | Play again deals a new game; Home from the table goes to Home | [x] | [ ] | 3 Dec 2026, as M1 |

### Home as the front door (A21, D89–D95)

Run on the S23 with Player B on the laptop, after the deploy that carries A21. H1 comes first: the old install has no manifest id (D93).

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| H1 | Uninstall the old Onnu app (Settings > Apps > Onnu > Uninstall) | [x] | [ ] | 3 Dec 2026, S23, version `d091dc7a` |
| H2 | In Chrome, open any Onnu page and install again from Chrome's menu | [x] | [ ] | 3 Dec 2026, as H1: installed as an app (WebAPK), not a shortcut |
| H3 | Open the new app from its icon: it opens on Home, not a room | [x] | [ ] | 3 Dec 2026, as H1 |
| H4 | `chrome://webapks` in Chrome shows manifest id `/` and start URL `/` for Onnu (Q11). (Was `about://web-app-internals`, which exists only in desktop Chrome: `ERR_INVALID_URL` on Android, A24) | [x] | [ ] | 3 Dec 2026, as H1: Manifest URL `/manifest-app.webmanifest`, Manifest Start URL and Manifest Id the site root, scope the site root, display standalone |
| H5 | "Your games" lists the open rooms Player A is in, with the right status on each ("Your turn", "<name>'s turn", "Waiting to start", "Watching") | [x] | [ ] | 3 Dec 2026, as H1: first "No games yet" (rooms from before the deploy list once opened again, D89); then "b / Your turn" above "b / Waiting to start". Start in that new lobby gave "These players already have a game open" (D36, right). "<name>'s turn" and "Watching" not seen on the phone (covered by server and web tests) |
| H6 | A tap on a row opens that room | [x] | [ ] | 3 Dec 2026, as H1: "b / Your turn" opened that game's table |
| H7 | A turn ping still opens its room, not Home | [x] | [ ] | 3 Dec 2026 10:59 IST, as H1: "b played. Your turn" opened the game's table in the app. The reinstall dropped the push subscription; "Turn on pings" showed Android's own "Allow notifications?" prompt this time (compare Q9) |
| H8 | A lobby nobody started for 7 days is no longer listed (D95); its link still opens it | [ ] | [ ] | Not run (needs a lobby 7 days old) |

### Ping icon (A22, D71)

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| P1 | A turn ping on the S23 shows the Onnu card-back icon, not a grey circle with a letter | [x] | [ ] | 3 Dec 2026: the first try after the A22 deploy (version `7e28507d`) still showed the "O" (new worker 877 waiting behind 873, A23); passed once the A23 deploy (main `8c5b09c`) made worker 878 active |
| P2 | After the A23 deploy, open the app once: `chrome://serviceworker-internals` shows the onnu entry with an active worker and no waiting worker (A23) | [x] | [ ] | 3 Dec 2026 11:35 IST: active 878 running, no waiting worker, no fetch handler. Before the app was opened it showed only the stuck 877 waiting |

### The table and the deal (A25 Part 1, D99–D104)

Run on the S23 with Player B on the laptop, after the deploy that carries A25 Part 1. The rows are named T1–T6 so they do not clash with the A-numbers.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| T1 | The fan at 7, 15 and 25 cards: every card's corner is readable and every playable card is tappable with one tap (answers Q14) | [x] | [ ] | Draw up to 15 and 25 cards by hand; on a 360 px wide screen too if the S23 can be set to it. Passed, recorded 10 Dec 2026 (Joshua) |
| T2 | A new game deals with the chappal round the table, the top card turns up, then the chappal hops to the first player and stays by them | [x] | [ ] | About three seconds for two players. Passed, recorded 10 Dec 2026 (Joshua) |
| T3 | Play again (a rematch) deals the new game the same way | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |
| T4 | Open a game on a device that has not seen it dealt (clear the site's storage, or use the other device): it deals today's card counts, not seven each | [x] | [ ] | A later first look. Passed, recorded 10 Dec 2026 (Joshua) |
| T5 | A tap anywhere on the table finishes the deal at once and plays no card | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |
| T6 | Plays and draws fly (an opponent's card to the pile, a draw from the deck to the drawer); the pile shows earlier cards under the top one; the deck thins as cards run out and wiggles when Draw is the only move | [x] | [ ] | After a reload the pile shows plain edges again, by design (D100). Passed, recorded 10 Dec 2026 (Joshua) |
| T7 | A two-, three- and five-card hand sits together in the middle and its cards can be tapped; the hand spreads as it grows (D117, Q14) | [x] | [ ] | Also watch a 6-9 card hand across a turn change: the cluster is wider on your turn (3+ playable) than off it, and the cards jump; tune the 0.3 cap by eye 4 Dec 2026 ~13:30 IST, S23, version `534538ce`: passed. The 6-9 card cluster jump on a turn change was fine (the 0.3 cap stays). |
| T8 | A single draw and a taken stack: each new card is absent from the fan until its back lands in its slot and turns over (D116) | [x] | [ ] | 4 Dec 2026, S23, `534538ce`: passed. |
| T9 | The call and catch buttons show the D24 words (D115) | [x] | [ ] | 4 Dec 2026, S23, `534538ce`: passed. |
| T10 | Take a stack of 2, 4 and 8 (and draw after a stack): the backs rise to a row above your hand, turn over together so every new face shows for a beat, then each slides into its slot; the draw takes about 1.5 s at most and the row stays on screen at 8 (D119, D120, Q17) | [x] | [ ] | Tune the D120 numbers by eye 4 Dec 2026, S23, `534538ce`: passed (Joshua: "a major pass"; the +2 animation is "so good now"). Answers Q17: see A31. |
| T11 | On your turn with two cards the call toggle shows in the action bar; with three cards it does not, and the pressed state is clear without colour (D118) | [x] | [ ] | Check the tap target on a 360 px phone 4 Dec 2026, S23, `534538ce`: passed; the tap target and the pressed look were fine. A refused armed play keeping its arming (A29) was not tried on a phone. |
| T12 | Arm the toggle and play to one card: the other player sees the last-move line say you called, and gets no catch button (D118) | [x] | [ ] | 4 Dec 2026, S23, `534538ce`: passed. |
| T13 | Do not arm, play to one card: the other player gets the catch button as before, and your late call button still works (D118) | [x] | [ ] | 4 Dec 2026, S23, `534538ce`: passed. |
| T14 | On your turn with two cards and nothing playable (colour and number both miss), the call toggle is hidden and Draw is the only live button; with a playable card it shows (D118, A30) | [x] | [ ] | Draw until you hold two unplayable cards, or watch for it in play 4 Dec 2026, S23, version `91610cd7` (A30): passed. Found on `534538ce`: with Blue 0 and Blue 1 on a Red 7 the toggle showed with nothing playable. |

### Places (A25 Part 2, D105–D108)

Run on the S23 with Player B on the laptop, after the deploy that carries A25 Part 2. The rows are named S1–S3.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| S1 | The table shows its room's place at the current time of day; at 360 px the landmark clears the opponents, the piles and the corner menu. Dawn (06:00-06:59) or golden hour (17:00-17:59) if reachable, otherwise say so (D105, D106) | [ ] | [ ] | Not run. Replaced by A32 (5 Dec 2026): new rows come with the places pull requests (D131). |
| S2 | Home rows show a place picture at the row's start; two rows with the same players in different rooms look different (D108, A24) | [ ] | [ ] | Not run. Replaced by A32 (5 Dec 2026): new rows come with the places pull requests (D131). |
| S3 | The 48 screenshots (6 places x 4 times, laptop and phone) look right on the laptop: `ONNU_PLACES=1 pnpm --filter @onnu/web exec playwright test e2e/places.spec.ts` (D104) | [ ] | [ ] | Not run. Replaced by A32 (5 Dec 2026): new rows come with the places pull requests (D131). |

### Places by weekday, the phone gate (A32 part 1, D128)

Run on the S23 after the deploy that carries the first A32 pull request. Open `/scenes` by typing it into the address bar; nothing links to it. Leave reduce motion off for W1, or the movers stand still and the count means nothing. Let the screen stay on for the 10 seconds. The Scene list fills in only after the count, so the other places never load while it runs. **If W1 fails, stop:** the D128 fallback (baking the still art) goes to Joshua by MCQ before the second pull request.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| W1 | `/scenes` opens on the bar's evening, tall. The panel shows "Shown in N ms" at 2000 or under, then after 10 seconds "N fps" at 50 or more, and Pass. Write both numbers down (D128, Q20) | [x] | [ ] | 5 Dec 2026 12:54 IST, S23, Chrome, version `88363b87`: shown in 1043 ms, 58 fps, Pass |
| W1b | The same for the wide scene, which an S23 shows in landscape (about 780 px wide, past the 700 px breakpoint) and which has the edge filter over the whole screen: open `/scenes?shape=wide`, wait 10 seconds, write both numbers down. Both W1 and W1b must pass (D128) | [x] | [ ] | 5 Dec 2026, S23, Chrome, version `88363b87`, landscape: passed (Joshua; numbers not written down). Laptop, not the gate (5 Dec 2026, version `88363b87`, MacBook, Brave, wide): shown in 548 ms and 528 ms, 59 fps (the 60 Hz screen's limit), Pass |
| W2 | The filter coffee's four bands, tall (pick each in the Scene list): each looks like its mockup in `docs/mockups/places/coffee-four.html`, with its movers moving (steam on every band). Write down the fps the panel shows for the morning and the evening, whose vehicles and rain move under the edge filter | [x] | [ ] | S23 (5 Dec 2026 12:54-12:55 IST, Chrome, version `88363b87`, tall): morning 543 ms 59 fps, day 519 ms 59 fps, evening 537 ms 59 fps, night 490 ms 59 fps, all Pass; all four look like the mockups, movers moving (Joshua). Laptop, not the gate, not the gate (5 Dec 2026, version `88363b87`, MacBook, Brave, wide): morning 461 ms, day 429 ms, evening 443 ms, night 411 ms, all 59 fps and Pass; all four look like the mockups |
| W6 | A34 (D137): the gate again on the bar seated on the floor. `/scenes` on the bar's evening, tall, after the deploy that carries it: "Shown in N ms" at 2000 or under and "N fps" at 50 or more after 10 seconds, Pass. The first open after the deploy is the one that counts, not a refresh (D137, revised 6 Dec 2026). Write both numbers down for every run. Pull request 2 does not merge until W6 and W7 pass | [x] | [ ] | 6 Dec 2026, S23, Chrome, version `bed18c54`, first open: bar evening tall shown in 1037 ms, 59 fps, Pass (numbers from the plan ledger; superseded for the A35 bar by W8) |
| W7 | A34 (D137): the same for the wide scene in landscape, `/scenes?shape=wide`. The first open counts, as in W6. Write both numbers down | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, wide landscape: bar evening shown in 678 ms, 59 fps, Pass (numbers by Joshua) |
| W8 | A35 (D145): the bar's own tall scene, evening (heaviest band: 3834 elements counted 8 Dec 2026; morning 924, day 2174, night 2029; the gated wide evening was 3351 in A32). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: bar evening shown in 857 ms, 58 fps, Pass; looked right (Joshua) |
| W9 | A35 (D145): the filter coffee's own tall scene, heaviest band is night (557 elements counted 8 Dec 2026; morning 309, day 371, evening 313). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: filter coffee night shown in 709 ms, 59 fps, Pass; looked right (Joshua) |
| W10 | A35 (D145): the beach's own tall scene, heaviest band is night (177 elements counted 8 Dec 2026; morning 103, day 105, evening 144). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: beach night shown in 515 ms, 59 fps, Pass. Joshua: the hanging diya's glow reads as a sun and hides the moon; he chose option A of `beach-night-moon.html` (A36, D147): glow gone, moon in its place. Ported in `cb01949`. Run again (D149), S23, Chrome, version `2910cef9`, first open after the deploy, 9 Dec 2026: shown in 1802 ms, 59 fps, Pass (under 2000 ms but slower than the 515 ms of the old drawing; the first run was not repeated, so it is not known whether this is the drawing or a slow first load); Joshua confirmed it is the new image. Same first S23 run (`6dcdb6d3`), wide beach night (not a gate row): shown in 556 ms, 59 fps, Pass; its look is not checked (Q27) |
| W11 | A35 (D145): the metro's own tall scene, heaviest band is night (341 elements counted 8 Dec 2026; morning 117, day 118, evening 188). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: metro night shown in 493 ms, 59 fps, Pass; looked right (Joshua) |
| W12 | A35 (D145): the Big Temple's own tall scene, heaviest band is night (270 elements counted 8 Dec 2026; morning 197, day 198, evening 214). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: Big Temple night shown in 1240 ms, 59 fps, Pass; looked right (Joshua) |
| W13 | A35 (D145): the tea hills' own tall scene, heaviest band is night (248 elements counted 8 Dec 2026; morning 145, day 153, evening 179). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: tea hills night shown in 621 ms, 59 fps, Pass; looked right (Joshua) |
| W14 | A35 (D145): the procession's own tall scene, heaviest band is night (643 elements counted 8 Dec 2026; morning 544, day 546, evening 579). `/scenes` after the deploy that carries it: "Shown in N ms" at 2000 or under, "N fps" at 50 or more after 10 seconds, Pass. The first open counts, not a refresh. Write both numbers down and the band's element count. The hero stands in the free strip under the piles with the real table on top (D139) | [x] | [ ] | S23, Chrome, version `6dcdb6d3`, first open after the deploy, 9 Dec 2026, between 9:50 and 9:58 IST, tall: procession night shown in 608 ms, 59 fps, Pass; looked right (Joshua) |
| W15 | A32 Task 15 (the plan's W3): the table shows today's place in the current band, on the laptop and on the S23. The place is the weekday's (Mon metro, Tue Big Temple, Wed tea hills, Thu filter coffee, Fri procession, Sat bar, Sun beach); the band changes at 05:00, 10:00, 16:00 and 21:00 | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |
| W16 | A32 Task 15 (the plan's W4): the table's scene mover moves (the weekday's mover, e.g. the metro's train, the coffee steam, the beach's wave line) | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |
| W17 | A32 Task 15 (the plan's W5): with Android's "Remove animations" on, the scene shows and nothing moves | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |
| W18 | A32 Task 15 (the plan's W6): Home rows show no place picture (D130) | [x] | [ ] | Passed, recorded 10 Dec 2026 (Joshua) |

### Unmaiya?, the bluff-catcher (A37, D150–D158)

Run on the S23 and one other seat (the laptop), in a two-player game with the signature cards on. Deal the card in by playing until one of you holds Unmaiya? (two are in the 118).

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| U1 | The Unmaiya? card in the hand: the doubter peeking round the wall, the side-eye corner symbol top left and bottom right, the name fully inside its pill and clear of both corners (D158; its name is font 9.5, every other name 12) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U2 | Facing a Neraiya just played at you, Unmaiya? is raised and tappable; facing a Neraiya you stacked on, a bounced stack, or no stack, it lies dimmed and a tap does nothing (D151) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U3 | Tapping it opens the colour picker; picking a colour plays it, the card flies to the pile, and the last-move line ends in the bluff word or the honest word (D153–D156) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U4 | After a caught bluff the Neraiya player's backs fly to them (4) and the caller gets none; after an honest Neraiya the caller's backs fly (8) and the turn skips them (D153, D154, A40) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U5 | The other seat's screen shows the same line and the same flights, and neither screen ever shows a card it should not (D29, D155) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U7 | As your only card with no stack facing you, Unmaiya? is raised, takes a colour and wins the game (A40, D151) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |
| U6 | Q29: after a few games, do two copies in the deck, a caught bluff costing the Neraiya player 4 and an honest Neraiya costing the caller 8 feel right? Write what you think; the constants are `NERAIYA_DRAW` and `UNMAIYA_EXTRA_DRAW` | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `592808a8` |

### Table polish (A42, D162–D164)

Run on the S23 and one other seat (the laptop), in a two-player game.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| R1 | Play a +2 (Neraiya stack) at the other seat. On their screen the Take button is gone for you and a greyed Draw shows; the +N badge stays. On the screen that must take, Take N shows and works (D163). Check both devices | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `84d71d8b` |
| R2 | When a game ends with a winner, the result card shows the winner and one row per seated player with that player's wins in this room; cards left are gone (D162) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `84d71d8b` |
| R3 | Rematch and win again: the tally goes up by one for the winner and the other count stays; both screens show the same numbers (D162) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `84d71d8b` |
| R4 | Unmaiya? at the phone hand size: the name reads clearly at 10.5 and clears both corner symbols. Compare with `docs/mockups/cards/unmaiya-name-size.html`, option A (D164) | [x] | [ ] | 9 Dec 2026, S23 and laptop, version `84d71d8b` |

### The cards tidied (A46, D182-D186)

Run on the S23 after the deploy that carries it, with the signature cards on.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| CT1 | A hand holding Thirumbu, Rainbow da and Addi venuma: no name touches a corner symbol, and the tiny rainbow and Kovam's teeth read at hand size (D182, D183) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| CT2 | The same cards on the pile and in the result screen look like `docs/mockups/cards/tidy-final.html` (D184, D185) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |

### Home and your profile (A45 Part 1 and A47, D167–D173, D187–D191)

After deploying A45 Part 1, in the installed app.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| HP1 | Home shows today's place behind the sheet, and it moves smoothly (Q34) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP2 | Your avatar opens the profile; Android's Back returns to Home. From Card album, Back goes to the profile, then Home | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP3 | "Turn on notifications" on Home turns them on and the strip disappears; the profile shows "Notifications on" | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP4 | Card album and How to play read well | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP5 | With three or more games, Home shows one and "All N games", and the scene stays in view; the button opens the list, and Android's Back returns to Home (D187, D188) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP6 | In Chrome, not the installed app: the profile's "Add to home screen" opens Chrome's install box, or the "Install Onnu" steps (D190) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |
| HP7 | Profile, Link a device, then Android's Back: the profile, not Home (D191) | [x] | [ ] | 10 Dec 2026, S23 (Joshua) |

### Her note and pet names (A45 Part 2 and A48, D174–D178, D192–D195)

After deploying, with `WELCOME_KEY` set. Use a test link before reveal day; the real one replaces it (D194).

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| WL1 | `pnpm --filter @onnu/server welcome` gives a link and never shows the key. Opened on a device with no player: the envelope, then on a tap the letter, both reading well (D176, D177) | [x] | [ ] | 10 Dec 2026, laptop private window and S23 (Joshua) |
| WL2 | Continue, name and avatar: the new player lands in a lobby the sender hosts, and it is in the sender's Your games (D177) | [x] | [ ] | 10 Dec 2026, laptop private window and S23 (Joshua) |
| WL3 | Pet names show on Home, the lobby, the table, the result card and the turn notification, on both phones. The sender's app, left open, picks them up on return (D175, D195) | [x] | [ ] | 10 Dec 2026, laptop private window and S23 (Joshua) |
| WL4 | Retired 12 Dec 2026: it checked editing a pet name, which A52 removed | [ ] | [ ] | Not run |
| WL5 | Profile, A note: the letter again; Android's Back returns to the profile (D178) | [x] | [ ] | 12 Dec 2026, S23 incognito tab (Joshua) |
| WL6 | After the deploy, both of the pair see each other's profile name on Home, the lobby, the table, the result card, Score and the turn notification; Edit asks for one name (A52, D220) | [x] | [ ] | 12 Dec 2026, phone and laptop. Replaces WL3 |
| WL6 | The used link, opened on the phone that used it, goes straight Home; opened on another device with no player it says the link has been used (D192) | [x] | [ ] | 10 Dec 2026, laptop private window and S23 (Joshua) |

### Forced cards, wild Kovam and the pop-ups (A49, D197-D211)

Phone and laptop in the same game, after the deploy.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| F1 | Play Addi venuma with no stack at the phone: the phone shows "Addi venuma! Take 1 card" and a Take 1 button, nothing else can be tapped, and the card flies in on the tap. It is still the phone's turn | [x] | [ ] | |
| F2 | The laptop shows "<name> has to take 1" until the phone takes | [x] | [ ] | |
| F3 | Kovam from the laptop: colour first, then the pop-up; the chosen card is outlined; Cancel takes back the whole play. The phone takes the card and can then play numbers only | [x] | [ ] | |
| F4 | Kovam from the phone with a big hand: every card is easy to tap and the pop-up scrolls if it is taller than the screen | [x] | [ ] | |
| F5 | Kovam with three cards: the pop-up has the Onnu! toggle, and using it leaves nothing to catch | [x] | [ ] | |
| F6 | Close the app on the phone, catch it from the laptop, open it again: the "You got caught!" pop-up is there and goes on OK | [x] | [ ] | |
| F7 | With the app closed, throw a Kovam at the phone: the ping says "Kovam! You have 1 card to take" | [x] | [ ] | |
| F8 | Play a wild as the last card: it goes straight down with no colour asked | [x] | [ ] | |
| F9 | A game left open from before the deploy loads and plays on, old Kovam cards included | [x] | [ ] | |

### Scores (A45 Part 3 and A50, D179-D181, D212-D218)

Phone and laptop in the same game, after the deploy.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| SC1 | The profile's Score tile shows a score, and a tap opens the Score screen; Android's Back returns to the profile | [x] | [ ] | 12 Dec 2026 |
| SC2 | Finish a game with the laptop, open Score: the winner's number is one higher | [x] | [ ] | 12 Dec 2026 |
| SC3 | Win twice in a row: "You have won 2 in a row" appears | [x] | [ ] | 12 Dec 2026 |
| SC4 | End a game from the menu: no number changes | [x] | [ ] | 12 Dec 2026 |
| SC5 | Catch the laptop with Deiiii!, then finish that game: its "times caught" is one higher on the laptop | [x] | [ ] | 12 Dec 2026 |
| SC6 | A game left open from before the deploy finishes and counts | [ ] | [ ] | Not run: no game was left open from before the deploy |
| SC7 | Nothing on the Score screen or the tile touches or runs off at the phone's width | [x] | [ ] | 12 Dec 2026 |
| RM1 | A caught player sees the cards land first, then "You got caught!" (D224) | [x] | [ ] | 12 Dec 2026, after the d32f897 deploy (Joshua) |
| RM2 | A taken Kovam throw flies from the thrower, not the deck, on both screens (D225) | [x] | [ ] | 12 Dec 2026, after the d32f897 deploy (Joshua) |
| RM3 | The Score tile and page look as before (D226). Long score and screen reader not run | [x] | [ ] | 12 Dec 2026, after the d32f897 deploy (Joshua) |

### New avatars (A54, D228-D236)

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| AV1 | The name screen and Edit show the eight painted characters | [x] | [ ] | 13 Dec 2026, after the 9e62339 deploy (version `9e82dc4d`) (Joshua) |
| AV2 | In the lobby an away player sleeps (grey disc, z marks); a present one does not | [x] | [ ] | 13 Dec 2026, after the 9e62339 deploy (version `9e82dc4d`) (Joshua) |
| AV3 | On your turn your character stands above your hand, eager, with a short hop, and covers nothing | [x] | [ ] | 13 Dec 2026, after the 9e62339 deploy (version `9e82dc4d`) (Joshua) |
| AV4 | After taking 4 or more cards that player cries for about three seconds | [x] | [ ] | 13 Dec 2026, after the 9e62339 deploy (version `9e82dc4d`) (Joshua) |
| AV5 | With Android's "Remove animations" on, nothing on a character moves | [x] | [ ] | 13 Dec 2026, after the 9e62339 deploy (version `9e82dc4d`) (Joshua) |
| AV6 | The table stays smooth with six players | [ ] | [ ] | Not run, 13 Dec 2026 (Joshua) |

### Older review minors (A56, D237-D239)

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| OM1 | In Chrome, open the site's `/me/score` address directly, tap once on the page, then Android's Back goes to the profile and again to Home | [x] | [ ] | 13 Dec 2026, after the 0247b02 deploy. Save from the edit screen worked too (Joshua) |

## 3. iPhone, if a test iPhone is available

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| I1 | Opening a room link in Safari with no name shows the add-to-home-screen steps before the name screen | [ ] | [ ] | Not run (no test iPhone yet) |
| I2 | Add to Home Screen from Safari's share sheet; the icon is the Onnu card back | [ ] | [ ] | Not run (no test iPhone yet) |
| I3 | Open from the icon: it opens the same room link | [ ] | [ ] | Not run (no test iPhone yet). Also checks D93: the iPhone keeps the manifest with no `start_url` |
| I4 | **Q6:** the home-screen app starts with no name (its storage is apart from Safari's). Write the iOS version | [ ] | [ ] | Not run (no test iPhone yet) |
| I5 | Make a name inside the app, or link it to Player A by typed code ("I have a code"); it joins the room | [ ] | [ ] | Not run (no test iPhone yet) |
| I6 | Turn on pings inside the app, on its first launch; with the app closed, a move by the other player gives a turn ping | [ ] | [ ] | Not run (no test iPhone yet) |
| I7 | "Play in Safari instead" in Safari: the name screen shows and the steps do not come back | [ ] | [ ] | Not run (no test iPhone yet) |
| I8 | Leave a turn ping unread until the 4-hour reminder replaces it (same tag, D67): the reminder still buzzes. Safari's support for `renotify` is not confirmed, so this is the check that answers it | [ ] | [ ] | Added 3 Dec 2026 (A20). Not run (no test iPhone yet) |

## 4. Results

| Date | Device and OS | Checks passed | Checks failed | Q6 answer |
|---|---|---|---|---|
| 28 Nov 2026 | MacBook, macOS 27.2.1, Brave 1.100.59 (Chromium 158.0.8127.92) | Section 1, all 8 | None | — |
| 28 Nov 2026 | Samsung Galaxy S23, Android 17, Chrome 158.0.8127.42 | A1–A7, A11 | None. A8 and A9 inconclusive; A10 and A12 not run; Chrome flagged the A7 ping (Q8) | — |
| 2 Dec 2026 | Samsung Galaxy S23, Android 17, Chrome, installed Onnu app | A8 | None. A9 not tested; the 2-hour app open skipped on purpose (A19) | — |
| 3 Dec 2026 | Samsung Galaxy S23, Android 17, Chrome, installed Onnu app, version `460c0a13` | M1–M8 (A18's menu and End game) | None. A9 not rerun, by choice (A20) | — |
| 9 Dec 2026 | Samsung Galaxy S23, Android 17, Chrome, and the laptop, version `592808a8` | U1–U7 (Unmaiya?, A37) | None. Q29 answered: feels right | — |
| 9 Dec 2026 | Samsung Galaxy S23, Android 17, Chrome, and the laptop, version `84d71d8b` | R1–R4 (A42 table polish) | None | — |
| 10 Dec 2026 | Phone and laptop, after the A49 deploy | F1–F9 (A49) | None | — |
| 12 Dec 2026 | Phone and laptop, after the scores deploy | SC1–SC5, SC7 (A45 Part 3, A50) | None. SC6 not run: no game open from before the deploy | — |
| — | iPhone | Not run (I1–I8) | — | Open (Q6) |

### Reveal day (A57 to A59)

Run on 14 Dec 2026 or later, after the wipe and the deploy. Do not open the real link past the letter on any device of Joshua's.

| # | Check | Pass | Fail | Notes |
|---|---|---|---|---|
| RV1 | The real link opened in a private window shows the envelope, then the letter; stop there | [ ] | [ ] | |
| RV2 | A first game is played to a result | [ ] | [ ] | |
| RV3 | On an iPhone, the home-screen app opened from the welcome path shows the letter, not "Open your link again" (Q33) | [ ] | [ ] | |
| RV4 | After a phone sleeps during the other player's turn, their move shows within a few seconds of waking (D247) | [ ] | [ ] | |

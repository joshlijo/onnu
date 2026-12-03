# Onnu: design spec

Status: approved by Joshua, 27 Nov 2026 · decisions made in a brainstorming session on 26–27 Nov 2026

## Amendments

| # | Date | Changes | Why |
|---|---|---|---|
| A1 | 27 Nov 2026 | D8: the smacked player still takes their turn after drawing 1 | The spec was silent; Joshua chose "a smack, not a skip" so Addi venuma stays weaker than Poda |
| A2 | 27 Nov 2026 | D31: pnpm instead of npm, Prettier, Node >=24 (CI on 24 LTS), plans directly in `docs/` | Joshua chose pnpm for strict dependencies (catches undeclared imports) |
| A3 | 27 Nov 2026 | D1: you may draw even when you hold a playable card. D8: after a bounced stack is taken, the player after the taker plays next. D10: a winning Addi venuma still bounces or smacks. Plan 1 Tasks 7–9 pin each with a test | The spec was silent or literal-only; raised while writing Plan 1. Joshua chose the recommended option each time |
| A4 | 27 Nov 2026 | D21: spike passed on the free plan on 27 Nov 2026: WebSocket echo, alarm while connected, alarm while nobody connected. D21's status changes from provisional-until-spike to evidence (Plan 1 Task 4) | `spikes/do-websocket-alarm` deployed by Joshua to a free account; `check-deployed.mjs` printed 5/5 PASS |
| A5 | 27 Nov 2026 | D21: a 5-minute alarm fired on the free plan after 330 s with nobody connected (`check-deployed.mjs --long`, 7/7 PASS), and a local test shows a pending alarm survives the object being unloaded (`evictDurableObject`). Spike alarm cap raised from 60 s to 600 s for this | The 20 s check in A4 did not show an alarm waking an idle object, which D13's 72-hour expiry needs. Cloudflare does not report whether the object was unloaded during the wait, so the unload case rests on the local test |
| A6 | 27 Nov 2026 | New D34–D43 (the game server, Plan 2). D10: a dead game ends, fewest cards wins (D40). D12: "one open game per set" is enforced at Start (D36). D14: moves into Phase 1, server side (D39). D15: "the loser" is the player with the most cards (D38). D21: a Directory Durable Object joins the per-room objects (D34). Q4 and Q5 answered. Conflicts C4 and C5 added | Plan 2 brainstorm, 27 Nov 2026. The handoff's six decisions; Joshua chose the recommended option each time and accepted Claude's calls in D43 |
| A7 | 27 Nov 2026 | D42: the schema version lives in a one-row `schema_meta` table, not `PRAGMA user_version`. Plan 2 Tasks 5 and 7 (`migrateDirectory`, `migrateRoom`) follow it | Durable Object SQLite refuses `PRAGMA user_version` with `SQLITE_AUTH`, read or write (Plan 2 Task 5: every Directory call failed with it, 27/27 tests passed without it). Joshua chose the table over a storage KV key or no version |
| A8 | 27 Nov 2026 | D41: new error code `try_again` when a Directory call fails during hello, Start or a rematch; the socket stays open, and a failed claim release after a finish is ignored (D43 already tolerates a stuck claim). D43: the host's seat is kept free in the lobby until the host joins | Plan 2's final review: an error inside `blockConcurrencyWhile` resets the whole Room object, and a host who arrived after six others could run the lobby from the waiting list. Joshua chose the recommended option both times |
| A9 | 27 Nov 2026 | New D44–D60 (the Phase 1 web app, Plan 3). D23: the playable "glow" is drawn flat, as a lift with the rest dimmed, because D18 bans glows (D56). D30: the Playwright game runs as its own CI job, `pnpm e2e`, outside `pnpm check` (D53) | Plan 3 brainstorm, 27 Nov 2026, after a local smoke test of the server passed 9/9 checks. Joshua chose the recommended option for every question |
| A10 | 27 Nov 2026 | D52: `vite` is `~8.3.8`, not 8.4.0. Plan 3 Task 2's install line follows it | vite 8.4.0 was published on 26 Nov 2026 at 16:29 IST, inside pnpm's minimum-release-age window, and the install wrote a `minimumReleaseAgeExclude` entry to get past that supply-chain guard. Joshua chose 8.3.8 (published 11 Nov 2026) with no exclusion, and moving up once 8.4.0 has aged |
| A11 | 27 Nov 2026 | D56: unplayable cards are washed out with a flat paper layer and stay solid, instead of 45% opacity. D49: a failed HTTP response whose body is not JSON (a proxy or edge error page) shows the network line, not `bad_message`. New D61: a last-move line and status chips on the table. Plan 3 Tasks 7 and 8 follow them | Joshua's visual check of the live table: overlapping dimmed cards showed through each other; with the server down the identity screen said "Something went wrong"; nothing said what the other player had just done. Joshua chose the recommended option each time |
| A12 | 27 Nov 2026 | New D62–D81 (the phone, Plan 4). D12: "on the page" means a visible page (D63). D13: expiry applies to every open game, pings go only to away players, quiet hours 23:00–08:00 IST, the warning gives the expiry time (D66–D68). D16: linking by QR plus a typed one-time code, one token per device (D76, D77). D26: in Phase 2 the iPhone steps come before the identity screen (D75). D28: shaped by D69–D74. D32: Phase 2 ends with Joshua's first deploy (D80). D35: the token is looked up per device (D77). D37: a third reason, `expired`. Conflicts C6–C9, Q6 and Q7 added | Plan 4 brainstorm, 27 Nov 2026. Joshua chose the recommended option for every question, including the four the builder check raised (owed pings, a held warning riding along, the gate's flag and its iOS-wide scope) |
| A13 | 27 Nov 2026 | D73: the service worker is built by its own small Vite config as one classic file, not as a second entry. D78 and Q7: the QR package is `uqr` 0.1.3. D66: `expired` is a rules-package `EndReason` set by a pure `expireGame`. D72: the browser reads the VAPID public key from `GET /api/push-key`. D62: the commit order is presence, Web Push on the server, the alarm and expiry, the PWA and iPhone path, device linking | Plan 4 file mapping: a shared Rollup build can split code into a chunk the worker must import, which needs a module service worker; the result card reads `endReason` from the views; in D62's order the alarm commit would call a `Directory.ping` that did not exist yet. Joshua chose the recommended option each time |
| A14 | 27 Nov 2026 | D63: the browser sends `presence` once its hello is answered (the first `room` frame on that socket), not straight after the hello. Plan 4 Task 2's test follows it | Plan 4 Task 2: a hello answered with `try_again` leaves no session, so a presence frame sent right behind it broke D35's hello-first rule and closed the socket with 4401, which the web shows as an unknown token. Joshua chose the recommended option |
| A15 | 28 Nov 2026 | D63: a visible socket counts as here only while it shows signs of life. The browser sends a heartbeat every 30 s while its page is visible; the runtime answers it (`setWebSocketAutoResponse`) without waking the Room; 90 s with no frame and no heartbeat reads as away. A broken socket (`webSocketError`) is away like a closed one. D67: because silence makes a player away with no event, each alarm also sends what is owed, and the Room looks again every 5 minutes while a ping is owed. D68: an event that fell due inside quiet hours is held even when a late alarm runs it after 08:00 | Plan 4 whole-branch review: Wi-Fi that drops sends no close, so a phone stayed here and lost its turn ping (turn pings are never owed). Joshua chose the heartbeat over pagehide events or measuring only |
| A16 | 28 Nov 2026 | D80: the first deploy is done (pings off first, then the VAPID secret and both vars, deployed again; `GET /api/push-key` answers 200 with the public key, so the secret is its pair). The two vars live in `wrangler.jsonc` on the docs branch, not only on the deploying laptop. The phone checklist is partly done: section 1 all passed; Android A1–A7 and A11 passed; A8 and A9 (the 4-hour reminder) inconclusive; A10, A12 and the iPhone section not run. Results are in the checklist. New Q8: Chrome on Android hid one turn ping behind its "Possible spam" warning. Q6 comes first in Phase 3: Joshua expects the reveal phone to be an iPhone. D51's placeholder labels were seen live and stay until Phase 3 | Joshua's first deploy and phone check, 28 Nov 2026. A server test assumed the repo's vars were empty and failed once they were set; it now sets an empty origin itself. Joshua chose the recommended option each time, including keeping the vars in git (the repo is private) and recording the reminder as inconclusive rather than failed |
| A17 | 2 Dec 2026 | New D82–D85 (evidence for the missing 4-hour reminder). New C10: `console` is allowed in `apps/server/src/push/push-log.ts` only; `quality.md` and the ESLint config say so. D69 and D70: their failures stay best effort, but each Directory ping now writes one log line (D83). New Q9 and Q10 | A8's reminder never arrived: not even overnight, with Player A on the phone only (Joshua, 2 Dec 2026). A server replay of the A8 timeline passes 3/3, so the Room decides to send it; what happened next left no trace. Joshua chose evidence before any fix, and every option here by MCQ |
| A18 | 2 Dec 2026 | New D86–D88: a corner menu with Home on the lobby and table, the host can end a game, and one ending with no winner shared with expiry. D37: reason `ended` added. D66: `expireGame` becomes `endWithoutWinner` | On 2 Dec 2026 the installed app had no way out of its room (D73 opens the install page and there is no address bar), and a game whose other player had closed a guest window could not move for 3 days. Joshua chose each option by MCQ, with mockups for the menu and the gone-host case |
| A19 | 2 Dec 2026 | D85: the A8 rerun is done. A8 passed: the reminder ran at 20:15:52 IST, 4 hours after A's turn began at 16:15:52, and D83's line read `devices: 1`, `sent`, status 201, host `fcm.googleapis.com`; the S23 buzzed. A9 not tested (see the checklist). The 2-hour app open was skipped on purpose. Q9 answered: Android had blocked notifications for the installed Onnu app, so the phone had no subscription. Q10 stays open. | The rerun's evidence (Workers Logs, deploy `2d6f5068`). `wrangler tail` dropped from about 20:10 to 21:16 IST, so the reminder line was read from the dashboard. Joshua chose to skip the 2-hour app open (server tests R1–R3 cover it) and to record A9 as not tested rather than passed |
| A20 | 3 Dec 2026 | D86 and D87: checked on a real phone. All 8 new checklist rows (M1–M8) passed on the S23's installed app, version `460c0a13`. D85: A9 is not rerun, by choice; our side is covered by `apps/web/test/notification.test.ts:48` (the tag is the room, `renotify: true`), and only Chrome's own handling is untested. Checklist section 3 gains I8: a reminder replacing an unread turn ping still buzzes on the iPhone | Joshua's phone check of A18, 3 Dec 2026 (about 01:00 IST). A9 needs a turn started between 08:00 and 18:00 IST and tests Chrome more than Onnu, so Joshua chose not to rerun it on Android. Safari's support for `renotify` is not confirmed, so I8 is checked with the Q6 iPhone checks |

## Bottom line

Onnu is a private web card game for Joshua and Kanmani (and up to four friends) in the "match colour or number" family, with its own name, art and signature cards built from words in their chats. It replaces a Discord card game they loved that has gone. It is a surprise: she sees it only once it is polished. It runs for ₹0 on Cloudflare (one Durable Object per game), works live or turn-by-turn on phones and laptops, and is built with the same guardrails as fragrance-medusa (CLAUDE.md, AGENTS.md, rules, specs, plans, `npm run check`).

## Context

- New project. Nothing exists yet. Planned location: `~/code/onnu`, a private repo on Joshua's personal GitHub (not the finesseink org).
- Visual reference: the mockup artifact "Onnu Card Set" (claude.ai/artifact/4WNK8eSWwHEBEHEwNq9CMm, private). Its card drawings, colours and tables are the approved direction; exact pixels are not.
- Personal words come from the couple's WhatsApp chat (Aug–Nov 2026). That chat is never copied into the repo; only the chosen words and the welcome note are.
- Trade dress: the game is an original design in a public genre. It must not use another card game's name, logo, card art or layout. "Onnu" means "one" in spoken Tamil and Malayalam.

### Conflicts found before writing

| # | Conflict | Resolution |
|---|---|---|
| C1 | Joshua first picked Colyseus on Node (D20). Free hosting rules out a long-running Node server. | Joshua chose Cloudflare (D21) knowing it replaces Colyseus. D20 is marked revised. |
| C2 | "Web only" (Joshua) vs "home-screen app" (Joshua). | No conflict: the home-screen app is the same web app installed as a PWA. No app store. |
| C3 | Kovam rule "facing a stack, they must take it" (D9) can never happen, because Kovam cannot be played on a stack. | Clause dropped as redundant (Claude's call). Behaviour is unchanged. |
| C4 | Q5's game key (sorted player ids, hashed) only exists once everyone has joined, and changes when a D14 spectator is dealt in; a room link must exist before anyone joins. (Found 27 Nov 2026, A6) | The link carries a random room id; the hashed key is only an index for D12 (D36). |
| C5 | D21 puts everything in "one Durable Object per game", but a D16 token and the D12 "one open game" check span games. (Found 27 Nov 2026, A6) | A single Directory Durable Object holds players, tokens and the D12 claims (D34, Joshua). |
| C6 | D16's QR code is a URL, and D35 says the token never sits in a URL. (Found 27 Nov 2026, A12) | The QR carries a one-time, 5-minute code in the URL fragment, exchanged for a new device token (D76, D77). |
| C7 | The server would write D13's ping words, but personal words live only in `apps/web/src/content/`. (Found 27 Nov 2026, A12) | The server sends codes; the service worker, built from `apps/web`, turns them into words (D71). |
| C8 | D26 shows the iPhone steps after the welcome note, but an iPhone keeps the home-screen app's storage apart from Safari's, so a name made in Safari would not reach the app. (Found 27 Nov 2026, A12) | In Phase 2 the steps come before the identity screen (D75); Q6 verifies the storage split. |
| C9 | D13's "This game ends tonight" fires 12 hours before expiry, which can fall at any hour. (Found 27 Nov 2026, A12) | The warning's words give the expiry time (D67). |
| C10 | D83 logs one line per push, but `quality.md` and ESLint ban `console`. (Found 2 Dec 2026, A17) | One file, `apps/server/src/push/push-log.ts`, may call `console`, through a file-scoped ESLint override; `quality.md` names the exception (Joshua). |

## Goals, non-goals, anti-goals

**Goals**
1. She opens it and feels it was made for her: the name, the cards, the words are theirs.
2. Fast turns on a phone during a 10-minute work break, and long evening games on laptops.
3. The rules are exactly right, and tested: stacking, bouncing, the Onnu! call and the catch.
4. ₹0 a month to run.
5. A codebase Joshua can defend line by line, built with the same guardrails as fragrance-medusa.

**Non-goals**
- Public launch, accounts, monetisation, app stores, Discord integration.
- More than 6 players, AI opponents, chat.

**Anti-goals** (failure even if it works)
- It looks AI-generated: gradients, soft glows, generic templates. Everything is flat.
- It looks like, or names itself after, the original game.
- It leaks the surprise before reveal day (no asking her rules questions; no notifications to her device before reveal).
- Someone can see another player's hand.

## Approaches considered

| Approach | Trade-off | Outcome |
|---|---|---|
| A. React + Node + Colyseus on Fly.io | Simplest model; ~₹340/month at about ₹88 to $1 (Fly 512 MB) | Rejected by Joshua for cost |
| B. All on Vercel | Free front end, but WebSockets close after about 5 minutes and land on different instances, so Colyseus cannot run; most custom code | Rejected |
| C. All on Cloudflare: Worker + one Durable Object per game, SQLite inside, alarms for timers | ₹0; fits "one game per pair"; Cloudflare-specific runtime and test tooling; drops Colyseus | **Chosen (Joshua)** |
| D. Oracle always-free VM + Colyseus | ₹0 and keeps Colyseus, but self-managed and the free allowance was reportedly halved on 15 Jun 2026 | Rejected |

Sources for these numbers are listed in the Sources section at the end.

## Decisions

Status legend: **provisional** unless evidence is cited.

### Rules

**D1. Genre and core turn.** Players match the top card's colour, number or symbol, or play a wild. If you cannot play, you draw one card; if that card is playable you may play it straight away, otherwise your turn ends. You may also draw when you hold a playable card (keeping cards back is allowed); the "playable" glow is a hint, not a rule. **Clarified by A3 (27 Nov 2026).** · Why: the familiar shape, which they already know. · Options: draw until playable (rejected by Joshua); draw only when stuck (rejected by Joshua, A3). · Provisional. (Joshua)

**D2. Players.** 2 to 6. · Why: built for two, still works when friends join. · Options: just 2; up to 10. · Provisional. (Joshua)

**D3. Deck (116 cards).** Per colour (red, yellow, green, blue): one 0, two each of 1–9, two Poda, two Venda, two Konjo, one Kovam. Plus 4 Rainbow da, 4 Neraiya, 4 Addi venuma. · Why: classic odds plus the signature cards. · Options: more power cards; fewer numbers (~78). · Provisional. (Joshua; the count is Claude's arithmetic)

| Card | Plain meaning | Kind | Count |
|---|---|---|---|
| 0–9 | Number | Coloured | 76 |
| Poda | Skip | Coloured | 8 |
| Venda | Reverse (acts as Poda with two players) | Coloured | 8 |
| Konjo | +2 | Coloured | 8 |
| Kovam | Silent treatment (D9) | Coloured | 4 |
| Rainbow da | Wild: choose colour | Wild | 4 |
| Neraiya | Wild +4: choose colour | Wild | 4 |
| Addi venuma | Bounce a stack; with no stack, next player draws 1 (D8) | Wild | 4 |

**D4. Deal and start.** 7 cards each. Flip the top card to start; if it is not a number card, put it back and flip again. · Why: no first player starts on a penalty. · Provisional. (Claude's call)

**D5. Stacking.** Facing a Konjo, you may add a Konjo or a Neraiya. Facing a Neraiya, you may add only a Neraiya. A Konjo can never go on a Neraiya. If you cannot or will not stack, you draw the whole stack and lose your turn. · Why: Joshua's favourite rule; escalation without de-escalation. · Options: same-type only; anything on anything. · Provisional. (Joshua)

**D6. No +4 challenge.** Neraiya can be played at any time. · Why: stacking already gives it drama; the challenge rule is fiddly. · Provisional. (Claude's call, accepted)

**D7. Onnu! call and Deiiii! catch.** When a play leaves you with one card, an "Onnu!" button appears for you and a "Deiiii!" button for everyone else. If you tap Onnu! first, you are safe. If anyone taps Deiiii! first, you draw 4. The window closes when the next player makes a move (play or draw). In turn-by-turn play, the window stays open until that next move, so call before you leave. · Why: Joshua's call-out moment, with his penalty of 4. · Options: penalty 2; must declare before playing. · Provisional. (Joshua; "Deiiii!" name chosen 27 Nov)

**D8. Addi venuma (signature card, bounce).** When a stack is coming at you, play Addi venuma: the whole stack goes back to the player who played the last Konjo or Neraiya, and you choose the colour. That player may only answer with their own Addi venuma (it bounces back again) or take the whole stack. They cannot add Konjo or Neraiya to a bounced stack. Each bounce sends the stack back to whoever sent it to you. Whoever takes a stack loses their turn, and the player after them (in the current direction) plays next, so with seats A→B→C, if C bounces to B and B takes it, C plays next. **Clarified by A3 (27 Nov 2026).** With no stack coming at you, Addi venuma is a small smack: the next player draws 1 (this cannot be stacked on or bounced) and then still takes their turn as normal, and you choose the colour. **Clarified by A1 (27 Nov 2026).** · Why: pairs with stacking; the "Addi venuma?" joke; the small smack keeps its personality but is weak enough that you would rather save it for a bounce. · Options: stack on it or take it; must take it. With no stack: plain wild, acts as Venda, acts as Poda, guard card, playable only on a stack. · Provisional. (Joshua; no-stack rule decided 27 Nov)

**D9. Kovam (signature card, silent treatment).** Coloured, one per colour. After Kovam, the next player can play number cards only on their next turn (no Poda, Venda, Konjo, Kovam or any wild). If they have no number to play, they draw one as usual and may play it only if it is a number. Kovam cannot be played on a stack. · Why: the sulk, a set-up card that suits two players. · Options: everyone draws 1; +2 with no stacking; growing kovam. · Provisional. (Joshua; C3 removed a redundant clause)

**D10. Winning.** The first player to empty their hand wins. If the last card is Konjo or Neraiya, the next player still draws. If the last card is Addi venuma, it still bounces (the target draws the stack) or smacks (the next player draws 1). **Clarified by A3 (27 Nov 2026).** When the draw pile runs out, the discard pile (except its top card) is shuffled into a new draw pile. If both piles are empty and the game can no longer move, it ends: see D40. **Revised by A6 (27 Nov 2026):** the dead game was left open by Plan 1's review. · Provisional. (Claude's call)

**D11. Room rule toggles.** The host can switch stacking on or off, set the catch penalty to 2 or 4, and switch the signature cards (Addi venuma, Kovam) on or off. Defaults are as above. · Why: friends can play "normal" rules. · Provisional. (Joshua)

### Play and sessions

**D12. One game per group of players, live or turn-by-turn automatically.** Only one open game per set of players. If everyone is on the page it plays live; if someone leaves it continues turn-by-turn; when they return it is live again. "One open game" is enforced when the host taps Start (D36). **Revised by A6 (27 Nov 2026).** **Revised by A12 (27 Nov 2026):** "on the page" means a visible page; presence drives only pings and a dot (D63, D64). · Why: work-break games and evening games are the same game. · Options: pick a mode at the start; several games at once. · Provisional. (Joshua)

**D13. Expiry and reminders.** A turn-by-turn game expires 72 hours after the last move, with no winner. Pings: "Banni! Your turn" when your turn starts, one reminder after 4 hours, and "This game ends tonight" 12 hours before expiry. **Revised by A12 (27 Nov 2026):** expiry applies to every open game; pings go only to players who are away; pings due 23:00–08:00 IST wait until 08:00; the warning's words give the expiry time instead of "tonight" (D66–D68, C9). · Provisional. (Joshua)

**D14. Join mid-game.** Someone who opens the link mid-game watches, then is dealt in at the next rematch (up to 6 players). The server side is built in Phase 1 (Plan 2, D39). **Revised by A6 (27 Nov 2026).** · Provisional. (Joshua)

**D15. Rematch.** One tap, "Innoru game?", same people and seats. The loser goes first: the player with the most cards when the game ended (D38). **Revised by A6 (27 Nov 2026):** "loser" was undefined for 3–6 players. · Provisional. (Joshua for the label; Claude's call for "loser goes first"; Joshua for "most cards")

**D16. Identity: name and device.** Pick a name and avatar once and the device remembers you through a secret token. A second device is linked by scanning a QR code from the first. No passwords, no email. **Revised by A12 (27 Nov 2026):** the QR carries a one-time code that can also be typed, and each device gets its own token (D76, D77, C6). · Options: Google sign-in; name and PIN. · Provisional. (Joshua)

**D17. Seat titles.** You see a title for each person instead of their name. Joshua pre-sets the titles for reveal day (she sees "Kanna"; he sees "Kanmani"), and either of them can change their own later. Friends see plain names. · Provisional. (Joshua)

### Look and feel

**D18. Visual direction: Pastel ink, flat only.** Pale pastel cards with a deep outline and numbers in the same colour, Fredoka-style rounded type, hard flat "lip" shadows, no gradients and no blurred shadows. Number cards carry a doodle per colour (red heart, yellow star, green leaf, blue drop), so colour is never the only cue. Wild cards are trimmed in burnt orange (her favourite colour). The card back says "Onnu" with ஒன்று. · Why: "very, very cute" without looking AI-generated (Joshua's words). · Options: dark luxe, minimal light, glossy candy (all rejected). · Provisional. (Joshua)

**D19. Card characters (approved drawings in the mockup).**

| Card | Drawing |
|---|---|
| Poda | Puffed cheeks, blowing a little card away |
| Venda | Eyes shut, arrows circling round |
| Konjo | Smug face holding two small cards |
| Neraiya | Innocent smile, holding a gift with a +4 tag |
| Rainbow da | Flat four-colour rainbow between two clouds |
| Addi venuma | Smirking chappal with a blue strap and a bounce-back arrow |
| Kovam | Red-faced, steam puffs, zipped mouth |

The corner symbol stays on every power card, so the rule is readable at a glance. · Provisional. (Joshua)

**D22. Tables: day and night.** Paper hills with a sun from 06:00 to 18:00, and the stitched play mat on a dark dotted desk with a moon at night, by the device's local time. Both of them are in Bangalore (IST). · Provisional. (Joshua; the 06:00/18:00 boundaries are Claude's call)

**D23. Layout: laptop first, phone first-class.** A wide table with hover on laptops, and a portrait layout for phones. Playable cards glow, the rest dim, and the hand auto-sorts by colour then number. **Clarified by A9 (27 Nov 2026):** the "glow" is flat, so D18 holds: playable cards sit raised at full colour and the rest lie flat and dimmed (D56). · Provisional. (Joshua)

### Personal touches

**D24. In-game words.**

| Moment | What it says |
|---|---|
| Last card | "Onnu!" |
| Catch | "Deiiii!" |
| Taking a stack of 6 or more | "Paavam 😭" pops over the seat |
| Winner | "Hehehehe 😏" with "Kanmani wins 👑" / "Kanna wins 👑" underneath (seat title, D17) |
| Loser | A short rain of 💔💔💔 |
| Rematch | "Innoru game?" |
| Turn ping | "Banni! Your turn" |
| Game started 12:00–15:00 | A small "Did you eat?" card |
| After 23:30, between rounds | "Go sleep da" (never blocks play) |

· Provisional. (Joshua)

**D25. Reactions.** A tray of 😭 🫂 💔 😏 😂 😘 (their most-used emoji). The 🫂 flies across the table to the other seat. · Provisional. (Joshua)

**D26. Welcome note.** Shown once on her first open, before the lobby. Joshua wrote the text (below); it is used exactly as written and lives in a content file, not in code. It does not explain the name. On iPhone only, tapping "Banni" then shows a separate short screen with three steps to add Onnu to the home screen, because pings need that (D28). **Revised by A12 (27 Nov 2026):** in Phase 2 the steps screen comes before the identity screen, because the home-screen app does not share Safari's storage (D75, C8). Phase 3 places the welcome note before it. · Provisional. (Joshua, revised 27 Nov: his text replaces Claude's draft; iPhone steps moved to their own screen)

**D33. First-time card intros.** The first time a named card (Poda, Venda, Konjo, Neraiya, Rainbow da, Addi venuma, Kovam) reaches a player's hand, a small flip-over shows its drawing, its name and what it does. Each card shows once per player, then never again. This pays off the welcome note's "you will see what I mean very soon 👀". Phase 3. · Options: a card gallery in the lobby; no payoff. · Provisional. (Joshua)

### Extras (polish phase)

**D27. Extras list.** Scoreboard (wins this week, this month and all time, plus current streak), fun stats (biggest stack dealt, most drawn in one hit, times caught), emoji reactions (D25), sound effects with a mute toggle, nudge (shakes the other player's screen), big-moment effects (a live stack counter, banners on Poda and Venda, a win screen), and avatars with seat colours. · Provisional. (Joshua)

### Platform and engineering

**D20. Stack: TypeScript, React + Vite, rules engine as its own package.** **Revised (27 Nov 2026):** Colyseus is replaced by Cloudflare Durable Objects; see D21. The rest stands. · Provisional. (Joshua)

**D21. Hosting: all on Cloudflare, ₹0.** The front end is served as Worker static assets on a free `*.workers.dev` address. A Worker routes requests to one Durable Object per game. That Durable Object holds the game state, hands and scoreboard in its SQLite storage, holds players' WebSocket connections, and keeps one alarm for the next due timer (reminder, warning or expiry). · Evidence: the free plan supports SQLite-backed Durable Objects, 5 GB in total, 100,000 requests a day, alarms count as requests, and there is one alarm per object at a time (sources below); and a spike passed on the free plan on 27 Nov 2026: WebSocket echo, alarm while connected, alarm while nobody connected (`spikes/do-websocket-alarm`, SQLite-backed Durable Object, 5/5 checks PASS); and a 5-minute alarm that fired after 330 s idle with nobody connected (7/7 PASS), plus a local test that a pending alarm survives the object being unloaded (A5). · Options: Fly, Vercel, Oracle (see Approaches). · **Revised (27 Nov 2026)** by A4: was "provisional until a spike shows WebSockets and alarms working on a free account"; evidence extended by A5. **Revised by A6 (27 Nov 2026):** a second Durable Object class, the Directory, holds what spans games (D34); "per game" means per room (D36). (Joshua)

**D28. Home-screen app and pings.** An installable PWA with Web Push. Her iPhone gets pings only once the app is added to the home screen (iOS 16.4 or later); Joshua's Android gets them in the browser or the app. Push services cost nothing. **Revised by A12 (27 Nov 2026):** shaped by D69–D74. · Provisional. (Joshua: iPhone + Android)

**D29. Server is the authority.** The server shuffles with a cryptographic random source, keeps all hands, checks every move against the rules package, and sends each player only their own hand plus everyone's card counts. · Why: anti-goal, no peeking. · Provisional. (Claude's call)

**D30. Testing.** Unit tests for every rule in the rules package (stacking, bounce, Kovam, the Onnu!/Deiiii! window, reshuffle); server tests for joining, reconnecting, the live/turn-by-turn switch and alarms; one Playwright test that plays a full two-player game in two browsers. GitHub Actions runs all of it on every pull request. **Clarified by A9 (27 Nov 2026):** the Playwright game runs as its own CI job, `pnpm e2e`, so `pnpm check` stays fast and offline (D53). · Provisional. (Joshua)

**D31. Repo and guardrails.** `~/code/onnu`, a private repo on Joshua's GitHub. It gets the same setup as fragrance-medusa: CLAUDE.md that imports AGENTS.md, `.claude/rules/` (quality and security always loaded; topic rules for rules-engine, server and UI), specs and plans in `docs/`, feature branches, one commit per plan part, no co-author trailers, and `pnpm check` (format check, typecheck, lint, unit tests) as the definition of done. pnpm workspaces: `packages/rules`, `apps/server`, `apps/web`. Prettier enforces format (no semicolons, double quotes, 2-space indent). Node >=24 required; CI runs Node 24 LTS. Specs and plans live directly in `docs/`. **Revised by A2 (27 Nov 2026):** was npm workspaces and `npm run check`. Personal content (titles, welcome note, words) lives in `apps/web/src/content/`. · Provisional. (Joshua for the repo; the folder layout is Claude's call)

**D32. Phases.**

| Phase | Contents | Who sees it |
|---|---|---|
| 0 Guardrails | Repo, CLAUDE.md/AGENTS.md, rules, CI, this spec, a Cloudflare spike (WebSocket + alarm on the free plan) | Joshua |
| 1 MVP | Every card and rule (D1–D11), 2–6 players live, room link, identity, rematch, playable highlight + auto-sort, final card art and tables | Joshua, testing alone in two browsers |
| 2 Phone | Turn-by-turn (D12–D13), Web Push, PWA install, the iPhone path | Joshua (his phone, plus a test iPhone if one is available) |
| 3 Polish | Extras (D27), personal touches (D24–D25), welcome note and iPhone steps (D26), card intros (D33), sounds | Joshua |
| Reveal | She gets the link | Kanmani |

· Provisional. (Joshua: "rules first, phone stuff second", reveal after polish)

### Game server (Plan 2, A6)

**D34. Two Durable Object classes.** A single **Directory** object (`idFromName("directory")`) holds what spans games: players, hashed device tokens and the D36 claims. One **Room** object per room link (`idFromName(roomId)`) holds that room's members, game and results. The Worker only routes. · Why: D16 tokens and the D12 rule span games, and one product keeps one test setup and the free plan. · Options: Cloudflare D1 (a second product and test setup); signed tokens with no store (no revocation, a secret to keep, and D12 still needs a store). · Provisional. (Joshua)

**D35. Device token (D16).** `POST /api/players {name, avatar}` creates a random 128-bit player id and a random 256-bit token (base64url) and returns both once. The Directory stores only `SHA-256(token)`, because a random token needs no slow hash. The device keeps the token in `localStorage`. HTTP calls send it as `Authorization: Bearer`. A WebSocket proves it in its first frame, `{type:"hello", token}`: the Room hashes it, asks the Directory for the player, and keeps the player id on the socket (hibernation attachment). Any other first frame closes the socket. No hello timeout: an idle unauthenticated socket costs nothing while hibernated, and a timeout would need the alarm. QR linking of a second device is a later plan. **Revised by A12 (27 Nov 2026):** linking is D76; tokens are stored per device in a `devices` table (D77). · Why: the token never sits in a URL or a log. · Options: one-time ticket in the query string (two round trips, a ticket table); token in the query string (leaks into logs and history). · Provisional. (Joshua for the first frame; Claude's call for sizes, SHA-256 and no timeout)

**D36. Room link and one open game per set (Q5, D12).** `POST /api/rooms` (with a token) creates a room with a random 128-bit id (base64url) and makes the caller its host. The link carries that id. A Room never created this way refuses every socket with `room_not_found`, so a guessed link cannot start one. The set key is `SHA-256(sorted seated player ids joined by ",")` in hex. Every deal (Start, or a rematch) asks the Directory to claim the key for the seats about to play. If another open room holds it, the deal fails with `game_already_open` and that room's id, so the web app can link to it. A claim by the room that already holds it succeeds, so a retried claim is harmless. The claim is released when the game finishes (and, from Phase 2, when it expires); a release of a claim that is gone is a no-op. · Why: one open game per set without blocking a link before anyone joins. · Options: Start closes the older game (a tap can wipe a game in progress); not enforced until later. · Provisional. (Joshua)

**D37. Results, and a scoreboard per set of players (Q4).** Each finished game adds one row to the Room's `results` table: game number, set key, seat ids, winner (or none), cards left per seat, reason (`won`, `dead` or `expired`), finish time. **Revised by A12 (27 Nov 2026):** `expired` added (D66). **Revised by A18 (2 Dec 2026):** `ended` added (D87). The scoreboard screen and stats (D27) are Phase 3 and are computed from these rows, per set key. · Why: recording now means no migration later. · Provisional. (Claude's recommendation on Q4; Joshua)

**D38. Who goes first (D15).** The first game of a room: a seated player picked by the server's crypto rng (D29). A rematch: the player with the most cards when the last game ended; a tie is broken by the crypto rng among the tied. · Why: "loser" as people say it; with two players it is simply the other player. · Options: the seat after the winner; a random non-winner. · Provisional. (Joshua)

**D39. Spectators (D14) on the server.** A pure `toSpectatorView(state)` in `packages/rules` shows card counts, the top card, colour, turn, direction, stack, Kovam, the Onnu! window, rules and result, and no card id except the top card's. Someone who joins after Start, or a seventh person, is a `waiting` member and gets that view. At the next rematch, waiting members are seated in join order while seats remain (up to 6). · Why: cheap now, and it shapes the members table and rematch. · Options: refuse mid-game joins until a later plan; watch only, no deal-in. · Provisional. (Joshua)

**D40. A dead game ends (D10).** A move that should draw a card but gets none, because both piles are empty, counts as an empty draw (a `draw`, or a `take-stack` that draws nothing). Any card played or drawn resets the count. When the count reaches the number of seated players, the game finishes: the player with the fewest cards wins, and a tie means no winner. This is a rule in `packages/rules` (a new `GameState` field `emptyDraws` and an `endReason` of `won` or `dead`). · Why: without it a live game can loop for ever once nearly all 116 cards are in hands. · Options: end with no winner; leave it to D13 expiry (a live game hangs). · Provisional. (Joshua)

**D41. Messages.** JSON text frames only. Every client frame passes a strict validator (unknown fields and wrong types rejected) before anything else; moves then pass `parseMove`.

| Client to server | Who | Meaning |
|---|---|---|
| `{type:"hello", token}` | anyone, first frame only | prove identity (D35) and join the room |
| `{type:"move", move}` | seated | a `Move` without `playerId`; the server adds it from the socket, so nobody can act for someone else |
| `{type:"set-rules", rules}` | host, in the lobby | D11 toggles |
| `{type:"start"}` | host, in the lobby | deal the first game (D36, D38) |
| `{type:"rematch"}` | seated, after a finish | deal the next game (D15, D39) |

| Server to client | Meaning |
|---|---|
| `{type:"room", hostId, seats, waiting, rules, phase}` | names, avatars and seating; sent on join and on any change |
| `{type:"state", seq, view, event}` | the receiver's own `PlayerView` or a `SpectatorView`; `seq` rises by one per change; `event` is a safe summary of what just happened |
| `{type:"error", code, roomId?}` | a `RuleErrorCode` or a `ServerErrorCode`; `roomId` only with `game_already_open`; `try_again` when the Directory could not be reached (A8) |

`event` never holds a hidden card id: `played` carries the card (it is public on the pile), `drew` and `took-stack` carry counts only, `caught` names the catcher and target. · Why: the web app can animate a play, a "Paavam" take or a catch without guessing, and a reconnect just gets the view. · Options: full view only (the client guesses); deltas only (one missed frame desyncs the table). · Provisional. (Joshua for the event; Claude's call for the rest)

**D42. Storage schema.** Created with `CREATE TABLE IF NOT EXISTS`, versioned by a one-row `schema_meta (id, version)` table. **Revised by A7 (27 Nov 2026):** was `PRAGMA user_version`, which Durable Object SQLite refuses.

| Object | Table | Columns |
|---|---|---|
| Directory | `players` | `id` PK, `name`, `avatar`, `token_hash` UNIQUE, `created_at` |
| Directory | `open_games` | `set_key` PK, `room_id`, `claimed_at` |
| Room | `room` (one row) | `room_id`, `host_id`, `rules_json`, `phase` (lobby, playing, finished), `seq`, `game_number` |
| Room | `members` | `player_id` PK, `role` (seat, waiting), `seat_index`, `name`, `avatar`, `joined_at` |
| Room | `game` (one row) | `state_json`: the whole `GameState` |
| Room | `results` | as in D37 |

The game state is one JSON row, written in the same storage transaction as `seq`, and checked by a validator on read (no `as` cast). It is at most about 20 KB, far below the row limit. · Options: normalised card tables (many rows per move, hand-written mapping); the key-value storage API (split from the SQL tables). · Provisional. (Joshua for one JSON row; Claude's call for the tables)

**D43. Room lifecycle.** A player becomes a member with their first `hello`; name and avatar come from the Directory. Members who join in the lobby take seats in join order, up to 6; later joiners wait (D39). One seat stays free for the host until the host joins. **Revised by A8 (27 Nov 2026):** a host arriving after six others would otherwise wait while still running the lobby. Nobody leaves or is removed in Plan 2. Names are 1–20 characters after trimming, and an avatar is a short id (`^[a-z0-9-]{1,32}$`) whose set the web app owns. The Worker serves the web app from the same origin (D21), so the API needs no CORS. Only the host changes the rules, and only in the lobby. The server checks the `createGame` input itself (2–6 unique seated ids, a seated first player, valid rules), because the engine does not. "Innoru game?" from any seated player deals the next game at once, with no vote. Plan 2 sets no alarms: expiry, reminders and pings (D13, D28) and live versus turn-by-turn presence (D12) are Phase 2. Until then an abandoned game keeps its D36 claim, and the clash message links back to it. · Provisional. (Claude's call, accepted by Joshua)

### Web app (Plan 3, A9)

Facts from the 27 Nov 2026 local smoke test (9/9 checks passed against `wrangler dev`) that shape these decisions: `seq` is one counter per room and only rises, across rematches too; a repeated `hello` re-sends `room` to every socket in the room and `state` to the sender; an unknown token gets `unknown_token` and then close 4401; a failed Directory call on hello sends `try_again` and leaves the socket open with no `room` frame.

**D44. Protocol types in a shared package.** A types-only workspace package, `packages/protocol` (`@onnu/protocol`), holds `ClientFrame`, `MoveIntent`, `ServerFrame` (room, state, error), `Phase`, `MemberSummary`, `GameEvent` and `ServerErrorCode`. The server and the web app both import it. Parsers (`parseClientFrame`, `toMove`) and `toEvent` stay in the server. · Why: one source of truth, and no server or Worker types reach the web build. · Options: export from `apps/server` (web would typecheck server files); mirror with a type test (two copies). · Provisional. (Joshua)

**D45. One Worker serves the app and the API.** `apps/server/wrangler.jsonc` gets `assets: { directory: "../web/dist", not_found_handling: "single-page-application", run_worker_first: ["/api/*"] }`. Pages and files never wake the Worker; `handleApi` is unchanged. · Why: "requests to static assets are free and unlimited" (Cloudflare, sources below), so only `/api/*` counts towards the 100,000 a day (D21), and the same origin keeps D43's no-CORS. · Options: Worker first for every path, calling `env.ASSETS` (more code, every load counted); a separate Pages site (needs CORS). · Provisional. (Joshua)

**D46. Local dev.** Two terminals: `pnpm --filter @onnu/server dev` on 8787 and `pnpm --filter @onnu/web dev` on 5173. Vite's dev server proxies `/api`, WebSockets included, to 8787. · Why: hot reload with no new Cloudflare dependency. · Options: `@cloudflare/vite-plugin` (a dependency, and the Worker build moves into Vite); `vite build --watch` plus wrangler (no hot reload). · Provisional. (Joshua)

**D47. URLs.** Two routes: `/` (the identity screen if there is no token, then Home with "New room") and `/r/<roomId>`. Any other path goes to `/`. Opening a room link with no token shows the identity screen first, then joins that room. A small route module over `history.pushState` and `popstate`; no router library. The token never enters a URL (D35). · Why: two routes do not need a dependency. · Options: react-router (a dependency for two routes); hash URLs (odd links, and D45 gives SPA fallback anyway). · Provisional. (Joshua)

**D48. Socket and client state.** A `RoomConnection` class outside React owns the socket. It sends `hello` on every open, and that hello is the resync. Close 4401: forget the token and show the identity screen. Close 4404: show "room not found". Any other unexpected close: reconnect with backoff (0.5 s, doubling to 8 s). A pure `applyFrame(model, frame)` replaces the room on every `room` frame (they repeat, see above), keeps a `state` only if its `seq` is not lower than the one held, and records the latest error. React reads the model through `useSyncExternalStore`. · Why: reconnect timers stay out of React's lifecycle, and the logic tests without a DOM. · Options: the same with zustand (a dependency for what React already does); all in a hook (StrictMode double mounts, needs a DOM to test). · Provisional. (Joshua)

**D49. Error codes in the UI.** One file maps every `RuleErrorCode`, `SetupErrorCode` and `ServerErrorCode` to a short plain-English line, typed as a `Record` so a new code fails the typecheck. Shown as a small flat toast. Three special cases: `try_again` re-sends the same frame once after 1 s, then shows the toast; `game_already_open` shows a banner linking to `/r/<roomId>`; `unknown_token` (HTTP 401 or close 4401) forgets the token and shows the identity screen. **Revised by A11 (27 Nov 2026):** a failed HTTP response whose body is not JSON (Vite's proxy or an edge error page while the server is down) counts as a network failure and shows "Can't reach the server". These lines are generic UI text, not personal words. · Why: while testing alone, Joshua can see why a move was refused. · Options: one generic message; the raw code. · Provisional. (Joshua)

**D50. Card art as React SVG components.** The mockup's drawings (`docs/mockups/onnu-card-set.html`) are ported to small TSX components: `<Card>` picks a face by kind; each D19 character has its own file; the card back shows "Onnu" with ஒன்று. Colour comes from CSS custom properties (a tint and an ink per colour, burnt orange for wilds). Every number card keeps its doodle and every power card its corner symbol (D18). The tables (sun, hills, moon, dotted desk) are SVG too; the night dots move from the mockup's `radial-gradient` to an SVG pattern, so nothing is a gradient. · Why: crisp at every size, one file per character, easy to defend and adjust. · Options: static SVG files (colour baked in, about 40 files); the mockup's HTML strings via `dangerouslySetInnerHTML` (untyped, hard to defend). · Provisional. (Joshua; the gradient swap is Claude's call)

**D51. Words in Plan 3.** Plan 3 creates `apps/web/src/content/words.ts` with neutral placeholder labels only: "Last card!" for the D7 call, "Catch!" for the catch and "Play again" for the D15 rematch. Components read labels only from it, and tests find controls by role and test id, never by text. Phase 3 puts the D24 words in the same keys. Card names on the card art stay, because they are already rule identifiers in `packages/rules`. No other D24–D26 content enters Plan 3's code, tests or commits. · Why: the surprise stays safe, and Phase 3 is a one-file change. · Options: the real D7 and D15 words now; hard-coded labels moved later. · Provisional. (Joshua)

**D52. Web tests and dependencies.** Logic tests in Node (`applyFrame`, `RoomConnection` with a fake socket, hand sort, routes) and a few component tests with Testing Library on happy-dom (for example: a card not in `playableCardIds` is dimmed and cannot be played; only the host sees Start). Approved packages (versions from `npm view`, 27 Nov 2026): runtime `react` 19.3.1, `react-dom` 19.3.1; dev `vite` 8.3.8 (**revised by A10, 27 Nov 2026:** was 8.4.0, still inside pnpm's minimum-release-age window), `@vitejs/plugin-react` 6.3.0, `@types/react` 19.3.3, `@types/react-dom` 19.3.0, `eslint-plugin-react-hooks` 7.1.1, `@testing-library/react` 16.3.3, `@testing-library/dom` 10.4.2 (its peer), `happy-dom` 21.0.4, `@playwright/test` 1.65.1, plus `@fontsource/fredoka` 5.3.0 (D55). Vitest 5.1.2 accepts Vite 8. · Why: UI faults such as a missing glow or Start button are caught without a browser. · Options: logic tests only (UI covered only end to end); Vitest browser mode (slower, a second browser runner). · Provisional. (Joshua)

**D53. Where the Playwright game runs.** `pnpm check` stays as it is (format, typecheck, lint, unit tests) and offline. A second CI job installs Chromium and runs `pnpm e2e` on every pull request. Playwright's `webServer` builds the web app and starts and stops `wrangler dev` itself. · Why: `pnpm check` stays fast, and D30 still runs on every pull request. · Options: inside `pnpm check` (a minute and a browser download every time); local only (would revise D30). · Provisional. (Joshua)

**D54. The Playwright game plays a random deal.** The server's crypto rng deals (D29), and no test-only seed exists. The test plays what the UI offers: on a turn, click the first raised card (the first colour if the picker opens); otherwise Take stack if a stack is coming, otherwise Draw (a drawn card that cannot be played ends the turn by itself, D1, and a playable one is raised and played next); and tap the last-card button when it shows. A game always ends (a win or the D40 dead game). Limits: 800 moves and 5 minutes, failing with the last state. It asserts that both browsers show the same result. · Why: no seed path in the deployed Worker. · Options: a dev-only seed variable (a seed path in production code); stop after a fixed number of moves (falls short of D30). · Provisional. (Joshua)

**D55. Fredoka from `@fontsource/fredoka`.** Weights 600 and 700, bundled by Vite and served same-origin. · Why: no request to Google from her device, and it works offline for the Phase 2 PWA. · Options: committed woff2 files (a binary with no version); a Google Fonts link (a third-party call on every load). · Provisional. (Joshua)

**D56. The hand.** Playable cards (the view's `playableCardIds`) sit raised at full colour with their flat lip shadow; the rest lie flat at about 45% opacity and cannot be clicked. **Revised by A11 (27 Nov 2026):** the rest are washed out by a flat paper-coloured layer drawn on the card, so a dimmed card stays solid and never shows the card under it. The hand sorts red, yellow, green, blue, then wilds. Within a colour: numbers 0–9, then Poda, Venda, Konjo, Kovam. Wilds: Rainbow da, Neraiya, Addi venuma. · Why: D23's glow without breaking D18. · Options: a thick outline; dimming only. Sort: playable first; wilds first. · Provisional. (Joshua)

**D57. Choosing a wild's colour.** Tapping a wild opens a small flat panel over the table with four buttons, each with its colour's doodle and name, plus Cancel. One tap sends the move. · Why: one tap, and colour is never the only cue. · Options: drag onto a colour zone (awkward on phones); colour chips picked first (clutter every turn). · Provisional. (Joshua)

**D58. Avatars.** Eight flat SVG animals in the card style: `cat`, `dog`, `fox`, `owl`, `frog`, `bear`, `bunny`, `panda` (all match D43's pattern). · Why: fits D18 and holds no personal content. · Options: system emoji (differ by phone, clash with the style); coloured initials. · Provisional. (Joshua)

**D59. Day or night.** The table reads the device's local hour on load and once a minute: 06:00–17:59 is day, otherwise night (D22). No manual toggle in Phase 1. · Why: an evening game turns to night at 18:00 without a reload. · Options: on load only; a manual toggle as well. · Provisional. (Joshua)

**D60. Spectators and the result.** A spectator sees the same table from the `SpectatorView`, with the hand replaced by a pill ("Watching. You're in the next game", or "Watching. The table is full" when six are seated) and no action buttons. When a game finishes, a flat card over the final table shows the winner's avatar and name, or "No winner" with "Out of cards" for a D40 dead game, the cards left per seat, and the rematch button for seated players only. · Why: spectators can follow the game, and the last board stays visible. · Options: a waiting screen; a seat list only. Result: a separate screen; a banner only. · Provisional. (Joshua)

**D61. Last move and status chips.** Under the piles, one plain line says what the last `state` frame's `event` reports: who played which card (and the colour chosen for a wild), drew, passed, took a stack, called last card or was caught, and who goes first after a deal. "You" stands for the viewer. Two chips show state the view already holds: who is limited to numbers by Kovam (`silenced`), and a stack that was bounced (`stack.bounced`). Neutral words only (D51); Phase 3's big-moment effects (D27) may replace the line. · Why: testing alone, the other window's move was invisible, and a Konjo on top with no stack read as a bug. · Options: chips only; leave it to Phase 3. · Provisional. (Joshua, A11)

### Phone (Plan 4, A12)

Facts found on 27 Nov 2026 that shape these decisions: the Room has no alarm, no presence and no push code yet; a game already carries on when a player leaves, because its state lives in the Room; `results.end_reason` holds only `won` or `dead`; the Directory keeps one `token_hash` per player; nothing is deployed, and Web Push and an iPhone home-screen install both need HTTPS.

**D62. Plan 4 scope and order.** One plan, five commits, in this order: presence, Web Push on the server, the alarm and expiry, the PWA and iPhone path, device linking. **Revised by A13 (27 Nov 2026):** was presence, alarm, PWA, push, linking; the alarm's pings need `Directory.ping` to exist, so server push comes first and no commit holds a stub. Plan 4 ends with Joshua's first deploy (D80). · Why: matches Plans 2 and 3; one brainstorm. · Options: two plans (4a without push, 4b push and linking); one plan without linking. · Provisional. (Joshua)

**D63. Presence (D12).** A player is *here* when at least one of their authenticated sockets has a visible page (**A15:** and has sent a frame or a heartbeat in the last 90 s); otherwise *away*. A new client frame `{type:"presence", visible:boolean}` is sent after every `hello` (**A14:** once the hello is answered by a `room` frame) and on every `visibilitychange`; the Room keeps the flag on the socket's hibernation attachment, and a closed socket is away. `MemberSummary` gains `here: boolean`, and a change re-sends the `room` frame. Presence changes nothing in the rules or the game state: it only decides pings (D67) and the dot (D64). · Why: a laptop tab left in the background is away, so it still gets pinged. · Options: an open socket only (a background tab counts as here); last frame within N minutes (needs a timer; a watcher looks away). A live turn clock was rejected: new rules, not in the spec. · Provisional. (Joshua)

**D64. Presence on the table.** A small flat dot on each seat's avatar: filled ink when here, an empty ring when away. No words. · Why: fits D18 and a small phone table. · Options: "here"/"away" under the name; not shown. · Provisional. (Joshua)

**D65. Room timers from a derived next-due time (D21).** The Room stores a few facts per open game: the last move time, when the current turn began, whether this turn's reminder and this game's warning were sent, and any held pings (D68). A pure `nextDue(facts, now)` returns the earliest due event or none. After every move, presence change, deal and alarm, the Room sets its one alarm to that time (or deletes it). A stale event is never cancelled; it simply stops being due. The Room's clock is injected like its `rng`, so tests move time. · Why: nothing to cancel, so no wrong ping from a missed delete; plain values to test. · Options: a timers table (a missed delete sends a wrong ping); a Directory sweep of all rooms (breaks D34). · Provisional. (Joshua)

**D66. Expiry (D13).** Every open game, live or not, expires 72 hours after its last move (or its deal, if nobody has moved). It ends with no winner: a pure `expireGame(state)` in `packages/rules` finishes the game with `EndReason` `expired` (**A13**), so both views carry it; a `results` row with reason `expired` (D37), the D36 claim released, and everyone in the room sees the result card with "game expired" words from content and Play again. The room and its link stay. **Revised by A18 (2 Dec 2026):** `expireGame` is now `endWithoutWinner(state, "expired")`, shared with the host's End game (D88). · Why: a game with no move in 3 days is abandoned whoever is watching, and a held claim would block a new game. · Options: only when someone is away (an open tab keeps a game forever); close the room as well (loses the link and history). · Provisional. (Joshua)

**D67. Which pings go when (D13).** Three kinds, each only to a seated player who is away (D63) when it is sent:
- `turn`: when the turn passes to that player, including the first player after a deal.
- `reminder`: 4 hours after their turn began, if it is still their turn. At most once per turn.
- `ending`: 12 hours before expiry, to every away seated player. Once per game. Its words give the expiry time in IST (for example "ends at 14:30"), so they are never wrong; D13's "tonight" wording is dropped.

Nobody is pinged during a live game. A `reminder` or `ending` that falls due while the player is here is owed, not used up: it is sent when they next go away, if it still applies (still their turn; game still open). The Room stores owed pings, not sent flags. · Why: a ping is for someone who is not looking, and a player who glances at hour 4 and leaves still gets the reminder. Owed rather than used up: being there at the moment could lose the warning entirely. · Options: always ping the player to move (buzzes on every live turn); only the 4-hour reminder (a work-break game stalls). For the warning: keep "tonight" literally (wrong when expiry is not at night); fire at 18:00 IST on the last day (0 to 24 hours of warning). · Provisional. (Joshua)

**D68. Quiet hours.** A ping that falls due between 23:00 and 08:00 IST is held and sent at 08:00 IST. At most one held ping per player per room; a later one replaces an earlier one, but if an `ending` was held, its expiry time rides along on the ping that replaces it (D71's `expiresAt`), so the warning is never lost and the player gets one buzz. At 08:00 a held `turn` or `reminder` is dropped if it is no longer that player's turn or they are here. Expiry itself is never moved. IST is a fixed UTC+05:30 (no daylight saving), computed on the server. · Why: nobody's phone buzzes at 3 am after a late move. · Options: no quiet hours (D13 as written); hold reminders and warnings only. For held pings: one per kind (several buzzes at 08:00); replace whatever is held (a 02:00 move wipes the warning). · Provisional. (Joshua; the fixed offset by MCQ over `Intl` with Asia/Kolkata or a zone per device)

**D69. Sending Web Push (D28).** Hand-written on WebCrypto in `apps/server`: a VAPID ES256 JWT (RFC 8292) and `aes128gcm` payload encryption (RFC 8291), tested against the RFC 8291 test vector. The VAPID `sub` claim is the site's own https origin, so no email address goes to Apple or Google. A push is best effort: a failure never fails a move. · Why: no dependency, every line defensible; the usual `web-push` library is built on Node's crypto. · Options: a Workers-ready library (a dependency to vouch for); an empty push that the service worker follows with a fetch (the token would have to be copied into IndexedDB). For `sub`: a `mailto:` address (an email with every push). · Provisional. (Joshua)

**D70. Subscriptions live in the Directory, per device.** A `push_subscriptions` table (device, endpoint, keys, created) in the Directory, keyed to the device (D77). `PUT /api/push` saves this device's subscription, `DELETE /api/push` removes it; both need the bearer token. A Room asks the Directory to ping a player with a payload; the Directory sends to each of that player's subscriptions and deletes any the push service answers with 404 or 410. Endpoints must be https on a known push service host (`*.push.apple.com`, `fcm.googleapis.com`, `updates.push.services.mozilla.com`, `*.notify.windows.com`); any other is refused with `bad_message`, so the server never posts to an arbitrary URL. · Why: subscriptions span rooms like tokens (D34). · Options: each Room stores its own (subscribe again per room). · Provisional. (Joshua; the allowlist by MCQ over any https URL or Apple and Google only)

**D71. Ping payload and words.** The encrypted payload holds codes only: `{kind, roomId, actorName?, expiresAt?}`. The service worker turns them into a title and body from `apps/web/src/content/`, adds the other player's name (for example "<name> played. Your turn"), and on tap focuses or opens `/r/<roomId>`. No card information. · Why: personal words stay in content (CLAUDE.md), and a lock screen shows nothing about the hand. · Options: fixed words only; also the card played (game details on a lock screen). · Provisional. (Joshua)

**D72. The pings button.** "Turn on pings" on Home and in the lobby until this device is subscribed, then "Pings on", which turns them off again (unsubscribe and delete). Permission is asked only on that tap; the VAPID public key comes from `GET /api/push-key` (**A13**). On an iPhone outside the home-screen app it opens the D75 steps instead. The iOS check (D75) runs first; otherwise the button is hidden where the browser has no `PushManager` (iPhone Safari has none outside the home-screen app, yet the button must still open the steps). · Why: iPhone requires a tap, Chrome penalises prompts on load, and Joshua can switch his own pings off while testing. · Options: ask on first Start (mixes two actions; a "No" is hard to undo on iPhone); a settings screen (easy to never find); no off switch (phone settings only). · Provisional. (Joshua)

**D73. PWA shell.** `manifest.webmanifest` with the name, icons (D74), `display: "standalone"` and the paper colours, and no `start_url`, so an install opens the page it was added from (a room link stays a room link). A hand-written service worker, `apps/web/src/sw/sw.ts`, built to `/sw.js` by its own small Vite config (`apps/web/vite.sw.config.ts`) as one self-contained classic script, and the web `build` runs both. **Revised by A13 (27 Nov 2026):** was a second entry of the existing config, which can split shared code into a chunk the worker must import. The worker handles `push` and `notificationclick` only, no fetch handler, no caching. No custom install button on Android; Chrome's own menu is enough. · Why: a game needs the server anyway, and a caching worker is the usual cause of a stale app after a deploy. · Options: cache the app shell (versioning on every deploy); `vite-plugin-pwa` (a large dependency tree); an Android install button. · Provisional. (Joshua)

**D74. App icons.** A flat Onnu card-back SVG in the card style is the source, in `apps/web`. A small script drives the Playwright Chromium already installed to render PNGs at 192, 512, 512 maskable and 180 (apple-touch), which are committed. · Why: no new dependency, and the PNGs can be made again. · Options: hand-made PNGs (no source); SVG only (iPhone shows a screenshot instead). · Provisional. (Joshua)

**D75. The iPhone path (D26).** On any iOS or iPadOS browser outside the home-screen app (an iPad posing as a Mac is caught by its touch points), on a device with no token, the add-to-home-screen steps come before the identity screen: three short steps with a flat drawing of Safari's share icon, and a small "Play in Safari instead" link under them. That link stores a flag, and the gate never shows again in that browser; the pings button (D72) still opens the steps later. A device that has a token never sees the gate. The words cover Safari, with one line for other iOS browsers. Because of D73's missing `start_url`, the installed app opens the room link she arrived on, and she picks her name inside the app, so only one identity is ever made. The steps' words are neutral placeholders in content; the welcome note stays in Phase 3. · Why: an iPhone keeps a home-screen app's storage apart from Safari's (Q6), so a name made in Safari would not reach the app. · Options: after the name, from the pings button (she would need to link or become a second player); the pings button with no linking (her results split). For the gate: shown on every visit with no token; always in Safari (nags). For scope: iPhone Safari only (iPad and other iOS browsers get neither gate nor pings). · Provisional until Q6. (Joshua)

**D76. Linking a second device (D16).** On a device that has a token, "Link a device" calls `POST /api/link-codes` and gets a one-time code: 8 characters of Crockford base32 (40 bits), shown as 4-4 (for example `K7QD-92XM`) and read ignoring case and the dash, valid 5 minutes, single use, stored only as `SHA-256(code)` in the Directory. The screen shows a QR of `/link#<code>` and the code itself to type. The new device opens that link, or taps "I have a code" on the identity screen, and `POST /api/devices {code}` returns a new token for it (D77). The `/link` route reads the fragment, exchanges it and clears it from the address bar. The code is not the token, so D35's "no token in a URL" holds. · Why: an iPhone camera opens Safari, not the installed app, so typing is what reaches the app; a fragment never reaches the server or its logs. · Options: typed code only (no QR); QR only, as D16 said (cannot reach an installed iPhone app). · Provisional. (Joshua, with the size and alphabet by MCQ over 6 digits or 12 characters: 40 bits against at most 100,000 guesses a day on the free plan makes a guess within 5 minutes negligible)

**D77. One token per device.** Directory schema version 2: a `devices` table (token hash, player id, created). The migration moves each `players.token_hash` into it and rebuilds `players` without that column (create, copy, drop, rename, in one migration tested on v1 data), because SQLite cannot drop a UNIQUE column in place. Hello and every HTTP call look the token up in `devices`. Push subscriptions belong to a device. · Why: a lost phone can be cut off later without logging out the other device; the Directory holds only hashes, so it could not hand over an existing token anyway. · Options: share one token (the first device would have to send its token). For the old column: keep it unused (a stale hash, still NOT NULL UNIQUE); wipe the Directory instead of migrating (no proof migrations work before real data). · Provisional. (Joshua)

**D78. QR library.** One small zero-dependency package that turns text into an SVG. **Answered by A13:** `uqr` 0.1.3 (MIT, no dependencies, 79 kB unpacked, released 3 Apr 2026); its `encode` grid is drawn as flat SVG rects. · Why: a QR encoder with error correction is about 400 lines to write and test for one screen. · Options: hand-write the encoder. · Provisional. (Joshua)

**D79. VAPID keys.** `pnpm --filter @onnu/server vapid` makes a P-256 key pair with WebCrypto and pipes the private key on stdin into `wrangler secret put VAPID_PRIVATE_KEY`, so it is never printed. With `--dev` it writes `.dev.vars` instead. The public key goes in `wrangler.jsonc` vars as `VAPID_PUBLIC_KEY`, and `.env.template` lists both names. Joshua runs it. · Why: the private key never lands in terminal scrollback. · Options: print and paste; openssl by hand (raw versus PEM mistakes). · Provisional. (Joshua)

**D80. First deploy (D32).** Plan 4 ends with Joshua's `wrangler deploy` to the free `*.workers.dev` address and a written phone checklist (Android, and a test iPhone if one is available). The address is not shared before reveal, so no push can reach her device. · Why: Web Push and the iPhone install need HTTPS. · Options: local only (no phone check in Phase 2); a tunnel to `wrangler dev` (a new tool; unreliable for the iPhone install). **Clarified by A16 (28 Nov 2026):** deployed on 28 Nov 2026; the deploy itself is evidence, the phone checks are partial (see the checklist). · Provisional for the phone checks. (Joshua)

**D81. Testing Plan 4 (D30).** Server tests: alarms with `runDurableObjectAlarm`, the injected clock for D66–D68, push encryption against the RFC 8291 vector, push sends against a mocked `fetch`, linking and the schema v2 migration. Web tests: presence frames, the pings button states, the iPhone steps gate and the `/link` route. A pure `nextDue` test table. The Playwright game is unchanged. The phone checklist (D80) covers real pushes. · Why: real push cannot run in CI, and the Playwright job stays the same length. · Options: extend Playwright with presence and linking. · Provisional. (Joshua)

### Reminder evidence (A17)

**D82. Workers Logs on.** `observability.enabled: true` in `apps/server/wrangler.jsonc`, with sampling left at its default of 1 (every event). Alarm runs then appear as invocation logs, beside D83's lines. · Why: on 28 Nov 2026 the reminder left no trace to read. Free plan: 0.5 GB a day, 7 days' retention; past the cap, ingestion stops until 00:00 UTC and nothing is billed (developers.cloudflare.com/observability/pricing, read 2 Dec 2026). · Options: observability with no push line (shows the alarm ran, not the send); store results in the Room behind a debug route (more code, a new route to secure). · Provisional. (Joshua)

**D83. One log line per push.** `Directory.ping` writes one JSON line per call, built by a pure `pushLogLine` and written by `logPush`, both in `apps/server/src/push/push-log.ts`: the ping kind; `pings: "off"` when D69's config is missing; otherwise the number of devices tried (0 included) and, per device, the outcome, the HTTP status (null when no response came) and the endpoint's host. `sendPush` returns the status with its outcome. No player id or name, no endpoint path, no keys, no payload. · Why: three cases are silent today (pings off, no subscription, a failed send), and the endpoint path is a capability URL. · Options: a line only when a send happens (the no-subscription case would stay silent); add the player id. · Provisional. (Joshua)

**D84. The reminder replay is a test.** The scratch replay becomes `apps/server/test/reminder-replay.test.ts`. Its clock reads 28 Nov 2027, a year after the real timeline, because the test runtime runs an alarm set in the past at once. It keeps R1–R3 (page shown and hidden at 2 h; the app's socket closed at 2 h; the app killed at 2 h) and adds R4: the 4-hour alarm with no socket open runs the real Directory, with test keys and a recording fetch, and one POST reaches the stored endpoint. · Why: R1–R3 mock the Directory, so the alarm-to-push path has no test. · Options: delete the replay; keep it untracked. · Provisional: the local runtime may keep work after an alarm alive differently from production. (Joshua)

**D85. A8 rerun.** Once D82–D84 are deployed, A8 and A9 run as on 28 Nov 2026: Player A on the S23 only, Player B on the laptop, A's turn starting between 08:00 and 18:00 IST so the reminder falls before quiet hours, and the app opened and closed at about 2 hours. Joshua watches `wrangler tail` or the dashboard logs. The result goes in the checklist and the next amendment; any fix is its own decision, made on that evidence. · Why: the same timeline, now with evidence. · Options: a short-timer mode (not the real timing; a spec change); two phones. · Provisional. (Joshua) **Run 2 Dec 2026 (A19):** A8 passed, with the push line as evidence; A9 not tested; the 2-hour app open skipped on purpose (Joshua). **3 Dec 2026 (A20):** A9 not rerun, by choice; the iPhone check is I8 (Joshua).

### Home and End game (A18)

**D86. A corner menu.** On the lobby and the table (seats and spectators, and under the result card), a small round button at the top left opens a short flat list: Home always, and End game for the host while a game is being played. Home goes to `/` (D47); leaving the room page closes its socket, so the player is away and the game carries on turn by turn (D12). The installed app still opens the page it was installed from (D73). · Why: the installed app has no address bar, so a room was a dead end (seen 2 Dec 2026). · Options: two plain links always on the table (a red End game all game long); a Home link only, with End game in the lobby (a stuck game never returns to the lobby). · Provisional. (Joshua, from mockups) **Phone check 3 Dec 2026 (A20):** checklist M1–M6 and M8 passed on the S23's installed app.

**D87. The host ends a game.** A client frame `{ type: "end-game" }` with no other fields. The server answers `not_host` to anyone but the host and `wrong_phase` outside play. The web app first shows a confirm panel in D57's flat style ("End this game for everyone?", with Cancel and End game). The game then ends like an expired one: no winner, `EndReason` `ended`, a results row with reason `ended` (D37), timers stopped, the D36 claim released, and everyone sees the result card with words for an ended game from content, and Play again. If the host is gone for good, nobody else can end the game; it expires after 72 hours (D66). The Phase 3 scoreboard decides whether ended games count. · Why: a seat whose player had gone for good froze a game for 3 days (2 Dec 2026). · Options: count it as a dead game, fewest cards wins (rewards ending a game you are losing); not recorded; anyone may end it once the turn player has been away 24 hours; the host role passes on after 24 hours away. · Provisional. (Joshua) **Phone check 3 Dec 2026 (A20):** checklist M4–M8 passed on the S23's installed app.

**D88. One ending with no winner.** The rules package's `expireGame` becomes `endWithoutWinner(state, reason)` for `expired` or `ended`, and the server's expiry routine becomes one finish routine used by both the alarm (D66) and End game (D87). · Why: reuse over copy, and expiry's tests then guard both. · Options: a sibling `endGame` and `endRoomGame` (about 25 copied lines to keep in step). · Provisional. (Joshua)

## Welcome note (Joshua's text, 27 Nov)

> Hi kanmani ❤️
>
> Our beloved Uno game on discord disappeared 💔 so I made us our own 😉
>
> I get the feeling that you and I are going to have a lot of fun playing this hehehehe 😏
>
> I decided to have some fun with it and you will see what I mean by that very soon 👀
>
> Hope you like it 🥰
>
> Kanna ❤️

## Open questions

| # | Question | Who answers | Claude's recommendation |
|---|---|---|---|
| Q1 | ~~What does Addi venuma do when no stack is coming at you?~~ | Joshua | **Answered 27 Nov:** small smack, next player draws 1 (D8) |
| Q2 | ~~Is there a reveal date to plan backwards from?~~ | Joshua | **Answered 27 Nov:** no date; reveal when polished |
| Q3 | Are other looks (Lounge, Gallery) wanted later as card themes? | Joshua, after reveal | **Deferred 27 Nov:** decide after reveal |
| Q4 | ~~Does a group of 3 or more get its own scoreboard, separate from the pair's?~~ | Builder | **Answered 27 Nov (A6):** yes, per set of players (D37) |
| Q5 | ~~How is the "one game per set of players" key made (sorted player IDs)?~~ | Builder | **Answered 27 Nov (A6):** sorted ids, SHA-256, as an index only; the link carries a random room id (D36, C4) |
| Q6 | Does an iPhone home-screen app really start with empty storage, apart from Safari's, on her iOS version? | Joshua, on a test iPhone after the D80 deploy | Assumed yes (D75). If not, D75 can move the steps back after the name with no other change. **A16:** not run yet; first in Phase 3, because the reveal phone is expected to be an iPhone |
| Q7 | ~~Which QR package (D78)?~~ | Builder, for Joshua's yes | **Answered 27 Nov (A13):** `uqr` 0.1.3 |
| Q8 | Does Chrome on Android hide Onnu's pings behind its "Possible spam" warning on a profile that never tapped "Always allow", and does the ping wording or a custom domain change that? | Joshua, on an Android profile without "Always allow", in Phase 3 | **Added 28 Nov (A16):** seen once, on the A7 ping (Chrome 158, S23); the A4 ping was not flagged. Chrome's on-device model is not public, so the cause is unknown. Not a concern for an iPhone home-screen app |
| Q9 | ~~Why did the 28 Nov reminder never arrive?~~ | Joshua, from the A8 rerun's logs (D85) | **Added 2 Dec 2026 (A17):** the Room's decision is tested (D84). Candidates, in log terms: no line (the Directory was never called), `devices: 0` (the subscription was gone), `failed` with a status, or `sent` with nothing shown on the phone. **Answered 2 Dec 2026 (A19):** the subscription was gone. Android had blocked notifications for the installed Onnu app (a WebAPK), so Chrome refused permission: at 16:15 IST the turn ping logged `devices: 0`. After notifications were allowed in Android settings and the app was opened once, the phone subscribed again (16:40 IST) and the 20:15:52 reminder logged `devices: 1`, `sent`, 201, and buzzed. The 28 Nov run had no logs, so that it failed the same way is inferred, not seen. How the block happened is not known |
| Q10 | Does D83's push line stay once Q9 is answered? | Joshua, after the rerun | **Added 2 Dec 2026 (A17):** keep it. Pings are best effort and otherwise fail in silence, and the iPhone checks (Q6) will need the same evidence |

## What's left to the builder

Message formats, the database schema inside the Durable Object, animation timings, the exact avatar set, sound sources (must be licence-free), push key setup (VAPID), and the test fixtures. All of these sit within the decisions above.

## Sources

- Fly.io 2026 pricing update (shared-cpu-1x 256 MB, $2.19/month from 1 Oct 2026): https://fly.io/pricing-update/
- Fly.io volumes ($0.15/GB per month, secondary): https://www.activepieces.com/blog/fly-io-pricing-in-2026-for-machines-volumes-and-ips
- Render free tier (spins down after 15 minutes): https://render.com/docs/free
- Vercel WebSockets (public beta 22 Jun 2026, instance and duration limits): https://vercel.com/docs/functions/websockets , https://dev.classmethod.jp/en/articles/vercel-functions-websocket-public-beta-verification/
- Durable Objects on the free plan (SQLite only, 5 GB): https://developers.cloudflare.com/durable-objects/platform/limits/ and https://developers.cloudflare.com/changelog/2025-04-07-durable-objects-free-tier
- Workers pricing (free: 100,000 requests a day): https://developers.cloudflare.com/workers/platform/pricing/
- Workers static assets (free and unlimited; `run_worker_first` patterns invoke the Worker and are billed): https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ and https://developers.cloudflare.com/workers/static-assets/binding/ (read 27 Nov 2026)
- Durable Object alarms (one per object, billed as a write): https://developers.cloudflare.com/durable-objects/api/alarms/
- Oracle free tier reportedly halved (15 Jun 2026): https://infoq.com/news/2026/07/oracle-cloud-free-tier-limits/
- Web Push message encryption (`aes128gcm`, with a test vector): RFC 8291, https://www.rfc-editor.org/rfc/rfc8291
- VAPID (the `sub` claim may be an https URL): RFC 8292, https://www.rfc-editor.org/rfc/rfc8292
- Encrypted content coding `aes128gcm`: RFC 8188, https://www.rfc-editor.org/rfc/rfc8188

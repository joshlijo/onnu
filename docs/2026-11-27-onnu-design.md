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

**D12. One game per group of players, live or turn-by-turn automatically.** Only one open game per set of players. If everyone is on the page it plays live; if someone leaves it continues turn-by-turn; when they return it is live again. "One open game" is enforced when the host taps Start (D36). **Revised by A6 (27 Nov 2026).** · Why: work-break games and evening games are the same game. · Options: pick a mode at the start; several games at once. · Provisional. (Joshua)

**D13. Expiry and reminders.** A turn-by-turn game expires 72 hours after the last move, with no winner. Pings: "Banni! Your turn" when your turn starts, one reminder after 4 hours, and "This game ends tonight" 12 hours before expiry. · Provisional. (Joshua)

**D14. Join mid-game.** Someone who opens the link mid-game watches, then is dealt in at the next rematch (up to 6 players). The server side is built in Phase 1 (Plan 2, D39). **Revised by A6 (27 Nov 2026).** · Provisional. (Joshua)

**D15. Rematch.** One tap, "Innoru game?", same people and seats. The loser goes first: the player with the most cards when the game ended (D38). **Revised by A6 (27 Nov 2026):** "loser" was undefined for 3–6 players. · Provisional. (Joshua for the label; Claude's call for "loser goes first"; Joshua for "most cards")

**D16. Identity: name and device.** Pick a name and avatar once and the device remembers you through a secret token. A second device is linked by scanning a QR code from the first. No passwords, no email. · Options: Google sign-in; name and PIN. · Provisional. (Joshua)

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

**D26. Welcome note.** Shown once on her first open, before the lobby. Joshua wrote the text (below); it is used exactly as written and lives in a content file, not in code. It does not explain the name. On iPhone only, tapping "Banni" then shows a separate short screen with three steps to add Onnu to the home screen, because pings need that (D28). · Provisional. (Joshua, revised 27 Nov: his text replaces Claude's draft; iPhone steps moved to their own screen)

**D33. First-time card intros.** The first time a named card (Poda, Venda, Konjo, Neraiya, Rainbow da, Addi venuma, Kovam) reaches a player's hand, a small flip-over shows its drawing, its name and what it does. Each card shows once per player, then never again. This pays off the welcome note's "you will see what I mean very soon 👀". Phase 3. · Options: a card gallery in the lobby; no payoff. · Provisional. (Joshua)

### Extras (polish phase)

**D27. Extras list.** Scoreboard (wins this week, this month and all time, plus current streak), fun stats (biggest stack dealt, most drawn in one hit, times caught), emoji reactions (D25), sound effects with a mute toggle, nudge (shakes the other player's screen), big-moment effects (a live stack counter, banners on Poda and Venda, a win screen), and avatars with seat colours. · Provisional. (Joshua)

### Platform and engineering

**D20. Stack: TypeScript, React + Vite, rules engine as its own package.** **Revised (27 Nov 2026):** Colyseus is replaced by Cloudflare Durable Objects; see D21. The rest stands. · Provisional. (Joshua)

**D21. Hosting: all on Cloudflare, ₹0.** The front end is served as Worker static assets on a free `*.workers.dev` address. A Worker routes requests to one Durable Object per game. That Durable Object holds the game state, hands and scoreboard in its SQLite storage, holds players' WebSocket connections, and keeps one alarm for the next due timer (reminder, warning or expiry). · Evidence: the free plan supports SQLite-backed Durable Objects, 5 GB in total, 100,000 requests a day, alarms count as requests, and there is one alarm per object at a time (sources below); and a spike passed on the free plan on 27 Nov 2026: WebSocket echo, alarm while connected, alarm while nobody connected (`spikes/do-websocket-alarm`, SQLite-backed Durable Object, 5/5 checks PASS); and a 5-minute alarm that fired after 330 s idle with nobody connected (7/7 PASS), plus a local test that a pending alarm survives the object being unloaded (A5). · Options: Fly, Vercel, Oracle (see Approaches). · **Revised (27 Nov 2026)** by A4: was "provisional until a spike shows WebSockets and alarms working on a free account"; evidence extended by A5. **Revised by A6 (27 Nov 2026):** a second Durable Object class, the Directory, holds what spans games (D34); "per game" means per room (D36). (Joshua)

**D28. Home-screen app and pings.** An installable PWA with Web Push. Her iPhone gets pings only once the app is added to the home screen (iOS 16.4 or later); Joshua's Android gets them in the browser or the app. Push services cost nothing. · Provisional. (Joshua: iPhone + Android)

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

**D35. Device token (D16).** `POST /api/players {name, avatar}` creates a random 128-bit player id and a random 256-bit token (base64url) and returns both once. The Directory stores only `SHA-256(token)`, because a random token needs no slow hash. The device keeps the token in `localStorage`. HTTP calls send it as `Authorization: Bearer`. A WebSocket proves it in its first frame, `{type:"hello", token}`: the Room hashes it, asks the Directory for the player, and keeps the player id on the socket (hibernation attachment). Any other first frame closes the socket. No hello timeout: an idle unauthenticated socket costs nothing while hibernated, and a timeout would need the alarm. QR linking of a second device is a later plan. · Why: the token never sits in a URL or a log. · Options: one-time ticket in the query string (two round trips, a ticket table); token in the query string (leaks into logs and history). · Provisional. (Joshua for the first frame; Claude's call for sizes, SHA-256 and no timeout)

**D36. Room link and one open game per set (Q5, D12).** `POST /api/rooms` (with a token) creates a room with a random 128-bit id (base64url) and makes the caller its host. The link carries that id. A Room never created this way refuses every socket with `room_not_found`, so a guessed link cannot start one. The set key is `SHA-256(sorted seated player ids joined by ",")` in hex. Every deal (Start, or a rematch) asks the Directory to claim the key for the seats about to play. If another open room holds it, the deal fails with `game_already_open` and that room's id, so the web app can link to it. A claim by the room that already holds it succeeds, so a retried claim is harmless. The claim is released when the game finishes (and, from Phase 2, when it expires); a release of a claim that is gone is a no-op. · Why: one open game per set without blocking a link before anyone joins. · Options: Start closes the older game (a tap can wipe a game in progress); not enforced until later. · Provisional. (Joshua)

**D37. Results, and a scoreboard per set of players (Q4).** Each finished game adds one row to the Room's `results` table: game number, set key, seat ids, winner (or none), cards left per seat, reason (`won` or `dead`), finish time. The scoreboard screen and stats (D27) are Phase 3 and are computed from these rows, per set key. · Why: recording now means no migration later. · Provisional. (Claude's recommendation on Q4; Joshua)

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

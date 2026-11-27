# Security and privacy (always loaded)

- Never read, print, copy or commit values from `.env*`, `.dev.vars*` or wrangler credentials (`~/.wrangler`). Mention key names only. New variables are documented in `.env.template` with a placeholder.
- No player can see another player's hand (D29). The server sends each player only `toPlayerView` output, never the raw `GameState`.
- Card ids encode the card face (`"red-5-2"`), so treat every id as secret: an id from another hand, the draw pile or the discard pile below the top card must never reach a client.
- Validate every client message on the server before it reaches `applyMove`. Reject unknown fields and wrong types.
- Nothing is sent to her device before reveal day: no pushes, no links, no test messages.
- Do not reuse code, prompts, data or client names from Joshua's previous employer (Thuriyam).

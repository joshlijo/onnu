---
paths:
  - "apps/server/**"
  - "spikes/**"
---

# Server (Cloudflare Worker and Durable Objects)

- One Durable Object per game is the authority (D21, D29). Clients send intents; the object checks them with the rules package.
- The `rng` passed to the rules package is crypto-backed (`crypto.getRandomValues`), never `Math.random`.
- A Durable Object has one alarm at a time. Store every due time (reminder, warning, expiry) and re-arm the earliest.
- Alarm handlers are idempotent: running twice for the same due time leaves the same result.
- Use the WebSocket Hibernation API (`ctx.acceptWebSocket`, `ctx.getWebSockets()`), never an in-memory list of sockets.

# AGENTS.md

## Overview

Onnu is a private web card game for two to six players in the "match colour or number" family, with its own name, card art and signature cards. It runs on Cloudflare for free: a Worker routes each room to one Room Durable Object, which holds the members, the game and the players' WebSockets, and a single Directory Durable Object holds players, hashed device tokens and the one-open-game claims (D34). The rules live in a pure TypeScript package that the server uses as the single authority. The design is in `docs/2026-11-27-onnu-design.md`.

## Layout

```
.
├── docs/                      spec, handoff and plans
├── packages/
│   ├── rules/                 pure rules engine (no I/O, randomness injected)
│   │   ├── src/
│   │   └── test/
│   └── protocol/              frame and HTTP body types shared by server and web (D44)
│       └── src/
├── apps/
│   ├── server/                the game Worker: Directory and Room Durable Objects
│   │   ├── src/
│   │   │   ├── push/          Web Push on WebCrypto: encryption, VAPID, sending (D69)
│   │   │   └── schedule/      pure ping and expiry schedule: quiet hours, timer facts (D65-D68)
│   │   ├── scripts/           vapid.ts, the VAPID key maker (D79)
│   │   └── test/
│   └── web/                   the React + Vite front end, served by the Worker (D45)
│       ├── src/
│       │   └── sw/            the push-only service worker, built to /sw.js (D73)
│       ├── scripts/           render-icons.ts, the app icon PNGs (D74)
│       ├── flight-check/      a separate page that times card flights on a real phone (D288)
│       ├── test/              Vitest on happy-dom
│       └── e2e/               the Playwright two-browser game (D30, D53)
├── .claude/                   rules, hooks and settings for agents
└── .github/workflows/ci.yml   runs pnpm check on every pull request
```

## Commands

| What | Command |
|---|---|
| Install | `pnpm install` |
| Everything (definition of done) | `pnpm check` |
| Rules tests | `pnpm --filter @onnu/rules test` |
| One test file | `pnpm --filter @onnu/rules exec vitest run test/stacking.test.ts` |
| Server tests | `pnpm --filter @onnu/server test` |
| Web tests | `pnpm --filter @onnu/web test` |
| The two-browser game (not in `pnpm check`) | `pnpm e2e` |
| Server binding types | `pnpm --filter @onnu/server types` (after any `wrangler.jsonc` change) |
| VAPID keys (Joshua runs it; `--dev` for local) | `pnpm --filter @onnu/server vapid` |
| Welcome link (Joshua runs it; asks for the site, key and a link code) | `pnpm --filter @onnu/server welcome` |
| App icon PNGs (after changing `apps/web/src/icons/app-icon.svg`) | `pnpm --filter @onnu/web icons` |
| Flight check page (Joshua deploys it, and takes it down after) | `pnpm --filter @onnu/web flight-check:build` |
| Web build (the app, then `sw.js`) | `pnpm --filter @onnu/web build` |

## Where to look

| Looking for | Path |
|---|---|
| Rule logic | `packages/rules/src` |
| Rule tests | `packages/rules/test` |
| Server logic | `apps/server/src` |
| Server tests | `apps/server/test` |
| Frame and HTTP types | `packages/protocol/src` |
| Web app | `apps/web/src` (personal words only in `apps/web/src/content/`) |
| Web tests | `apps/web/test`, `apps/web/e2e` |
| Spec and plans | `docs/` |

## Code style

- Prettier: no semicolons, double quotes, 2-space indent, trailing commas (es5), 100 columns. Markdown and `docs/` are not formatted.
- Kebab-case file names, PascalCase types, camelCase functions, no emojis in code or comments.
- No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`.
- No default exports except where a tool requires one (`eslint.config.ts`, `vitest.config.ts`, `vite.config.ts`, `playwright.config.ts`, the Worker entry).
- Files stay under ~200 lines.
- `packages/rules/src` is pure (D29): no `Math.random`, `Date`, `fetch`, `crypto`, timers or `console`. ESLint enforces this. State is plain JSON-serialisable data.

## Off-limits

- `node_modules/`, `.wrangler/`
- `pnpm-lock.yaml` by hand (only pnpm writes it)
- `.env*` and `.dev.vars*` files (key names only, never values)
- `worker-configuration.d.ts` by hand: regenerate it with `wrangler types`

# AGENTS.md

## Overview

Onnu is a private web card game for two to six players in the "match colour or number" family, with its own name, card art and signature cards. It runs on Cloudflare for free: a Worker routes each game to one Durable Object, which holds the state, the players' WebSockets and an alarm for timers. The rules live in a pure TypeScript package that the server uses as the single authority. The design is in `docs/2026-11-27-onnu-design.md`.

## Layout

```
.
├── docs/                      spec, handoff and plans
├── packages/
│   └── rules/                 pure rules engine (no I/O, randomness injected)
│       ├── src/
│       └── test/
├── spikes/
│   └── do-websocket-alarm/    throwaway Worker proving WebSocket + alarm on the free plan
├── apps/
│   ├── server/                later plans: the game Worker and Durable Object
│   └── web/                   later plans: the React + Vite front end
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

## Where to look

| Looking for | Path |
|---|---|
| Rule logic | `packages/rules/src` |
| Rule tests | `packages/rules/test` |
| Cloudflare spike | `spikes/do-websocket-alarm` |
| Spec and plans | `docs/` |

## Code style

- Prettier: no semicolons, double quotes, 2-space indent, trailing commas (es5), 100 columns. Markdown and `docs/` are not formatted.
- Kebab-case file names, PascalCase types, camelCase functions, no emojis in code or comments.
- No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`.
- No default exports except where a tool requires one (`eslint.config.ts`, `vitest.config.ts`, the Worker entry).
- Files stay under ~200 lines.
- `packages/rules/src` is pure (D29): no `Math.random`, `Date`, `fetch`, `crypto`, timers or `console`. ESLint enforces this. State is plain JSON-serialisable data.

## Off-limits

- `node_modules/`, `.wrangler/`
- `pnpm-lock.yaml` by hand (only pnpm writes it)
- `.env*` and `.dev.vars*` files (key names only, never values)
- `worker-configuration.d.ts` by hand: regenerate it with `wrangler types`

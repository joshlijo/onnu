# Onnu Plan 1: Foundations and Rules Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A pnpm workspace with Onnu's guardrails and CI, a deployed Cloudflare spike that proves WebSocket and alarm on the free plan, and `packages/rules`, a pure TypeScript engine that implements D1–D11 with every rule unit-tested.

**Architecture:** One repo, three workspace folders: `packages/rules` (pure functions, no I/O, randomness injected), `spikes/do-websocket-alarm` (a throwaway Worker with one Durable Object, removed in Plan 2), and the root, which holds the shared tooling. `pnpm check` (format check, typecheck, lint, tests) is the definition of done, both locally and in GitHub Actions. The engine is a reducer: `applyMove(state, move, rng)` returns a new state or a rule error code and never throws for an illegal move. `toPlayerView` cuts the state down to what one player is allowed to see.

**Tech Stack:** Node >=24 (Joshua runs 26.13.0, CI runs 24), pnpm 12.23.0, TypeScript 6.0.3, ESLint 10.15 + typescript-eslint 8.74 + jiti, Prettier 3.10, Vitest 5.1, wrangler 4.168, @cloudflare/vitest-plugin 1.9.

**Spec:** `docs/2026-11-27-onnu-design.md` (D1–D33, A1–A3). Read `docs/2026-11-27-handoff.md` too. Its version table is superseded by the Global Constraints below (see "Version corrections").

## Global Constraints

- **Branch and commits.** `main` gets one docs commit (Task 1). Then everything goes on `feat/plan-1-foundations` as three commits: C1 tooling, guardrails and CI (end of Task 3); C2 the spike (end of Task 4); C3 the rules engine (end of Task 10). Commit only when Joshua says yes. No `Co-Authored-By` or "Generated with" lines in commits or PRs.
- **Versions, exactly:** `packageManager: "pnpm@12.23.0"`, `engines.node: ">=24"`, `typescript@6.0.3` (exact), and caret ranges for `eslint@^10.15.0`, `@eslint/js@^10.0.1`, `typescript-eslint@^8.74.0`, `jiti` (latest), `prettier@^3.10.1`, `@types/node@^24.19.4`, `vitest@^5.1.2`, `wrangler@^4.168.0`, `@cloudflare/vitest-plugin@^1.9.2`. Re-check with `npm view <pkg> version` when installing. Do not move TypeScript to 7: `typescript-eslint@8.74.0` peers on `<6.1.0`.
- **Version corrections to the handoff (checked 27 Nov 2026):** `@cloudflare/vitest-pool-workers` is deprecated ("renamed to @cloudflare/vitest-plugin"). The new plugin peers on `vitest ^4.1.0 || ^5.0.0`, so Vitest 5 is used (Joshua chose it). pnpm 12 fails an install on unapproved build scripts, so `pnpm-workspace.yaml` carries `allowBuilds: { esbuild: true, workerd: true }`. All of this was proven in a scratchpad trial: Vitest 5.1.2 + plugin 1.9.2 ran a Durable Object WebSocket, alarm and SQLite test 2/2 green; TS 6.0.3 typechecked it with the base config below; ESLint 10 needed `jiti` to load `eslint.config.ts`.
- **Format:** Prettier with `semi: false`, `singleQuote: false`, `tabWidth: 2`, `trailingComma: "es5"`, `printWidth: 100`. Markdown and `docs/` are not formatted by Prettier, because prose tables are hand-aligned.
- **Code style:** kebab-case file names, PascalCase types, camelCase functions, no emojis in code or comments. No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`. No default exports except where a tool requires one (`eslint.config.ts`, `vitest.config.ts`, the Worker entry). Files stay under ~200 lines.
- **Rules package purity (D29):** no `Math.random`, `Date`, `fetch`, `crypto`, timers or `console` in `packages/rules/src`. ESLint enforces this (Task 1). The state is plain JSON-serialisable data (no classes, Maps, Sets or `undefined`-only fields), because Plan 2 stores it in Durable Object SQLite.
- **Credentials:** Claude never runs `wrangler login` and never reads `.env*`, `.dev.vars*` or `~/.wrangler`. Joshua signs in himself with `! pnpm --filter @onnu/spike-do-websocket-alarm exec wrangler login`.
- **The surprise:** no personal words, names or the welcome note in code, tests or fixtures in Plan 1 (player ids in tests are `"a"`, `"b"`, `"c"` ...). Never copy anything from `~/Downloads`. Never suggest contacting her.
- **Long-running processes:** Joshua starts dev servers himself. Claude runs only commands that finish (`pnpm check`, `vitest run`, `wrangler types`).
- **Done for each task:** the task's own verification passes, and from Task 1 on, `pnpm check` exits 0. Paste the output.

## Review Focus

1. **Both piles run dry during a big draw** (six players hoarding, then a 12-card stack). Expected: the player draws what exists, nothing throws, the turn still passes and no card is lost or duplicated. Pinned by Task 6 "draws only what exists when both piles are empty" and Task 8 "taking a stack larger than the cards left draws what exists".
2. **A move from someone who isn't seated** (a D14 spectator, or a stale tab). Expected: error `unknown_player`, state unchanged. Pinned by Task 7 "rejects a move from a player who is not seated".
3. **The same move delivered twice** (a double tap, a retried WebSocket message). Expected: the second play of the same card fails with `card_not_in_hand` or `not_your_turn`; a second catch fails with `no_onnu_window`. Pinned by Task 7 "rejects the same play sent twice" and Task 9 "a second Deiiii! does nothing".
4. **Peeking through card ids.** Ids encode the card face (`"red-5-2"`), so any id of another player's card in a view is a leak. Expected: a view holds no id from another hand, the draw pile or the discard pile below the top card, and the drawn-card id goes only to the player who drew it. Pinned by Task 10 "leaks no card id the viewer may not see".
5. **Onnu! when the one-card player moves next** (two players, Poda leaves you on one card, so your own next move comes straight after). Expected: your own next move closes the window too, whether or not you called. Pinned by Task 9 "the one-card player's own next move closes the window".

---

### Task 1: Repository and toolchain

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `.gitignore`, `.prettierrc.json`, `.prettierignore`, `tsconfig.base.json`, `tsconfig.json`, `eslint.config.ts`
- Generated: `pnpm-lock.yaml` (by pnpm only, never by hand)

**Interfaces:**
- Produces: root scripts that every later task runs:
  - `format` = `prettier --write .`
  - `format:check` = `prettier --check .`
  - `typecheck` = `tsc -p tsconfig.json && pnpm -r --if-present typecheck`
  - `lint` = `eslint --max-warnings 0 .`
  - `test` = `pnpm -r --if-present test`
  - `check` = `pnpm format:check && pnpm typecheck && pnpm lint && pnpm test`
- Produces: `tsconfig.base.json`, which every package extends: `target`/`lib` `es2024`, `module: "esnext"`, `moduleResolution: "bundler"`, `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `isolatedModules`, `skipLibCheck`, `noEmit`, `types: []`. Each package names its own `types`.

- [ ] **Step 1: Initialise git and commit the docs to `main`.** Run `git init -b main`, `git config core.hooksPath .githooks` (the hook itself arrives in Task 2), then show Joshua `git status`. On his yes: `git add docs && git commit -m "docs: Onnu design spec, handoff and Plan 1"`. Then `git switch -c feat/plan-1-foundations`.
- [ ] **Step 2: Write the root files.**
  - `package.json`: `"name": "onnu"`, `"private": true`, `"type": "module"`, the `packageManager` and `engines` above, and the scripts above.
  - `pnpm-workspace.yaml`: `packages: ["packages/*", "spikes/*"]`, `allowBuilds: { esbuild: true, workerd: true }`, `engineStrict: true`. `apps/*` is added by the plan that creates the first app.
  - `.gitignore`: `node_modules`, `coverage`, `dist`, `.wrangler`, `.DS_Store`, `**/.env`, `**/.env.*` with `!**/.env.template`, `**/.dev.vars`, `**/.dev.vars.*`, `*.pem`.
  - `.prettierrc.json`: the format in Global Constraints. `.prettierignore`: `pnpm-lock.yaml`, `**/*.md`, `docs/`, `**/worker-configuration.d.ts`, `.wrangler/`.
  - `tsconfig.json` (root, for the root config files only): extends the base, `types: ["node"]`, `include: ["*.ts"]`.
  - `eslint.config.ts`, using `defineConfig` from `eslint/config`:
    1. ignores `**/node_modules/**`, `**/.wrangler/**`, `**/worker-configuration.d.ts`, `docs/**`
    2. `js.configs.recommended`, then `tseslint.configs.strictTypeChecked` with `parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }`
    3. rules for all files: `@typescript-eslint/consistent-type-assertions: ["error", { assertionStyle: "never" }]`, `@typescript-eslint/no-non-null-assertion: "error"`, `no-console: "error"`
    4. for `packages/rules/src/**`: `no-restricted-globals: ["error", "Date", "fetch", "crypto", "setTimeout", "setInterval"]` and `no-restricted-properties: ["error", { object: "Math", property: "random" }]`, each with a message naming D29
    5. for `**/*.mjs`: `tseslint.configs.disableTypeChecked`, and `no-console: "off"` for `**/scripts/*.mjs`
- [ ] **Step 3: Install.** `pnpm add -w -D typescript@6.0.3 eslint@^10.15.0 @eslint/js@^10.0.1 typescript-eslint@^8.74.0 jiti prettier@^3.10.1 @types/node@^24.19.4`. Expected: no `ERR_PNPM_IGNORED_BUILDS`, and `pnpm-lock.yaml` is created.
- [ ] **Step 4: Prove the guardrails bite.** Create `probe.ts` at the root (the root tsconfig includes `*.ts`) holding `export const x: any = 1;`. Run `pnpm format:check` (expected: FAIL naming `probe.ts`) and `pnpm exec eslint probe.ts` (expected: FAIL with `no-explicit-any`). Delete it. The D29 purity rule is proven in Task 5, once `packages/rules` has a tsconfig.
- [ ] **Step 5: Run `pnpm check`.** Expected: exit 0. Tests run nothing yet: no package has a `test` script until Task 4.

### Task 2: Guardrails for agents (CLAUDE.md, AGENTS.md, rules, hooks)

**Files:**
- Create: `CLAUDE.md`, `AGENTS.md`, `README.md`
- Create: `.claude/rules/quality.md`, `security.md` (always loaded), and `rules-engine.md`, `server.md`, `ui.md`, `tests.md` (path-scoped)
- Create: `.claude/settings.json`, `.claude/hooks/format-and-lint.sh`, `.claude/hooks/block-env-in-bash.sh`, `.githooks/pre-commit`

Use fragrance-medusa's files (`~/code/fragrance-medusa/CLAUDE.md`, `.claude/rules/quality.md`, `.claude/rules/security.md`, `.claude/rules/tests.md`, `.claude/hooks/*`, `.githooks/pre-commit`) as the shape. They are Joshua's own files. Replace every Medusa-specific line; carry nothing about Medusa, Stripe or the shop.

- [ ] **Step 1: `CLAUDE.md`.** First line `@AGENTS.md`. Then project rules: the topic rules location (quality and security always load); read the spec and keep to its D-numbers, and stop and say so if code must differ; feature branch, one commit per plan part, commit only when asked, no co-author or "Generated with" lines; done means `pnpm check` passes with output pasted; Joshua runs dev servers and `wrangler login` himself; explain new files line by line when asked. Add a **Surprise** section: this is a surprise for the person it is made for; never suggest contacting her or asking her anything; personal words live only in `apps/web/src/content/` in this private repo; never read or copy the WhatsApp export in `~/Downloads`. End with the same "Compact instructions" paragraph as fragrance-medusa.
- [ ] **Step 2: `AGENTS.md`.** Sections: Overview (what Onnu is in one paragraph, without personal words); Layout (a tree of the root, `packages/rules`, `spikes/do-websocket-alarm`, and `apps/server` and `apps/web` marked "later plans"); Commands (`pnpm install`, `pnpm check`, `pnpm --filter @onnu/rules test`, `pnpm --filter @onnu/rules exec vitest run test/stacking.test.ts`); Where to look (a table: rule logic → `packages/rules/src`, rule tests → `packages/rules/test`, spike → `spikes/...`, spec and plans → `docs/`); Code style (Global Constraints, copied); Off-limits (`node_modules`, the lockfile by hand, `.wrangler/`, `.env*`, `.dev.vars*`, generated `worker-configuration.d.ts` by hand: regenerate it with `wrangler types`).
- [ ] **Step 3: `.claude/rules/`.**
  - `quality.md` (always): fragrance-medusa's version, with Medusa lines replaced by: errors in the rules engine are returned codes (`RuleErrorCode`), never throws; no new dependency without asking Joshua; no dead code, unused exports or `console`.
  - `security.md` (always): never read or print `.env*`, `.dev.vars*` or wrangler credentials (key names only); no player can see another's hand (D29): the server sends only `toPlayerView` output; card ids encode the card face, so treat them as secret; validate every client message on the server; nothing is sent to her device before reveal day; no Thuriyam code, prompts, data or client names.
  - `rules-engine.md` (`paths: ["packages/rules/**"]`): pure functions, with randomness only through the `rng` argument; `applyMove` never throws for an illegal move and never mutates its input; state is JSON-serialisable; every rule change starts with a failing test that names its D-number.
  - `server.md` (`paths: ["apps/server/**", "spikes/**"]`): one Durable Object per game is the authority; crypto-backed `rng`; one alarm per object, so store the due times and re-arm the earliest; alarm handlers are idempotent; WebSocket Hibernation API (`ctx.acceptWebSocket`), never in-memory socket lists.
  - `ui.md` (`paths: ["apps/web/**"]`): flat only (no gradients, glows or blurred shadows, D18); colour is never the only cue; never the original game's name, logo, art or layout; personal words only in `apps/web/src/content/`; laptop first, phone first-class (D23).
  - `tests.md` (`paths: ["**/test/**", "**/*.test.ts"]`): test first; a `describe` names the D-number (`describe("D8 Addi venuma", ...)`); test names read as rules; happy path, edge case and failure case for each rule; seeded `rng` only, never real randomness; never weaken a failing test, and say why before changing one.
- [ ] **Step 4: `.claude/settings.json` and hooks.** Deny `Read` and `Edit` on fragrance-medusa's explicit `.env` list (no `.env*` wildcard, so `.env.template` stays readable), plus `./**/.dev.vars` and `./**/.dev.vars.*`, and `Read` on `./**/*.pem`; deny `Edit(./pnpm-lock.yaml)`, `Edit(./node_modules/**)`, `Read(~/Downloads/**)` (Claude's call: Onnu never needs Downloads, and the WhatsApp export lives there), `Bash(git push --force*)`, `Bash(git push -f*)`, `Bash(*wrangler login*)`. Hooks are wired as in fragrance-medusa. `block-env-in-bash.sh`: fragrance-medusa's script, also blocking `.dev.vars`. `format-and-lint.sh`: for `*.ts`, `*.mjs` and `*.json` files inside `$CLAUDE_PROJECT_DIR` (skipping `node_modules`, `.wrangler`), run `pnpm exec prettier --write` and then, for `.ts` and `.mjs` only, `pnpm exec eslint --max-warnings 0 --no-warn-ignored <file>` from the project root; exit 2 with the output on failure. `chmod +x` both.
- [ ] **Step 5: `.githooks/pre-commit`** runs `pnpm check`, with fragrance-medusa's header comment adjusted. `chmod +x`.
- [ ] **Step 6: Verify the hooks.**
  - `echo '{"tool_input":{"command":"cat apps/server/.dev.vars"}}' | .claude/hooks/block-env-in-bash.sh; echo $?`. Expected: the "Blocked" message, then `2`.
  - The same with `"command":"cat .env.template"`. Expected: `0`.
  - Write a scratch `eslint.probe.ts` at the root holding `const y: any = 1`, run `echo "{\"tool_input\":{\"file_path\":\"$PWD/eslint.probe.ts\"}}" | CLAUDE_PROJECT_DIR=$PWD .claude/hooks/format-and-lint.sh; echo $?`. Expected: the ESLint output, then `2`. Delete the probe.
  - `pnpm check`. Expected: exit 0.

### Task 3: CI, GitHub repo and commit C1

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Write `ci.yml`.** Name `CI`; on `pull_request` and on `push` to `main`; `permissions: contents: read`; `concurrency` per ref with `cancel-in-progress: true`. One job `check` on `ubuntu-latest`: `actions/checkout@v7`, `pnpm/action-setup@v6` (it reads `packageManager`, so give no version), `actions/setup-node@v7` with `node-version: 24` and `cache: pnpm`, `pnpm install --frozen-lockfile`, `pnpm check`. These were the latest releases on 27 Nov 2026 (checkout v7.0.1, setup-node v7.1.0, action-setup v6.1.1).
- [ ] **Step 2: Run `pnpm check`.** Expected: exit 0.
- [ ] **Step 3: Commit C1.** Show Joshua `git status` and the file list. On his yes: `git add -A && git commit` with the subject `chore: workspace, guardrails and CI` and a body listing the pinned tool versions and why Vitest is on 5 (the plugin rename). The pre-commit hook runs `pnpm check`. Expected: it passes.
- [ ] **Step 4: Create the GitHub repo and open a draft PR.** Ask Joshua first. On his yes: `gh repo create joshlijo/onnu --private --source . --remote origin`, `git push -u origin main`, `git push -u origin feat/plan-1-foundations`, then `gh pr create --draft --base main --title "Plan 1: foundations and rules engine" --body "<goal line, links to the spec and this plan, the three planned commits>"`.
- [ ] **Step 5: Watch CI.** `gh pr checks --watch`. Expected: `check` passes. Paste the result.

### Task 4: Cloudflare spike (WebSocket + alarm on the free plan) and commit C2

**Files:**
- Create: `spikes/do-websocket-alarm/package.json` (`"name": "@onnu/spike-do-websocket-alarm"`, private, `type: module`)
- Create: `spikes/do-websocket-alarm/wrangler.jsonc`, `tsconfig.json`, `vitest.config.ts`, `src/index.ts`, `test/spike-room.test.ts`, `scripts/check-deployed.mjs`
- Generated: `spikes/do-websocket-alarm/worker-configuration.d.ts` (by `wrangler types`; committed)
- Modify: `docs/2026-11-27-onnu-design.md` (amendment A4: D21 evidence)

**Interfaces:**
- `wrangler.jsonc`: `name: "onnu-spike"`, `main: "src/index.ts"`, `compatibility_date: "2026-11-20"`, one Durable Object binding `SPIKE_ROOM` → class `SpikeRoom`, `migrations: [{ tag: "v1", new_sqlite_classes: ["SpikeRoom"] }]` (the free plan allows SQLite-backed objects only).
- Worker `fetch`: routes every request to `SPIKE_ROOM.idFromName(url.pathname)`.
- `SpikeRoom extends DurableObject<Env>` (from `cloudflare:workers`). It creates the `alarm_log (fired_at INTEGER NOT NULL)` table in its constructor. `fetch` answers 426 without `Upgrade: websocket`, otherwise `ctx.acceptWebSocket(server)` and 101. `webSocketMessage` handles:
  - `"alarm:<ms>"` with an integer between 1000 and 60000 → `setAlarm(Date.now() + ms)`, replies `"alarm-set"`
  - `"status"` → replies `JSON.stringify({ alarms: <rows in alarm_log> })`
  - any other string → `"echo:<text>"`; binary → `"binary-ignored"`
  - `alarm()` inserts a row and sends `"alarm-fired"` to every socket from `ctx.getWebSockets()`.
- Package scripts: `types` = `wrangler types`, `typecheck` = `tsc -p tsconfig.json`, `test` = `vitest run`, `deploy` = `wrangler deploy`, `check:deployed` = `node scripts/check-deployed.mjs`.
- `tsconfig.json`: extends the base; `types: ["./worker-configuration.d.ts", "@cloudflare/vitest-plugin/types"]`; includes `src`, `test`, `vitest.config.ts`.
- `vitest.config.ts`: `plugins: [cloudflareTest({ wrangler: { configPath: "./wrangler.jsonc" } })]`, importing `cloudflareTest` from `@cloudflare/vitest-plugin`.
- Tests get `env` and `exports` from `cloudflare:workers` (the `cloudflare:test` `env` and `SELF` are deprecated), and `runDurableObjectAlarm` and `runInDurableObject` from `cloudflare:test`.

- [ ] **Step 1: Install and generate types.** `cd spikes/do-websocket-alarm && pnpm add -D wrangler@^4.168.0 @cloudflare/vitest-plugin@^1.9.2 vitest@^5.1.2`, write `wrangler.jsonc`, then `pnpm types`. Expected: `worker-configuration.d.ts` exists and declares `SPIKE_ROOM` on `Env`.
- [ ] **Step 2: Write the failing tests** in `test/spike-room.test.ts`:
  - `it("echoes text over a WebSocket")`: connect to `/room-a`, send `"hello"`, expect `"echo:hello"`.
  - `it("refuses a request without a WebSocket upgrade")`: plain fetch, expect status 426.
  - `it("rejects an alarm delay outside 1 to 60 seconds")`: send `"alarm:10"`, expect `"echo:alarm:10"`, and `runDurableObjectAlarm(stub)` resolves to `false`.
  - `it("fires an alarm, logs it in SQLite and tells connected sockets")`: send `"alarm:1000"`, expect `"alarm-set"`; `runDurableObjectAlarm(stub)` resolves to `true`; the socket gets `"alarm-fired"`; `runInDurableObject` reads `SELECT COUNT(*) AS n FROM alarm_log` and gets `1`.
  - Connect with `exports.default.fetch("https://spike.test/<room>", { headers: { Upgrade: "websocket" } })`, then `response.webSocket.accept()`.
- [ ] **Step 3: Run `pnpm test`** in the spike. Expected: FAIL (`src/index.ts` does not exist).
- [ ] **Step 4: Implement `src/index.ts`** to the interface above.
- [ ] **Step 5: Run `pnpm test`.** Expected: 4 passed. Then `pnpm check` from the root. Expected: exit 0.
- [ ] **Step 6: Write `scripts/check-deployed.mjs`.** It takes the base URL (`https://onnu-spike.<subdomain>.workers.dev`) as `process.argv[2]`, uses Node's global `WebSocket` with `wss://`, and prints one line per check with PASS or FAIL. It exits 1 on any FAIL and times each wait out after 30 seconds.
  - **Live:** connect to `/live-<Date.now()>`, expect the echo, send `"alarm:5000"`, then receive `"alarm-fired"` on the same open socket.
  - **Away:** connect to `/away-<Date.now()>`, send `"alarm:5000"`, close the socket, wait 20 seconds, reconnect, send `"status"`, expect `{"alarms":1}`. This shows the alarm fired with nobody connected, which is what turn-by-turn play (D12, D13) needs.
- [ ] **Step 7 (Joshua): Deploy and run the check.** Joshua runs `! pnpm --filter @onnu/spike-do-websocket-alarm exec wrangler login`, then `! pnpm --filter @onnu/spike-do-websocket-alarm run deploy`, then `! pnpm --filter @onnu/spike-do-websocket-alarm run check:deployed <url from the deploy output>`. If wrangler asks for a workers.dev subdomain on first use, Joshua picks one in the Cloudflare dashboard (avoid personal words: the subdomain is public). Expected: every line PASS. If the deploy asks for a paid plan or fails on `new_sqlite_classes`, stop. D21 then needs a decision from Joshua, so Plan 2 must not start.
- [ ] **Step 8: Record the result as amendment A4.** Use the `decision-spec` skill. Add an A4 row to the spec's amendment table and the handoff's table: "D21: spike passed on the free plan on <date>: WebSocket echo, alarm while connected, alarm while nobody connected". In D21, replace "Provisional until a spike shows…" with that evidence, marked **revised (<date>)**.
- [ ] **Step 9 (Joshua): Delete the deployed Worker.** It is a public, unauthenticated URL. `! pnpm --filter @onnu/spike-do-websocket-alarm exec wrangler delete`. The folder stays until Plan 2 replaces it with `apps/server`.
- [ ] **Step 10: Commit C2.** On Joshua's yes: subject `spike: Durable Object WebSocket and alarm on the free plan`, with a body giving the check output summary and the date. Push. Expected: CI passes.

### Task 5: Cards, deck and shuffle

**Files:**
- Create: `packages/rules/package.json` (`"name": "@onnu/rules"`, private, `type: module`, `"exports": { ".": "./src/index.ts" }`, scripts `typecheck` = `tsc -p tsconfig.json` and `test` = `vitest run`). No build step: later apps import the TS source through Vite and wrangler.
- Create: `packages/rules/tsconfig.json` (extends the base, `types: []`, includes `src`, `test`, `vitest.config.ts`), `packages/rules/vitest.config.ts` (`include: ["test/**/*.test.ts"]`)
- Create: `packages/rules/src/constants.ts`, `cards.ts`, `rng.ts`, `deck.ts`, `index.ts`
- Test: `packages/rules/test/seeded-rng.ts`, `packages/rules/test/deck.test.ts`

**Interfaces:**
- `constants.ts`: `COLOURS = ["red", "yellow", "green", "blue"] as const`, `HAND_SIZE = 7`, `MIN_PLAYERS = 2`, `MAX_PLAYERS = 6`, `KONJO_DRAW = 2`, `NERAIYA_DRAW = 4`, `SMACK_DRAW = 1`, `FULL_DECK_SIZE = 116`, `CLASSIC_DECK_SIZE = 108`.
- `cards.ts`:
  - `type Colour = (typeof COLOURS)[number]`, `type CardId = string`
  - `type NumberCard = { id: CardId; kind: "number"; colour: Colour; value: number }`
  - `type ColouredPowerKind = "poda" | "venda" | "konjo" | "kovam"`, `type ColouredPowerCard = { id: CardId; kind: ColouredPowerKind; colour: Colour }`
  - `type WildKind = "rainbow-da" | "neraiya" | "addi-venuma"`, `type WildCard = { id: CardId; kind: WildKind }`
  - `type Card = NumberCard | ColouredPowerCard | WildCard`
  - `isWild(card: Card): card is WildCard`, `isColour(value: unknown): value is Colour`
  - `type RoomRules = { stacking: boolean; catchPenalty: 2 | 4; signatureCards: boolean }` and `DEFAULT_ROOM_RULES: RoomRules = { stacking: true, catchPenalty: 4, signatureCards: true }` (D11)
- Card ids are `<colour>-<value>-<copy>` for numbers (`"red-0-1"`, `"red-5-2"`), `<colour>-<kind>-<copy>` for coloured power cards (`"blue-konjo-2"`, `"green-kovam-1"`) and `<kind>-<copy>` for wilds (`"neraiya-3"`). Copies count from 1.
- `rng.ts`: `type Rng = () => number` (a value in `[0, 1)`), and `shuffle<T>(items: readonly T[], rng: Rng): T[]`, a Fisher–Yates shuffle into a new array using `Math.floor(rng() * (i + 1))`.
- `deck.ts`: `buildDeck(rules: RoomRules): Card[]`, in a fixed order: colour by colour in `COLOURS` order (numbers 0–9, then Poda, Venda, Konjo, Kovam), then Rainbow da, Neraiya, Addi venuma. With `signatureCards: false` it leaves out Kovam and Addi venuma (D3, D11).
- `test/seeded-rng.ts`: `seededRng(seed: number): Rng` (mulberry32). Test-only.

- [ ] **Step 1: Write the failing tests** in `deck.test.ts`, `describe("D3 deck")`:
  - `it("has 116 cards with the signature cards")`: `buildDeck(DEFAULT_ROOM_RULES).length === 116`
  - `it("has 108 cards without the signature cards")` and none of kind `kovam` or `addi-venuma`
  - `it("has one 0 and two each of 1 to 9 per colour")`: for each colour, 19 number cards; value 0 appears once, 1–9 twice each
  - `it("has two Poda, Venda and Konjo and one Kovam per colour")`
  - `it("has four each of Rainbow da, Neraiya and Addi venuma")`
  - `it("gives every card a unique id")` and `it("names cards by colour, face and copy")`: the deck contains `"red-0-1"`, `"red-5-2"`, `"blue-konjo-2"`, `"green-kovam-1"`, `"neraiya-4"`
  - `describe("shuffle")`: `it("returns a permutation and leaves the input untouched")`; `it("is repeatable with the same seed")` (two `seededRng(42)` runs give equal order); `it("gives a different order for a different seed")`
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** `constants.ts`, `cards.ts`, `rng.ts`, `deck.ts` to the interfaces. `index.ts` re-exports the public names (types, `buildDeck`, `shuffle`, the constants, `DEFAULT_ROOM_RULES`).
- [ ] **Step 4: Run** the tests, then `pnpm check`. Expected: all pass, exit 0.
- [ ] **Step 5: Prove the purity rule.** Add `src/probe.ts` holding `export const roll = (): number => Math.random()` and run `pnpm exec eslint packages/rules/src/probe.ts`. Expected: FAIL with the D29 `Math.random` message. Delete the probe.

### Task 6: Game state, setup and drawing

**Files:**
- Create: `packages/rules/src/state.ts`, `errors.ts`, `setup.ts`, `draw-pile.ts`, `turn-order.ts`
- Test: `packages/rules/test/state-with.ts`, `setup.test.ts`, `draw-pile.test.ts`

**Interfaces:**
- `state.ts`:
  ```ts
  type PlayerId = string
  type StackState = { count: number; from: PlayerId; bounced: boolean }
  type OnnuWindow = { playerId: PlayerId; called: boolean }
  type GameState = {
    rules: RoomRules
    players: { id: PlayerId; hand: Card[] }[] // seat order
    drawPile: Card[] // last element is the top
    discardPile: Card[] // last element is the top card
    activeColour: Colour // the top card's colour, or the colour chosen for a wild
    turn: PlayerId
    direction: 1 | -1
    stack: StackState | null // a Konjo/Neraiya stack facing `turn`
    silenced: PlayerId | null // D9: limited to numbers on their next turn
    drawnCardId: CardId | null // D1: drawn this turn and playable
    onnu: OnnuWindow | null // D7
    status: "playing" | "finished"
    winner: PlayerId | null
  }
  ```
- `errors.ts`: `type RuleErrorCode = "game_over" | "unknown_player" | "not_your_turn" | "card_not_in_hand" | "card_not_playable" | "silenced" | "only_drawn_card" | "colour_required" | "colour_not_allowed" | "must_answer_stack" | "no_stack" | "already_drew" | "nothing_to_pass" | "no_onnu_window" | "not_onnu_player" | "onnu_already_called" | "cannot_catch_self"`; `type MoveResult = { ok: true; state: GameState } | { ok: false; error: RuleErrorCode }`; `type SetupErrorCode = "invalid_player_count" | "duplicate_player" | "first_player_not_seated"`; `type CreateGameResult = { ok: true; state: GameState } | { ok: false; error: SetupErrorCode }`.
- `setup.ts`:
  - `type CreateGameInput = { playerIds: PlayerId[]; firstPlayerId: PlayerId; rules?: RoomRules }`. Who goes first is the server's call (Plan 2; the loser in a rematch, D15).
  - `setupGame(orderedDeck: Card[], input: CreateGameInput, rng: Rng): CreateGameResult`: validates (2–6 players, unique ids, first player seated); deals `HAND_SIZE` cards one at a time round the seats, starting at seat 0, from the top (end) of the pile; flips the top card; while it is not a number, inserts it back at `Math.floor(rng() * (drawPile.length + 1))` and flips again (D4); `activeColour` is the start card's colour, `direction: 1`, everything else null or empty.
  - `createGame(input: CreateGameInput, rng: Rng): CreateGameResult` = `setupGame(shuffle(buildDeck(rules), rng), input, rng)`.
- `draw-pile.ts`: `drawCards(draft: GameState, playerId: PlayerId, count: number, rng: Rng): number`. Mutates the draft it is given (callers pass a clone) and returns how many were drawn. When the draw pile is empty, it shuffles every discard except the top card into a new draw pile (D10); when that is empty too, it stops early.
- `turn-order.ts`: `seatAfter(state: GameState, playerId: PlayerId, steps: number): PlayerId` (follows `direction`, wraps round); `endTurn(draft: GameState, next: PlayerId): void` (sets `turn`, clears `drawnCardId`, and clears `silenced` if it named the player whose turn is ending).
- `test/state-with.ts`: `stateWith(spec: StateSpec): GameState`, where `StateSpec = { hands: Record<PlayerId, CardId[]>; top: CardId; activeColour?: Colour; drawPile?: CardId[]; turn?: PlayerId; direction?: 1 | -1; stack?: StackState; silenced?: PlayerId; drawnCardId?: CardId; onnu?: OnnuWindow; rules?: Partial<RoomRules> }`. Seat order is the key order of `hands`. `turn` defaults to the first seat, and `activeColour` to the top card's colour (required when `top` is a wild). The cards come from `buildDeck(rules)` by id. When `drawPile` is not given, the draw pile is every unplaced card in deck order. Any unplaced card goes under the top card in the discard pile, so a state always holds the full deck. It throws on an unknown or repeated id (it is test code). Also export `cardCount(state): number` and `allIds(state): CardId[]`.

- [ ] **Step 1: Write the failing tests.**
  - `setup.test.ts`, `describe("D2 D4 setup")`: `it("deals 7 cards to each of 2 to 6 players")`; `it("rejects 1 player and 7 players")` → `invalid_player_count`; `it("rejects a repeated player id")` → `duplicate_player`; `it("rejects a first player who is not seated")` → `first_player_not_seated`; `it("starts on a number card")` (createGame over 50 seeds: the top card is always a number); `it("puts a non-number start card back and flips again")` (`setupGame` with `rng = () => 0`, so the card goes back to the bottom, and an ordered deck whose top after dealing is `"red-poda-1"`, then `"blue-7-1"`: top is `blue-7-1`, `activeColour` is `"blue"`, and `red-poda-1` is in the draw pile); `it("keeps all 116 cards")`; `it("uses the 108-card deck when signature cards are off")`.
  - `draw-pile.test.ts`, `describe("D10 reshuffle")`: `it("draws from the top of the pile")`; `it("reshuffles the discards under the top card when the pile runs out")` (the top card stays, the pile is refilled, and the count is conserved); `it("keeps the active colour of a wild top card after a reshuffle")`; `it("draws only what exists when both piles are empty")` (Review Focus 1: it returns the smaller number and nothing throws).
- [ ] **Step 2: Run** `pnpm --filter @onnu/rules test`. Expected: the new files FAIL.
- [ ] **Step 3: Implement** `state.ts`, `errors.ts`, `setup.ts`, `draw-pile.ts`, `turn-order.ts` and `test/state-with.ts`. Export `createGame` and the types from `index.ts`; `setupGame` and `drawCards` stay internal.
- [ ] **Step 4: Run** the tests, then `pnpm check`. Expected: pass, exit 0.

### Task 7: Moves, matching and basic turns (D1, Poda, Venda)

**Files:**
- Create: `packages/rules/src/moves.ts`, `playable.ts`, `apply-move.ts`, `card-effects.ts`, `moves/play-card.ts`, `moves/draw-card.ts`, `moves/pass-turn.ts`
- Test: `packages/rules/test/basic-turns.test.ts`, `packages/rules/test/power-cards.test.ts`

**Interfaces:**
- `moves.ts`: `type Move = { type: "play"; playerId: PlayerId; cardId: CardId; colour?: Colour } | { type: "draw"; playerId: PlayerId } | { type: "pass"; playerId: PlayerId } | { type: "take-stack"; playerId: PlayerId } | { type: "call-onnu"; playerId: PlayerId } | { type: "catch"; playerId: PlayerId }`. For `catch`, `playerId` is the catcher.
- `playable.ts`: `playBlocker(state: GameState, playerId: PlayerId, card: Card): RuleErrorCode | null` is the single source of truth for whether a card can be played now. `canPlayCard(...)` is `playBlocker(...) === null`. `playableCardIds(state, playerId): CardId[]` gives the ids in hand order, or `[]` when it is not their turn. The checks, in order:
  1. `drawnCardId` is set and this is another card → `only_drawn_card`
  2. facing a stack → the D5/D8 rules (Task 8)
  3. `silenced` is this player and the card is not a number → `silenced` (Task 9)
  4. wild → playable
  5. colour equals `activeColour`, or both are numbers with the same value, or both are the same power kind → playable
  6. otherwise → `card_not_playable`
- `apply-move.ts`: `applyMove(state: GameState, move: Move, rng: Rng): MoveResult`. It works on `structuredClone(state)`, so the input is never mutated. It checks in this order: `status === "finished"` → `game_over`; `move.playerId` not seated → `unknown_player`; `call-onnu` and `catch` go to Task 9's handlers (they ignore whose turn it is); `turn !== playerId` → `not_your_turn`; then the move's handler. Before a successful `play`, `draw`, `pass` or `take-stack`, it closes any Onnu window (`onnu = null`; Task 9 tests this).
- `moves/play-card.ts`: checks, in order: card in hand → `card_not_in_hand`; wild without a valid colour (`isColour`) → `colour_required`; coloured card with a colour → `colour_not_allowed`; `playBlocker`. Then it moves the card to the discard pile, sets `activeColour`, and calls `applyCardEffect`.
- `card-effects.ts`: `applyCardEffect(draft: GameState, playerId: PlayerId, card: Card, rng: Rng): void`. This task covers: number and Rainbow da → `endTurn(draft, seatAfter(playerId, 1))`; Poda → `seatAfter(playerId, 2)`; Venda → flip `direction`, then with 2 players act as Poda, else `seatAfter(playerId, 1)` in the new direction. Tasks 8 and 9 add the other kinds and winning.
- `moves/draw-card.ts`: facing a stack → `must_answer_stack`; `drawnCardId` already set → `already_drew`. Draws 1 (A3: allowed even with a playable card in hand). If the drawn card passes `playBlocker`, sets `drawnCardId` and keeps the turn; otherwise `endTurn` to the next seat. When nothing could be drawn, the turn ends too.
- `moves/pass-turn.ts`: facing a stack → `must_answer_stack`; `drawnCardId` not set → `nothing_to_pass`; otherwise `endTurn` to the next seat.

- [ ] **Step 1: Write the failing tests.**
  - `basic-turns.test.ts`, `describe("D1 turns")`, with three seats `a`, `b`, `c` unless named:
    - `it("plays a card that matches the colour")`, `it("plays a card that matches the number")`, `it("plays a wild on anything and sets the chosen colour")`
    - `it("rejects a card that matches nothing")` → `card_not_playable`
    - `it("rejects a wild with no colour or an unknown colour")` → `colour_required` when `colour` is left out, and for `"purple"` (set with `Reflect.set(move, "colour", "purple")`, which stands in for untrusted JSON without a cast)
    - `it("rejects a colour on a coloured card")` → `colour_not_allowed`
    - `it("rejects a move out of turn")` → `not_your_turn`
    - `it("rejects a card that is not in your hand")` → `card_not_in_hand`
    - `it("rejects a move from a player who is not seated")` → `unknown_player` (Review Focus 2)
    - `it("rejects the same play sent twice")`: apply the same play to the result; expect `not_your_turn` (Review Focus 3)
    - `it("lets you draw even when you hold a playable card")` (A3)
    - `it("lets you play the card you just drew when it is playable")`, `it("allows only the drawn card after drawing")` → `only_drawn_card`, `it("passes after drawing a playable card")`
    - `it("ends your turn when the drawn card is not playable")`, `it("rejects a second draw in one turn")` → `already_drew`, `it("rejects a pass without drawing")` → `nothing_to_pass`
    - `it("never changes the state it was given")`: deep-freeze the input (a small recursive `Object.freeze` helper in the test); `applyMove` still succeeds and the input stays equal to a copy taken before
    - `it("rejects any move once the game is over")` → `game_over`
  - `power-cards.test.ts`: `describe("Poda")`: `it("skips the next player")` (a → c); `it("gives you another turn with two players")`. `describe("Venda")`: `it("reverses the direction with three players")` (a plays, then turn is c, and `direction` is `-1`); `it("acts as Poda with two players")`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the files to the interfaces. Export `applyMove`, `playableCardIds` and `Move` from `index.ts`.
- [ ] **Step 4: Run** the tests, then `pnpm check`. Expected: pass, exit 0.

### Task 8: Stacking and Addi venuma (D5, D8, A1, A3, stacking off)

**Files:**
- Create: `packages/rules/src/moves/take-stack.ts`
- Modify: `packages/rules/src/playable.ts` (the facing-a-stack check), `card-effects.ts` (Konjo, Neraiya, Addi venuma)
- Test: `packages/rules/test/stacking.test.ts`, `packages/rules/test/addi-venuma.test.ts`

**Interfaces:**
- Facing a stack (`stack !== null` and `turn === playerId`) in `playBlocker`: if `stack.bounced`, only `addi-venuma`; otherwise, with the top card a Konjo → `konjo`, `neraiya` or `addi-venuma`; with the top card a Neraiya → `neraiya` or `addi-venuma`. Anything else → `card_not_playable`. Colour does not matter for stacking.
- `card-effects.ts` additions:
  - Konjo or Neraiya with `rules.stacking`: `stack = { count: (stack?.count ?? 0) + KONJO_DRAW or NERAIYA_DRAW, from: playerId, bounced: false }`, then end the turn to the next seat.
  - Konjo or Neraiya without stacking: the next seat draws 2 or 4 at once and loses the turn; end the turn to `seatAfter(playerId, 2)`.
  - Addi venuma while facing a stack: `target = stack.from`; `stack = { count, from: playerId, bounced: true }`; `endTurn(draft, target)`.
  - Addi venuma with no stack: the next seat draws `SMACK_DRAW`, then it is their turn as normal (A1). With stacking off there is never a stack, so it is always a smack.
- `moves/take-stack.ts`: no stack → `no_stack`. The player draws `stack.count`, the stack is cleared, and `endTurn(draft, seatAfter(playerId, 1))` (A3: the player after the taker).
- `draw` and `pass` while facing a stack → `must_answer_stack` (already in Task 7's `draw-card.ts`; the tests here pin it).

- [ ] **Step 1: Write the failing tests.**
  - `stacking.test.ts`, `describe("D5 stacking")`:
    - `it("lets you add a Konjo or a Neraiya to a Konjo")`: stack counts 4 and 6
    - `it("lets you add only a Neraiya to a Neraiya")`: a Konjo → `card_not_playable`
    - `it("lets you stack a Konjo of any colour")`
    - `it("rejects a number or Rainbow da when facing a stack")`, and `it("rejects a plain draw or pass when facing a stack")` → `must_answer_stack`
    - `it("takes the whole stack and loses the turn")`: three seats; a Konjo, b Konjo, then c takes: c gains 4 cards and the turn goes to a
    - `it("taking a stack larger than the cards left draws what exists")` (Review Focus 1)
    - `describe("stacking off")`: `it("makes the next player draw 2 at once and lose the turn")` (a plays Konjo with three seats: b gains 2, turn is c, `stack` stays `null`); `it("makes the next player draw 4 on a Neraiya")`; `it("gives you another turn with two players")`
  - `addi-venuma.test.ts`, `describe("D8 Addi venuma")`:
    - `it("bounces the stack back to the player who sent it, with your colour")`: two seats; a Konjo, b Addi venuma (`"green"`): turn a, stack count 2, `bounced: true`, `activeColour: "green"`
    - `it("only lets a bounced stack be answered by Addi venuma or by taking it")`: a Konjo → `card_not_playable`
    - `it("bounces back again with another Addi venuma")`: the turn returns to b
    - `it("sends the stack to the last stacker with three players")`: a Konjo, b Konjo, c Addi venuma → turn b, count 4
    - `it("lets the player after the taker play next")` (A3): the same, then b takes: b gains 4 and the turn goes to c
    - `describe("with no stack")`: `it("makes the next player draw 1 and then take their turn")` (A1: b gains 1 and the turn is b); `it("cannot be stacked on or bounced")` (after the smack, `stack` is `null`)
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces.
- [ ] **Step 4: Run** the tests, then `pnpm check`. Expected: pass, exit 0.

### Task 9: Kovam, Onnu!/Deiiii! and winning (D7, D9, D10, A3)

**Files:**
- Create: `packages/rules/src/moves/onnu-calls.ts`
- Modify: `packages/rules/src/card-effects.ts` (Kovam, winning, opening the Onnu window), `playable.ts` (the silenced check is already in the order from Task 7; it needs to work)
- Test: `packages/rules/test/kovam.test.ts`, `onnu.test.ts`, `winning.test.ts`

**Interfaces:**
- Kovam effect: `endTurn(draft, next)` first, then `silenced = next`. The silence ends when that player's turn ends (`endTurn` already clears it).
- After any play, in `card-effects.ts`:
  - **Winning:** if the hand is empty: `status = "finished"`, `winner = playerId`, and the card's draw still happens (D10, A3). Konjo or Neraiya with stacking on → the next seat draws the full stack including this card. Without stacking → the next seat draws 2 or 4. Addi venuma bouncing → `stack.from` draws the stack. Addi venuma smacking → the next seat draws 1. Then `stack = null`. No Onnu window opens.
  - **Onnu window:** if exactly one card is left → `onnu = { playerId, called: false }`.
- `moves/onnu-calls.ts`:
  - `callOnnu(draft, playerId)`: no window → `no_onnu_window`; another player's window → `not_onnu_player`; already called → `onnu_already_called`; else `called = true`. The window stays open until the next move.
  - `catchOnnu(draft, catcherId, rng)`: no window → `no_onnu_window`; the catcher is the window's player → `cannot_catch_self`; already called → `onnu_already_called`; else the window's player draws `rules.catchPenalty` and `onnu = null`.

- [ ] **Step 1: Write the failing tests.**
  - `kovam.test.ts`, `describe("D9 Kovam")`: `it("limits the next player to numbers")` (b's Poda, Rainbow da and Neraiya → `silenced`; b's number in Kovam's colour plays); `it("lets a silenced player play a drawn number but not a drawn power card")`; `it("ends the silence after one turn")`; `it("cannot be played on a stack")` (facing a Konjo, Kovam → `card_not_playable`).
  - `onnu.test.ts`, `describe("D7 Onnu! and Deiiii!")`:
    - `it("opens a window when a play leaves you with one card")`
    - `it("keeps you safe once you call Onnu!")`: then a catch → `onnu_already_called`
    - `it("makes you draw 4 when caught first")`, and `it("makes you draw 2 when the room penalty is 2")`
    - `it("closes the window on the next player's move")`: b draws, then a catch → `no_onnu_window`
    - `it("the one-card player's own next move closes the window")` (Review Focus 5: two seats, a plays Poda to one card, then a draws)
    - `it("a second Deiiii! does nothing")` → `no_onnu_window` (Review Focus 3)
    - `it("rejects catching yourself")` → `cannot_catch_self`, `it("rejects someone else calling your Onnu!")` → `not_onnu_player`
    - `it("accepts a call or catch out of turn")`
  - `winning.test.ts`, `describe("D10 winning")`:
    - `it("wins when the last card is played")`: `status: "finished"`, `winner: "a"`
    - `it("still makes the next player draw on a winning Konjo")`: facing a stack of 2, a's last card is Konjo, so b gains 4
    - `it("still makes the next player draw 4 on a winning Neraiya")`
    - `it("still bounces the stack on a winning Addi venuma")` and `it("still smacks on a winning Addi venuma")` (A3)
    - `it("opens no Onnu window when you win")`
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** to the interfaces.
- [ ] **Step 4: Run** the tests, then `pnpm check`. Expected: pass, exit 0.

### Task 10: Player view, whole-game simulation and commit C3

**Files:**
- Create: `packages/rules/src/player-view.ts`
- Modify: `packages/rules/src/index.ts`
- Test: `packages/rules/test/player-view.test.ts`, `packages/rules/test/legal-moves.ts`, `packages/rules/test/simulation.test.ts`

**Interfaces:**
- `player-view.ts`: `type PlayerView = { me: PlayerId; hand: Card[]; playableCardIds: CardId[]; drawnCardId: CardId | null; players: { id: PlayerId; cardCount: number }[]; topCard: Card; activeColour: Colour; drawPileCount: number; turn: PlayerId; direction: 1 | -1; stack: StackState | null; silenced: PlayerId | null; onnu: OnnuWindow | null; rules: RoomRules; status: "playing" | "finished"; winner: PlayerId | null }`. `toPlayerView(state: GameState, playerId: PlayerId): PlayerView | null` returns `null` for a player who is not seated (spectators get their own view in a later plan). `drawnCardId` is set only when `playerId === turn` (D29).
- `test/legal-moves.ts`: `listLegalMoves(state: GameState): Move[]`. For the current player: each id in `playableCardIds` (wilds once per colour), `draw` if no stack and nothing drawn, `pass` if drawn, `take-stack` if facing a stack. Plus, when a window is open: `call-onnu` for its player and `catch` for every other player.
- Public API, `index.ts`: `createGame`, `applyMove`, `toPlayerView`, `playableCardIds`, `buildDeck`, `shuffle`, the constants, `DEFAULT_ROOM_RULES`, `isWild`, `isColour`, and the types (`Card`, `Colour`, `CardId`, `RoomRules`, `GameState`, `PlayerId`, `Move`, `MoveResult`, `RuleErrorCode`, `CreateGameInput`, `CreateGameResult`, `PlayerView`, `Rng`). Nothing else.

- [ ] **Step 1: Write the failing tests.**
  - `player-view.test.ts`, `describe("D29 player view")`: `it("shows your own hand and everyone's card counts")`; `it("leaks no card id the viewer may not see")` (Review Focus 4: build a mid-game state; `JSON.stringify(view)` contains none of the ids from other hands, the draw pile or the discard pile below the top card); `it("shows the drawn card only to the player who drew it")`; `it("returns null for a player who is not seated")`.
  - `simulation.test.ts`, `describe("whole games")`: for seeds 1–300 and 2 + (seed % 5) players, with the rules cycling through the 8 combinations of the three toggles: `createGame`, then loop up to 3000 moves. Each move: if the current player has a playable card, play a random one 90% of the time; otherwise pick a random entry of `listLegalMoves(state)`. Random drawing alone would let hands grow without end. Assert after every move:
    - every listed move returns `ok: true` (this checks that `playableCardIds` and `applyMove` agree)
    - `cardCount(state)` equals the deck size, and `allIds(state)` has no duplicates
    - `turn` is seated, and `stack` is `null` or has a `count` that is at least 2 and even (stacks are sums of 2 and 4; a bounce keeps the count)
    - a finished game has a `winner` with an empty hand
    - every player count from 2 to 6 has at least one game that finishes within the cap. No tighter threshold is set, because none has been measured. If games often hit the cap, report the number to Joshua instead of tuning the simulator to pass. The simulator uses `seededRng`; the purity lint rule covers only `src`.
- [ ] **Step 2: Run.** Expected: FAIL on the missing `toPlayerView`. If the simulation fails afterwards, find the root cause with `superpowers:systematic-debugging` before changing any rule code.
- [ ] **Step 3: Implement** `player-view.ts` and finish `index.ts`.
- [ ] **Step 4: Run** `pnpm check` and paste the output. Expected: exit 0, every rules test file passing, and the spike's 4 tests passing.
- [ ] **Step 5: Spec coverage check.** Paste this table in the reply, each row with its test name: D1, D2, D3, D4, D5, D6 (a Neraiya is playable on any non-stack turn: covered by "plays a wild on anything"), D7, D8, D9, D10, D11 (each toggle), A1, A3 ×3.
- [ ] **Step 6: Commit C3.** On Joshua's yes: subject `feat(rules): rules engine with every rule unit-tested`, with a body listing the rules covered by D-number. Push. Expected: CI passes. Then ask Joshua whether to mark the PR ready for review. Merging is his call.

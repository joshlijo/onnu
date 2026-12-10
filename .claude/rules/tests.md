---
paths:
  - "**/test/**"
  - "**/*.test.ts"
---

# Tests

- Test first. Write the test, run it, see it fail for the right reason, then write the code.
- A `describe` names the D-number it pins: `describe("D8 Addi venuma", ...)`.
- Test names read as rules: `it("bounces the stack back to the player who sent it")`.
- Each rule gets the happy path, at least one edge case and the failure case.
- Use a seeded `rng` (`test/seeded-rng.ts`) only; never real randomness.
- Player ids in tests are `"a"`, `"b"`, `"c"` and so on. No personal words in tests or fixtures.
- Never weaken or delete a failing test to make it pass. If a test is wrong, say why before changing it.
- `pnpm --filter @onnu/server test` prints six "uncaught exception" blocks on a green run: `directory unreachable` twice (`http.test.ts`, `http-games.test.ts`), `no such table: members` twice (the D91 room-failure test and the D174 one in `http-me.test.ts`), `room unreachable` once (`http-welcome.test.ts`) and `no such table: results` once (the D212 one in `http-score.test.ts`). They are expected. Those tests make a Durable Object fail for real, and workerd logs any exception that crosses an RPC call even when the Worker catches it and answers 503. Nothing in Vitest or the plugin can silence them. A seventh block, or a different message, is a real problem.

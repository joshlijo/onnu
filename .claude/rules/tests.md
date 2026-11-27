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

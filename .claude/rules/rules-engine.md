---
paths:
  - "packages/rules/**"
---

# Rules engine

- Pure functions only. Randomness comes in through the `rng` argument; never `Math.random`, `Date`, `fetch`, `crypto`, timers or `console` (D29, enforced by ESLint).
- `applyMove` never throws for an illegal move: it returns `{ ok: false, error }` with a `RuleErrorCode`. It never mutates its input; it works on a clone.
- State is plain JSON-serialisable data: no classes, `Map`, `Set` or fields that are only ever `undefined`. The server stores it in Durable Object SQLite.
- Every rule change starts with a failing test whose `describe` names its D-number.

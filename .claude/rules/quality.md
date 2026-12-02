# Code quality (always loaded)

## Before writing code
- Read the spec in `docs/` and the plan step you are on. Do only that step.
- Search for an existing helper before writing a new one. Reuse beats copy.

## Writing code
- Small, single-purpose functions and files. If a file passes ~200 lines, split it by responsibility.
- Names say what a thing is in the game's language: `seatAfter`, `drawCards`, not `data2` or `item`.
- No `any`, no `as` casts (`as const` is fine), no `@ts-ignore`, no non-null `!`. TypeScript `strict` is on.
- No magic numbers or strings: name them as constants (`HAND_SIZE = 7`, `NERAIYA_DRAW = 4`).
- Errors in the rules engine are returned codes (`RuleErrorCode`), never throws. An illegal move is a normal result, not an exception.
- Comments explain why, not what. No commented-out code, no TODO without a linked open question in the spec.
- No new dependency without asking Joshua first and saying why the built-in or existing one is not enough.
- No dead code, no unused exports, no `console`. One exception: `apps/server/src/push/push-log.ts` writes the push log line (C10, D83).

## Finishing a step
- Run `pnpm check`. Show the output.
- Re-read the diff as a reviewer would: naming, edge cases, error paths, missing tests.
- Say what you did not do or could not verify.

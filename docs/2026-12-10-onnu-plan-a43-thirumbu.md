# Thirumbu, the reverse card renamed (A43) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax. Nothing here is built until Joshua approves the spec and this plan.

**Goal:** The reverse card is called Thirumbu everywhere: on screen, in code, in card ids and in the spec. Nothing about how it plays or looks changes.

**Architecture:** A pure rename. The kind id `venda` becomes `thirumbu`, so card ids become `red-thirumbu-1`. No new logic, no new dependency, no migration (D165).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A43, D165, with D3, D8, D9, D19, D27, D33, D56, D109 and D110 revised in place, a note on D51, and Q31 closed.

**Branch:** `feat/a43-thirumbu`, cut from `origin/main` (`1e296c7`). One commit per part, only when Joshua asks, no co-author lines.

## Global Constraints

- No behaviour change: rules tests keep the same assertions, only names change.
- No `any`, no `as` casts, no non-null `!`, no default exports, no `console`, files under about 200 lines.
- Old plans, handoffs and earlier amendment rows keep "Venda" (D165). Do not touch them.
- Done = `pnpm check` output shown, plus `pnpm e2e` once at the end.

## Review Focus

- **Saved games:** a room saved mid-game before the deploy holds `venda` ids and will not load (D165, no migration). Joshua deploys with no test room mid-game. The `parseGameState` path is not changed.
- **A missed spot:** the compiler catches a missed kind id, but not a string in a test id or a comment. Task 2 ends with a search that must return nothing in `apps` and `packages`.
- **Hand order:** `sort-hand.ts` keeps Thirumbu in the same slot, after Poda (D56).

## Part 1: Docs (spec, plan, handoff)

**Files:** `docs/2026-11-27-onnu-design.md` (A43 row, D165, revisions), this plan, `docs/2026-12-10-handoff-a43-thirumbu.md`.

- [ ] **Task 1: Joshua reads the spec and this plan and says yes.** Show `git diff --stat`. On his yes, commit: `docs: A43 spec and plan for the Thirumbu rename`.

## Part 2: The rename

**Files modified:**

| File | Change |
|---|---|
| `packages/rules/src/cards.ts` | `ColouredPowerKind` member `"venda"` becomes `"thirumbu"` |
| `packages/rules/src/deck.ts` | table row `{ kind: "thirumbu", copies: 2 }` |
| `packages/rules/src/card-effects.ts` | `case "thirumbu":` |
| `packages/rules/test/deck.test.ts` | `countKind(ofColour, "thirumbu")` and the test title |
| `packages/rules/test/power-cards.test.ts` | ids `red-thirumbu-1`, `describe("D3 Thirumbu (reverse)")` |
| `apps/web/src/cards/card-label.ts` | `thirumbu: "Thirumbu"` in `POWER_NAME` |
| `apps/web/src/cards/card.tsx` | import and map `ThirumbuFace` |
| `apps/web/src/cards/corner-symbol.tsx` | key `thirumbu` (same path) |
| `apps/web/src/table/sort-hand.ts` and its test | key and ids `thirumbu` |
| `docs/mockups/onnu-card-set.html` | the label text only |

**Renamed:** `apps/web/src/cards/faces/venda.tsx` becomes `thirumbu.tsx` with `git mv`; the component is `ThirumbuFace` and the comment reads "D19 Thirumbu".

- [ ] **Task 2: Rules first.** Change the three `packages/rules/src` files and the two rules tests as in the table. Run `pnpm --filter @onnu/rules test`. Before the source edits the renamed tests must fail, after them pass (the test ids no longer exist in the deck until the deck row changes).
- [ ] **Task 3: Web.** `git mv` the face, then edit `card-label.ts`, `card.tsx`, `corner-symbol.tsx`, `sort-hand.ts` and `sort-hand.test.ts`. Run `pnpm --filter @onnu/web test`.
- [ ] **Task 4: Mockup label.** Change the three "Venda" mentions in `docs/mockups/onnu-card-set.html` to "Thirumbu". Text only; the SVG is untouched.
- [ ] **Task 5: Prove nothing is missed.** Run `git grep -i venda -- apps packages`. It must print nothing. Then `pnpm check`, show the output, and `pnpm e2e` once.
- [ ] **Task 6: Commit.** Stage this part's files. On Joshua's yes: `feat: rename the reverse card from Venda to Thirumbu (A43, D165)`.

## After the build (Joshua)

| Step | Who |
|---|---|
| Open the PR; rebase-merge | Joshua |
| Check no test room has a game mid-play, then deploy | Joshua |
| Play one game on the S23 and see "Thirumbu" on the card, the hand label and the banner (D110) | Joshua |
| Record the result in the spec as D165's evidence | Claude |

## What this plan does not do

- No migration of old saved games (D165).
- No redraw of the face (Q31 and the art answer, 10 Dec 2026).
- No edits to old plans, handoffs or earlier amendment rows.

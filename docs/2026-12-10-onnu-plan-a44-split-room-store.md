# Split room-store.ts (A44) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax. Nothing here is built until Joshua approves the spec and this plan.

**Goal:** `apps/server/src/room-store.ts` goes from 203 lines to about 170, under the ~200 guide, with no behaviour change.

**Architecture:** The member queries become plain functions in a new `room-store-members.ts`, taking `sql` like `room-store-timers.ts` and `room-results.ts`. `RoomStore` keeps its public methods and delegates (D166).

**Spec:** `docs/2026-11-27-onnu-design.md`, amendment A44 and D166 (D42 unchanged).

**Branch:** `feat/a44-split-room-store`, cut from `main` (`756d39f`). One commit per part, only when Joshua asks, no co-author lines.

## Global Constraints

- No behaviour change: every SQL statement moves word for word, and no server test is edited.
- No `any`, no `as` casts, no non-null `!`, no default exports, no `console`, files under about 200 lines, kebab-case names. No new dependency.
- `Role` and `MemberRow` move with the functions and are exported from the new file, because `room-store.ts` imports them.

## Review Focus

- **Ordering:** `members()` keeps `ORDER BY role = 'waiting', seat_index, rowid` exactly (seat order, then join order).
- **Seat index:** `addMember` still uses `seatCount()` for a seat's index, and `commit`'s promote step uses the same `seatCount` inside the same transaction.
- **Unused exports:** nothing is exported that nothing imports (`quality.md`).

## Part 1: Docs (spec and plan)

- [ ] **Task 1:** Joshua reads A44, D166 and this plan and says yes. On his yes, commit: `docs: A44 spec and plan for the room-store split`.

## Part 2: The split

**Files:**

| File | Change |
|---|---|
| `apps/server/src/room-store-members.ts` | new: `Role`, `MemberRow`, `readMembers(sql)`, `insertMember(sql, player, role, joinedAt)`, `latestJoinAt(sql)`, `seatCount(sql)` |
| `apps/server/src/room-store.ts` | remove those, import them; `members()`, `addMember()` and `latestJoinAt()` delegate; `commit` calls `seatCount(sql)` |

- [ ] **Task 2: Baseline.** Run `pnpm --filter @onnu/server test` and note the counts (269 tests at `756d39f`).
- [ ] **Task 3: Move.** Create `room-store-members.ts` with the four functions and two types, copying each statement unchanged, with the comments that explain why (seat order, D90). Edit `room-store.ts` to import and delegate. Check `wc -l` on both files is at or under 200.
- [ ] **Task 4: Prove it.** Run `pnpm check` and show the output; the server test count must still be 269. Run `git grep -n "room-store-members" -- apps` to confirm only `room-store.ts` imports it.
- [ ] **Task 5: Commit.** Stage this part's files. On Joshua's yes: `refactor: move the member queries out of room-store (A44, D166)`.

## After the build (Joshua)

| Step | Who |
|---|---|
| Open the PR; rebase-merge | Joshua |
| Deploy is optional: nothing changes for players | Joshua |
| Remove the `room-store.ts` line from the handoff's open items | Claude |

## What this plan does not do

- No move of the row types or parsers.
- No change to any caller or test.
- No new tests: the server tests that already use `RoomStore` cover the moved queries.

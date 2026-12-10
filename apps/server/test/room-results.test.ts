import { runInDurableObject } from "cloudflare:test"
import { type PlayerId } from "@onnu/rules"
import { stateWith } from "@onnu/rules/testing"
import { describe, expect, it } from "vitest"
import { insertResult, readWins, resultOf, type ResultRow } from "../src/room-results"
import { migrateRoom } from "../src/room-schema"
import { roomScore } from "../src/room-score"
import { RoomStore } from "../src/room-store"
import { readSchemaVersion, recordSchemaVersion } from "../src/schema-meta"
import { createPlayer, createRoom, roomStub } from "./socket"

function row(winner: PlayerId | null): ResultRow {
  return {
    setKey: "a,b",
    seatIds: ["a", "b"],
    winner,
    cardsLeft: { a: 0, b: 2 },
    endReason: winner === null ? "expired" : "won",
    finishedAt: 1,
    tallies: {},
  }
}

// Each finished game takes the room's next game number, as in play.
async function winsAfter(
  winners: (PlayerId | null)[],
  seatIds: PlayerId[]
): Promise<Record<PlayerId, number>> {
  const { token } = await createPlayer("Player A")
  const roomId = await createRoom(token)
  return runInDurableObject(roomStub(roomId), (_room, state) => {
    for (const winner of winners) {
      insertResult(state.storage.sql, row(winner))
      state.storage.sql.exec("UPDATE room SET game_number = game_number + 1")
    }
    return readWins(state.storage.sql, seatIds)
  })
}

describe("D162 readWins", () => {
  it("counts one win per finished game for each seat", async () => {
    expect(await winsAfter(["a", "b", "a"], ["a", "b"])).toEqual({ a: 2, b: 1 })
  })

  it("a game with no winner counts for nobody", async () => {
    expect(await winsAfter(["a", null, null], ["a", "b"])).toEqual({ a: 1, b: 0 })
  })

  it("a seat with no wins is 0", async () => {
    expect(await winsAfter([], ["a", "b"])).toEqual({ a: 0, b: 0 })
  })

  it("a winner who is not in seatIds is left out", async () => {
    expect(await winsAfter(["a", "gone", "gone"], ["a", "b"])).toEqual({ a: 1, b: 0 })
  })
})

describe("D214 the tally in a result", () => {
  it("is stored with the finished game", async () => {
    const state = stateWith({ hands: { a: ["red-1-1"], b: ["red-2-1"] }, top: "red-7-1" })
    state.tallies.a = { biggestStack: 4, mostDrawn: 2, timesCaught: 1 }
    expect((await resultOf(state, 1)).tallies).toEqual(state.tallies)
  })

  it("upgrades a room from before it, whose old games count with no tally", async () => {
    const { token } = await createPlayer("Player A")
    const roomId = await createRoom(token)
    const result = await runInDurableObject(roomStub(roomId), (_room, state) => {
      const sql = state.storage.sql
      // The results table as version 2 made it.
      sql.exec("DROP TABLE results")
      sql.exec(`CREATE TABLE results (
        game_number INTEGER PRIMARY KEY,
        set_key TEXT NOT NULL,
        seat_ids_json TEXT NOT NULL,
        winner TEXT,
        cards_left_json TEXT NOT NULL,
        end_reason TEXT NOT NULL,
        finished_at INTEGER NOT NULL
      )`)
      sql.exec(`INSERT INTO results VALUES (1, 'a,b', '["a","b"]', 'a', '{}', 'won', 5)`)
      recordSchemaVersion(sql, 2)
      migrateRoom(sql)
      migrateRoom(sql)
      return {
        version: readSchemaVersion(sql),
        games: roomScore(new RoomStore(state.storage), sql, "a", 0).games,
      }
    })
    expect(result.version).toBe(3)
    expect(result.games).toEqual([
      { setKey: "a,b", seatIds: ["a", "b"], winner: "a", finishedAt: 5, tally: null },
    ])
  })
})

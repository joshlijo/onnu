import { runInDurableObject } from "cloudflare:test"
import type { PlayerId } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { insertResult, readWins, type ResultRow } from "../src/room-results"
import { createPlayer, createRoom, roomStub } from "./socket"

function row(winner: PlayerId | null): ResultRow {
  return {
    setKey: "a,b",
    seatIds: ["a", "b"],
    winner,
    cardsLeft: { a: 0, b: 2 },
    endReason: winner === null ? "expired" : "won",
    finishedAt: 1,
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

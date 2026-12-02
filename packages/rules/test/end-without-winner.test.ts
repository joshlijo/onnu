import { describe, expect, it } from "vitest"
import { endWithoutWinner } from "../src/end-without-winner"
import { parseGameState } from "../src/parse-state"
import { toPlayerView } from "../src/player-view"
import { toSpectatorView } from "../src/spectator-view"
import { stateWith } from "./state-with"

const HANDS = { a: ["red-1-1", "blue-2-1"], b: ["green-3-1"] }

describe("D66 D87 D88 ending with no winner", () => {
  it("an expired game is finished with no winner", () => {
    const expired = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "expired")
    expect(expired.status).toBe("finished")
    expect(expired.winner).toBeNull()
    expect(expired.endReason).toBe("expired")
  })

  it("the Onnu window closes and the hands stay", () => {
    const state = stateWith({
      hands: HANDS,
      top: "red-7-1",
      onnu: { playerId: "b", called: false },
      silenced: "a",
      drawnCardId: "blue-2-1",
    })
    const expired = endWithoutWinner(state, "expired")
    expect([expired.onnu, expired.silenced, expired.drawnCardId]).toEqual([null, null, null])
    expect(expired.players).toEqual(state.players)
    expect(expired.drawPile).toEqual(state.drawPile)
    expect(expired.discardPile).toEqual(state.discardPile)
    expect(state.status).toBe("playing")
  })

  it("a finished game is returned unchanged", () => {
    const finished = { ...stateWith({ hands: HANDS, top: "red-7-1" }), status: "finished" as const }
    const won = { ...finished, winner: "a", endReason: "won" as const }
    expect(endWithoutWinner(won, "expired")).toEqual(won)
  })

  it("parseGameState accepts expired", () => {
    const expired = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "expired")
    expect(parseGameState(JSON.parse(JSON.stringify(expired)))).toEqual(expired)
  })

  it("both views carry endReason expired", () => {
    const expired = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "expired")
    expect(toPlayerView(expired, "a")?.endReason).toBe("expired")
    expect(toSpectatorView(expired)?.endReason).toBe("expired")
  })

  it("an ended game is finished with no winner and reason ended", () => {
    const ended = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "ended")
    expect([ended.status, ended.winner, ended.endReason]).toEqual(["finished", null, "ended"])
  })

  it("parseGameState accepts ended, and both views carry it", () => {
    const ended = endWithoutWinner(stateWith({ hands: HANDS, top: "red-7-1" }), "ended")
    expect(parseGameState(JSON.parse(JSON.stringify(ended)))).toEqual(ended)
    expect(toPlayerView(ended, "a")?.endReason).toBe("ended")
    expect(toSpectatorView(ended)?.endReason).toBe("ended")
  })
})

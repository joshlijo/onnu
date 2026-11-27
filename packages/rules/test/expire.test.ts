import { describe, expect, it } from "vitest"
import { expireGame } from "../src/expire"
import { parseGameState } from "../src/parse-state"
import { toPlayerView } from "../src/player-view"
import { toSpectatorView } from "../src/spectator-view"
import { stateWith } from "./state-with"

const HANDS = { a: ["red-1-1", "blue-2-1"], b: ["green-3-1"] }

describe("D66 expiry", () => {
  it("an expired game is finished with no winner", () => {
    const expired = expireGame(stateWith({ hands: HANDS, top: "red-7-1" }))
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
    const expired = expireGame(state)
    expect([expired.onnu, expired.silenced, expired.drawnCardId]).toEqual([null, null, null])
    expect(expired.players).toEqual(state.players)
    expect(expired.drawPile).toEqual(state.drawPile)
    expect(expired.discardPile).toEqual(state.discardPile)
    expect(state.status).toBe("playing")
  })

  it("a finished game is returned unchanged", () => {
    const finished = { ...stateWith({ hands: HANDS, top: "red-7-1" }), status: "finished" as const }
    const won = { ...finished, winner: "a", endReason: "won" as const }
    expect(expireGame(won)).toEqual(won)
  })

  it("parseGameState accepts expired", () => {
    const expired = expireGame(stateWith({ hands: HANDS, top: "red-7-1" }))
    expect(parseGameState(JSON.parse(JSON.stringify(expired)))).toEqual(expired)
  })

  it("both views carry endReason expired", () => {
    const expired = expireGame(stateWith({ hands: HANDS, top: "red-7-1" }))
    expect(toPlayerView(expired, "a")?.endReason).toBe("expired")
    expect(toSpectatorView(expired)?.endReason).toBe("expired")
  })
})

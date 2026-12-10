import { describe, expect, it } from "vitest"
import { parseGameState } from "../src/parse-state"
import { stateWith } from "./state-with"

const oldKovam = (colour: string) => ({ id: `${colour}-kovam-1`, kind: "kovam", colour })

function savedGame() {
  const state = stateWith({
    hands: { a: ["red-1-1"], b: ["red-2-1"] },
    top: "red-7-1",
    drawPile: [],
  })
  return { ...state, discardPile: state.discardPile.slice(-1) }
}

describe("D210 a game saved before A49", () => {
  it("reads the four coloured Kovams as the four wild ones", () => {
    const saved = {
      ...savedGame(),
      players: [
        { id: "a", hand: [oldKovam("red"), oldKovam("yellow")] },
        { id: "b", hand: [] },
      ],
      drawPile: [oldKovam("green")],
      discardPile: [oldKovam("blue")],
    }
    const loaded = parseGameState(JSON.parse(JSON.stringify(saved)))
    expect(loaded?.players[0]?.hand).toEqual([
      { id: "kovam-1", kind: "kovam" },
      { id: "kovam-2", kind: "kovam" },
    ])
    expect(loaded?.drawPile).toEqual([{ id: "kovam-3", kind: "kovam" }])
    expect(loaded?.discardPile).toEqual([{ id: "kovam-4", kind: "kovam" }])
  })

  it("keeps a just-drawn Kovam playable", () => {
    const saved = {
      ...savedGame(),
      players: [
        { id: "a", hand: [oldKovam("yellow")] },
        { id: "b", hand: [] },
      ],
      drawnCardId: "yellow-kovam-1",
    }
    expect(parseGameState(saved)?.drawnCardId).toBe("kovam-2")
  })

  it("still refuses a card that was never in the deck", () => {
    const saved = { ...savedGame(), drawPile: [{ id: "red-kovam-2", kind: "kovam" }] }
    expect(parseGameState(saved)).toBeNull()
  })
})

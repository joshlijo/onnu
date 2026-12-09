import { describe, expect, it } from "vitest"
import { toPlayerView } from "../src/player-view"
import { stateWith } from "./state-with"

const HANDS = {
  a: ["red-3-1", "blue-7-1", "neraiya-1"],
  b: ["green-1-1", "green-2-1"],
  c: ["yellow-1-1", "yellow-2-1"],
}

function midGame() {
  return stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["blue-1-1", "red-9-1"] })
}

describe("D159 the stored Neraiya flag stays server-side", () => {
  it("is in no player view, whether true or false", () => {
    for (const flag of [true, false]) {
      const state = stateWith({
        hands: HANDS,
        top: "neraiya-2",
        activeColour: "red",
        stack: { count: 4, from: "a", bounced: false },
        turn: "b",
        neraiyaBluff: flag,
      })
      for (const seat of ["a", "b", "c"]) {
        expect(Object.keys(toPlayerView(state, seat) ?? {})).not.toContain("neraiyaBluff")
      }
    }
  })
})

describe("D29 player view", () => {
  it("shows your own hand and everyone's card counts", () => {
    const view = toPlayerView(midGame(), "a")
    expect(view?.me).toBe("a")
    expect(view?.hand.map((card) => card.id)).toEqual(HANDS.a)
    expect(view?.players).toEqual([
      { id: "a", cardCount: 3 },
      { id: "b", cardCount: 2 },
      { id: "c", cardCount: 2 },
    ])
    expect(view?.topCard.id).toBe("red-7-2")
    expect(view?.drawPileCount).toBe(2)
    expect(view?.playableCardIds).toEqual(["red-3-1", "blue-7-1", "neraiya-1"])
    expect(view?.turn).toBe("a")
  })

  it("leaks no card id the viewer may not see", () => {
    const state = midGame()
    const json = JSON.stringify(toPlayerView(state, "b"))
    const hidden = [
      ...HANDS.a,
      ...HANDS.c,
      ...state.drawPile.map((card) => card.id),
      ...state.discardPile.slice(0, -1).map((card) => card.id),
    ]
    expect(hidden.length).toBeGreaterThan(100)
    for (const id of hidden) expect(json).not.toContain(`"${id}"`)
    expect(json).toContain('"red-7-2"')
    expect(json).toContain('"green-1-1"')
  })

  it("shows the drawn card only to the player who drew it", () => {
    const state = stateWith({
      hands: { a: ["red-3-1", "red-9-1"], b: ["green-1-1"] },
      top: "red-7-2",
      drawnCardId: "red-9-1",
    })
    expect(toPlayerView(state, "a")?.drawnCardId).toBe("red-9-1")
    const other = toPlayerView(state, "b")
    expect(other?.drawnCardId).toBeNull()
    expect(JSON.stringify(other)).not.toContain('"red-9-1"')
  })

  it("returns null for a player who is not seated", () => {
    expect(toPlayerView(midGame(), "z")).toBeNull()
  })
})

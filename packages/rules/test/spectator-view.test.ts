import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES } from "../src/cards"
import { buildDeck } from "../src/deck"
import { toSpectatorView } from "../src/spectator-view"
import { stateWith } from "./state-with"

const DECK_IDS = new Set(buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id))

// Every string in the JSON that is a card id, wherever it sits.
function cardIdsIn(value: unknown): string[] {
  const found: string[] = []
  JSON.stringify(value, (_key, field: unknown) => {
    if (typeof field === "string" && DECK_IDS.has(field)) found.push(field)
    return field
  })
  return found
}

describe("D159 the stored Neraiya flag stays server-side", () => {
  it("is not in the spectator view, whether true or false", () => {
    for (const flag of [true, false]) {
      const state = stateWith({
        hands: { a: ["red-3-1"], b: ["green-1-1"] },
        top: "neraiya-2",
        activeColour: "red",
        stack: { count: 4, from: "a", bounced: false },
        turn: "b",
        neraiyaBluff: flag,
      })
      expect(Object.keys(toSpectatorView(state) ?? {})).not.toContain("neraiyaBluff")
    }
  })
})

describe("D39 spectator view", () => {
  it("shows card counts, the top card and the turn", () => {
    const state = stateWith({
      hands: { a: ["red-3-1", "blue-7-1"], b: ["green-1-1"] },
      top: "red-7-2",
      drawPile: ["blue-1-1", "red-9-1", "green-9-1"],
      turn: "b",
    })
    const view = toSpectatorView(state)
    expect(view?.players).toEqual([
      { id: "a", cardCount: 2 },
      { id: "b", cardCount: 1 },
    ])
    expect(view?.topCard.id).toBe("red-7-2")
    expect(view?.activeColour).toBe("red")
    expect(view?.drawPileCount).toBe(3)
    expect(view?.turn).toBe("b")
    expect(view?.status).toBe("playing")
    expect(view?.endReason).toBeNull()
  })

  it("holds no card id except the top card", () => {
    const state = stateWith({
      hands: { a: ["red-konjo-2", "blue-7-1"], b: ["green-1-1"], c: ["yellow-1-1", "red-1-1"] },
      top: "red-konjo-1",
      drawPile: ["blue-1-1", "red-9-1"],
      stack: { count: 2, from: "c", bounced: false },
      drawnCardId: "blue-7-1",
      onnu: { playerId: "b", called: false },
    })
    const view = toSpectatorView(state)
    expect(view).not.toBeNull()
    expect(cardIdsIn(view)).toEqual(["red-konjo-1"])
  })

  it("is null when the discard pile is empty", () => {
    const state = stateWith({ hands: { a: ["red-3-1"], b: ["green-1-1"] }, top: "red-7-2" })
    state.discardPile = []
    expect(toSpectatorView(state)).toBeNull()
  })
})

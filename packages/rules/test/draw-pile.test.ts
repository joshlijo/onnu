import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES } from "../src/cards"
import { FULL_DECK_SIZE } from "../src/constants"
import { buildDeck } from "../src/deck"
import { drawCards } from "../src/draw-pile"
import { seededRng } from "./seeded-rng"
import { allIds, cardCount, stateWith } from "./state-with"

function handIds(hand: { id: string }[] | undefined): string[] {
  return (hand ?? []).map((card) => card.id)
}

describe("D10 reshuffle", () => {
  it("draws from the top of the pile", () => {
    const state = stateWith({
      hands: { a: [], b: [] },
      top: "red-0-1",
      drawPile: ["red-1-1", "red-2-1"],
    })
    expect(drawCards(state, "a", 1, seededRng(1))).toBe(1)
    expect(handIds(state.players[0]?.hand)).toEqual(["red-2-1"])
    expect(handIds(state.drawPile)).toEqual(["red-1-1"])
  })

  it("reshuffles the discards under the top card when the pile runs out", () => {
    const state = stateWith({ hands: { a: ["red-1-1"], b: [] }, top: "blue-3-1", drawPile: [] })
    const discardsBefore = state.discardPile.length
    expect(drawCards(state, "b", 2, seededRng(5))).toBe(2)
    expect(state.discardPile.map((card) => card.id)).toEqual(["blue-3-1"])
    expect(state.drawPile).toHaveLength(discardsBefore - 1 - 2)
    expect(state.players[1]?.hand).toHaveLength(2)
    expect(cardCount(state)).toBe(FULL_DECK_SIZE)
    expect(new Set(allIds(state)).size).toBe(FULL_DECK_SIZE)
  })

  it("keeps the active colour of a wild top card after a reshuffle", () => {
    const state = stateWith({
      hands: { a: [], b: [] },
      top: "neraiya-1",
      activeColour: "green",
      drawPile: [],
    })
    drawCards(state, "a", 1, seededRng(2))
    expect(state.activeColour).toBe("green")
    expect(state.discardPile.map((card) => card.id)).toEqual(["neraiya-1"])
  })

  it("draws only what exists when both piles are empty", () => {
    const kept = ["red-0-1", "red-1-1", "red-1-2"]
    const rest = buildDeck(DEFAULT_ROOM_RULES)
      .map((card) => card.id)
      .filter((id) => !kept.includes(id))
    const state = stateWith({
      hands: { a: rest, b: [] },
      top: "red-0-1",
      drawPile: ["red-1-1", "red-1-2"],
    })
    expect(drawCards(state, "b", 5, seededRng(1))).toBe(2)
    expect(state.drawPile).toHaveLength(0)
    expect(state.discardPile.map((card) => card.id)).toEqual(["red-0-1"])
    expect(cardCount(state)).toBe(FULL_DECK_SIZE)
  })
})

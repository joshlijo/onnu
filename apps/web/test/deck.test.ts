import { describe, expect, it } from "vitest"
import { deckHint, deckLayers } from "../src/table/deck"
import { tableActions } from "../src/table/table-actions"
import { playerView } from "./frames"

const RED_7_ID = "red-7-1"

describe("D101 deck", () => {
  it("95 cards draw 6 layers, 16 draw 2, 1 draws 1, 0 draws 0", () => {
    expect([95, 16, 1, 0].map(deckLayers)).toEqual([6, 2, 1, 0])
  })

  function hint(overrides: Parameters<typeof playerView>[0]): boolean {
    const view = playerView(overrides)
    return deckHint(tableActions(view), view)
  }

  it("the hint shows only when drawing is the only move", () => {
    expect(hint({ turn: "a", playableCardIds: [] })).toBe(true)
    expect(hint({ turn: "a", playableCardIds: [RED_7_ID] })).toBe(false)
    expect(
      hint({ turn: "a", playableCardIds: [], stack: { count: 2, from: "b", bounced: false } })
    ).toBe(false)
    expect(hint({ turn: "b", playableCardIds: [] })).toBe(false)
  })
})

import { render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const seated = (count: number): { id: string; cardCount: number }[] =>
  ["a", "b", "c", "d", "e", "f"].slice(0, count).map((id) => ({ id, cardCount: 7 }))

function badgeAt(count: number, direction: 1 | -1): HTMLElement | null {
  render(tableOf(stateFrame(1, playerView({ players: seated(count), direction }))))
  return screen.queryByTestId("direction-badge")
}

describe("D253 the direction badge", () => {
  it("is not drawn at a two-player table, whichever way play goes", () => {
    expect(badgeAt(2, 1)).toBeNull()
  })

  it("is not drawn at a two-player table after a Thirumbu either", () => {
    expect(badgeAt(2, -1)).toBeNull()
  })

  it("says play goes clockwise at three players", () => {
    const badge = badgeAt(3, 1)
    expect(badge?.getAttribute("data-direction")).toBe("clockwise")
    expect(badge?.getAttribute("aria-label")).toBe("Play goes clockwise")
  })

  it("says play goes the other way after a Thirumbu", () => {
    const badge = badgeAt(3, -1)
    expect(badge?.getAttribute("data-direction")).toBe("anticlockwise")
    expect(badge?.getAttribute("aria-label")).toBe("Play goes the other way")
  })

  it("is drawn at six players", () => {
    expect(badgeAt(6, 1)).not.toBeNull()
  })

  it("sits inside the draw deck, which stays the deal's anchor", () => {
    render(tableOf(stateFrame(1, playerView({ players: seated(3) }))))
    const pile = screen.getByTestId("draw-pile")
    expect(pile.getAttribute("data-anchor")).toBe("deck")
    expect(within(pile).getByTestId("direction-badge")).not.toBeNull()
  })
})

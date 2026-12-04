import { act, render, screen, within } from "@testing-library/react"
import type { Card, PlayerView } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { FLIGHT_MS } from "../src/table/flights"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { myHand, RAINBOW, RED_7, tableOf as table } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("D100 pile", () => {
  it("a fresh table shows plain edges under the top card", () => {
    render(table(stateFrame(1, myHand)))
    expect(screen.getAllByTestId("under-edge")).toHaveLength(3)
    expect(screen.queryByTestId("under-card")).toBeNull()
  })

  it("a played card's predecessor peeks out", () => {
    const first = playerView({ ...myHand, topCard: RED_7 })
    const second = playerView({ ...myHand, topCard: RAINBOW })
    const { rerender } = render(table(stateFrame(1, first)))
    rerender(table(stateFrame(2, second)))
    const under = screen.getAllByTestId("under-card")
    expect(under).toHaveLength(1)
    expect(within(under[0] ?? document.body).getByLabelText("Red 7")).toBeDefined()
    expect(screen.queryByTestId("under-edge")).toBeNull()
  })

  it("the draw pile wiggles only when Draw is the only move", () => {
    const stuck = playerView({ ...myHand, playableCardIds: [] })
    const { rerender } = render(table(stateFrame(1, stuck)))
    expect(screen.getByTestId("draw-pile").classList.contains("wiggle")).toBe(true)
    rerender(table(stateFrame(2, myHand)))
    expect(screen.getByTestId("draw-pile").classList.contains("wiggle")).toBe(false)
  })
})

describe("D100 flights on the table", () => {
  it("a live play renders a flight and a resync does not", () => {
    const live: StateFrame = {
      ...stateFrame(2, playerView({ ...myHand, topCard: RED_7 })),
      event: { kind: "played", by: "b", card: RED_7, colour: null, called: false },
    }
    const { rerender } = render(table(stateFrame(1, myHand)))
    expect(screen.queryByTestId("flight")).toBeNull()
    rerender(table(live))
    expect(screen.getAllByTestId("flight")).toHaveLength(1)
    rerender(table({ ...live, event: null }))
    expect(screen.queryByTestId("flight")).toBeNull()
  })

  it("a draw of two renders two flights", () => {
    const live: StateFrame = {
      ...stateFrame(2, myHand),
      event: { kind: "drew", by: "c", count: 2 },
    }
    render(table(live))
    expect(screen.getAllByTestId("flight")).toHaveLength(2)
  })
})

const RED_5 = { id: "red-5-1", kind: "number", colour: "red", value: 5 } as const

function topOf(card: Card): PlayerView {
  return playerView({ ...myHand, topCard: card })
}

function topLabel(): string | null {
  return within(screen.getByTestId("top-card")).getByRole("img").getAttribute("aria-label")
}

describe("D100 the pile waits for the flight", () => {
  const playedBy = (seq: number, card: Card): StateFrame => ({
    ...stateFrame(seq, topOf(card)),
    event: { kind: "played", by: "b", card, colour: null, called: false },
  })

  it("a played card lands before it shows on the pile", () => {
    vi.useFakeTimers()
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    expect(topLabel()).toBe("Red 5")
    act(() => {
      vi.advanceTimersByTime(FLIGHT_MS)
    })
    expect(topLabel()).toBe("Red 7")
  })

  it("a resync shows the new top at once", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(stateFrame(2, topOf(RED_7))))
    expect(topLabel()).toBe("Red 7")
  })

  it("a new game starts with plain edges, not the last game's cards", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(stateFrame(2, topOf(RED_7))))
    expect(screen.getAllByTestId("under-card")).toHaveLength(1)
    rerender(table({ ...stateFrame(3, topOf(RAINBOW)), game: 2 }))
    expect(screen.queryByTestId("under-card")).toBeNull()
    expect(screen.getAllByTestId("under-edge")).toHaveLength(3)
  })

  it("a card played twice within three plays does not repeat a React key", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined)
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(stateFrame(2, topOf(RED_7))))
    rerender(table(stateFrame(3, topOf(RED_5))))
    rerender(table(stateFrame(4, topOf(RAINBOW))))
    expect(screen.getAllByTestId("under-card")).toHaveLength(3)
    expect(errors).not.toHaveBeenCalled()
  })
})

describe("D100 draws to my hand turn face up as they land", () => {
  it("the flying back is the card I drew", () => {
    const before = playerView({ ...myHand, hand: [RED_7] })
    const after = playerView({ ...myHand, hand: [RED_7, RAINBOW] })
    const { rerender } = render(table(stateFrame(1, before)))
    rerender(table({ ...stateFrame(2, after), event: { kind: "drew", by: "a", count: 1 } }))
    const flight = screen.getByTestId("flight")
    expect(within(flight).getByLabelText("Rainbow da")).toBeDefined()
  })

  it("an opponent's draw has no face", () => {
    const { rerender } = render(table(stateFrame(1, myHand)))
    rerender(table({ ...stateFrame(2, myHand), event: { kind: "drew", by: "b", count: 1 } }))
    expect(within(screen.getByTestId("flight")).queryByRole("img")).toBeNull()
  })
})

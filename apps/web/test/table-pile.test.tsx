import { act, render, screen, within } from "@testing-library/react"
import type { Card, PlayerView } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { anchorSelector, FLIGHT_MS } from "../src/table/flights"
import { LANDING_LIMIT_MS } from "../src/table/pile-flight"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { myHand, RAINBOW, RED_7, tableOf as table } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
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

const playedBy = (seq: number, card: Card, by = "b"): StateFrame => ({
  ...stateFrame(seq, topOf(card)),
  event: { kind: "played", by, card, colour: null, called: false },
})

async function pass(ms: number): Promise<void> {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

// happy-dom has no layout, and a flight that covers no distance ends at once. The pile is put
// away from everything else, so a card has somewhere to fly.
function layOutPile(): void {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return this.matches(anchorSelector({ kind: "pile" }))
      ? new DOMRect(200, 300, 80, 120)
      : new DOMRect(0, 0, 40, 60)
  })
}

describe("D286 moves that overlap on the table", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    layOutPile()
  })

  it("a second play does not remove the first card in the air", async () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    await pass(100)
    rerender(table(playedBy(3, RAINBOW)))
    expect(screen.getAllByTestId("flight")).toHaveLength(2)
    expect(topLabel()).toBe("Red 5")
    await pass(LANDING_LIMIT_MS + 100)
    expect(topLabel()).toBe("Rainbow da")
    expect(screen.queryByTestId("flight")).toBeNull()
  })

  it("a draw leaves the played card in the air", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    rerender(table({ ...stateFrame(3, topOf(RED_7)), event: { kind: "drew", by: "c", count: 1 } }))
    expect(screen.getAllByTestId("flight")).toHaveLength(2)
    expect(topLabel()).toBe("Red 5")
  })

  it("reading a notice leaves the played card in the air (D198)", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    const read = stateFrame(3, topOf(RED_7))
    rerender(table(read))
    rerender(table(read))
    expect(screen.getAllByTestId("flight")).toHaveLength(1)
    expect(topLabel()).toBe("Red 5")
  })

  it("the card lands at once when the seat it flies from is gone", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7, "gone")))
    expect(topLabel()).toBe("Red 7")
    expect(screen.queryByTestId("flight")).toBeNull()
  })

  it("D285 a winning card still flies from an empty hand", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    const won = playerView({ ...myHand, hand: [], playableCardIds: [], topCard: RED_7 })
    const win: StateFrame = {
      ...stateFrame(2, won),
      event: { kind: "played", by: "a", card: RED_7, colour: null, called: true },
    }
    rerender(table(win))
    expect(screen.getAllByTestId("flight")).toHaveLength(1)
  })

  it("the result waits for the winning card to land", async () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    const played = playedBy(2, RED_7)
    const view = playerView({ ...topOf(RED_7), status: "finished", winner: "b" })
    rerender(table({ ...stateFrame(2, view), event: played.event }))
    expect(screen.getAllByTestId("flight")).toHaveLength(1)
    expect(screen.queryByTestId("result")).toBeNull()
    await pass(LANDING_LIMIT_MS)
    expect(topLabel()).toBe("Red 7")
    expect(screen.getByTestId("result")).toBeDefined()
  })

  it("a game that ends without a card shows its result at once", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(
      table(stateFrame(2, playerView({ ...topOf(RED_5), status: "finished", winner: null })))
    )
    expect(screen.getByTestId("result")).toBeDefined()
  })

  it("a hidden page shows the newest pile", () => {
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true)
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(topLabel()).toBe("Red 7")
    expect(screen.queryByTestId("flight")).toBeNull()
    hidden.mockRestore()
  })
})

describe("D100 the pile waits for the flight", () => {
  it("a played card lands before it shows on the pile, and leaves no ghost", async () => {
    vi.useFakeTimers()
    layOutPile()
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(playedBy(2, RED_7)))
    await pass(FLIGHT_MS - 50)
    expect(topLabel()).toBe("Red 5")
    await pass(LANDING_LIMIT_MS - FLIGHT_MS + 50)
    expect(topLabel()).toBe("Red 7")
    expect(screen.queryByTestId("flight")).toBeNull()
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

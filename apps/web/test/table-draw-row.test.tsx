import { act, fireEvent, render, screen } from "@testing-library/react"
import { isRecord, type Card } from "@onnu/rules"
import type { ClientFrame, StateFrame } from "@onnu/protocol"
import { animate } from "motion/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { arrivalMs, groupTimes } from "../src/table/flights"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { handCard, myHand, RAINBOW, RED_7, tableOf as table } from "./table-fixtures"

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, animate: vi.fn(actual.animate) }
})

const GREEN_3: Card = { id: "green-3-1", kind: "number", colour: "green", value: 3 }
const BLUE_9: Card = { id: "blue-9-1", kind: "number", colour: "blue", value: 9 }
const HAND_RECT = new DOMRect(0, 480, 400, 120)
const FLIGHT_RECT = new DOMRect(0, 0, 60, 90)
const SLOT_RECTS: Record<string, DOMRect> = {
  [GREEN_3.id]: new DOMRect(100, 500, 60, 90),
  [BLUE_9.id]: new DOMRect(160, 500, 60, 90),
}

beforeEach(() => {
  alreadyDealt()
  vi.useFakeTimers()
  vi.mocked(animate).mockClear()
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const slot = SLOT_RECTS[this.getAttribute("data-card-id") ?? ""]
    if (slot !== undefined) return slot
    if (this.getAttribute("data-anchor") === "hand") return HAND_RECT
    if (this.classList.contains("flight-card")) return FLIGHT_RECT
    return new DOMRect(0, 0, 0, 0)
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function withHand(seq: number, hand: Card[], event: StateFrame["event"] = null): StateFrame {
  const view = playerView({ ...myHand, hand, playableCardIds: hand.map((card) => card.id) })
  return { ...stateFrame(seq, view), event }
}

const drewBy = (by: string, count: number): StateFrame["event"] => ({ kind: "drew", by, count })

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function arrivingIds(): string[] {
  return [...document.querySelectorAll(".hand-card.arriving")].map(
    (element) => element.getAttribute("data-card-id") ?? ""
  )
}

// What each flying piece was asked to do, in render order.
function pieceCalls() {
  return vi
    .mocked(animate)
    .mock.calls.filter(
      ([target]) => target instanceof HTMLElement && target.classList.contains("flight-card")
    )
}

function moves() {
  return pieceCalls().flatMap(([, props]) =>
    isRecord(props) && "x" in props && Array.isArray(props.x) ? [props] : []
  )
}

function numbers(value: unknown): number[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "number") : []
}

function twoDrawn() {
  const view = render(table(withHand(1, [RED_7])))
  view.rerender(table(withHand(2, [RED_7, GREEN_3, BLUE_9], drewBy("a", 2))))
  return view
}

describe("D119 the show-off row", () => {
  it("two drawn cards fly to a row above the hand, not to their slots", () => {
    twoDrawn()
    const all = moves()
    expect(all).toHaveLength(2)
    all.forEach((props) => {
      // The row's cards are 1.5 times the flight card, and stand 12 px above the hand.
      const rowY = HAND_RECT.top - 12 - (FLIGHT_RECT.height * 1.5) / 2
      expect(numbers(props.y)).toContain(rowY)
      expect(numbers(props.scale)).toContain(1)
    })
  })

  it("the row's cards are laid out at their full size, never blown up (D295)", () => {
    twoDrawn()
    for (const [target] of pieceCalls()) {
      expect(target instanceof HTMLElement && target.style.width).toBe("90px")
    }
  })

  it("every card of the group turns over at the same moment", () => {
    twoDrawn()
    const turns = vi
      .mocked(animate)
      .mock.calls.flatMap(([, props, options]) =>
        isRecord(props) && "scaleX" in props && isRecord(options) ? [options.delay] : []
      )
    expect(turns).toHaveLength(2)
    expect(new Set(turns).size).toBe(1)
  })

  it("each card ends in its own slot", () => {
    twoDrawn()
    const ends = moves().map((props) => numbers(props.x).at(-1))
    const centres = [GREEN_3, BLUE_9].map((card) => {
      const rect = SLOT_RECTS[card.id]
      return (rect?.x ?? 0) + (rect?.width ?? 0) / 2
    })
    expect(ends).toEqual(centres)
  })

  it("cards drawn out of fan order still file in left to right", () => {
    const view = render(table(withHand(1, [RED_7])))
    view.rerender(table(withHand(2, [RED_7, BLUE_9, GREEN_3], drewBy("a", 2))))
    const ends = moves().map((props) => numbers(props.x).at(-1) ?? 0)
    expect(ends).toHaveLength(2)
    expect(ends[0]).toBeLessThan(ends[1] ?? 0)
  })

  it("slots stay hidden through the row", () => {
    twoDrawn()
    advance(groupTimes(0, 2).turnAt)
    expect(arrivingIds()).toEqual([GREEN_3.id, BLUE_9.id])
    advance(arrivalMs(0, 2) - groupTimes(0, 2).turnAt)
    expect(arrivingIds()).toEqual([BLUE_9.id])
    advance(arrivalMs(1, 2) - arrivalMs(0, 2))
    expect(arrivingIds()).toEqual([])
  })

  it("eight cards reveal in order", () => {
    const cards: Card[] = Array.from({ length: 8 }, (_, index) => ({
      id: `green-${String(index)}-1`,
      kind: "number",
      colour: "green",
      value: index,
    }))
    const view = render(table(withHand(1, [RED_7])))
    view.rerender(table(withHand(2, [RED_7, ...cards], drewBy("a", 8))))
    let elapsed = 0
    cards.forEach((_, index) => {
      advance(arrivalMs(index, 8) - elapsed)
      elapsed = arrivalMs(index, 8)
      expect(arrivingIds()).toEqual(cards.slice(index + 1).map((card) => card.id))
    })
  })

  it("a newer state ends the hold", () => {
    const view = twoDrawn()
    view.rerender(table(withHand(3, [RED_7, GREEN_3, BLUE_9], { kind: "passed", by: "b" })))
    expect(arrivingIds()).toEqual([])
    expect(screen.queryAllByTestId("flight")).toHaveLength(0)
  })

  it("a resync shows every card", () => {
    const view = twoDrawn()
    view.rerender(table(withHand(2, [RED_7, GREEN_3, BLUE_9], null)))
    expect(arrivingIds()).toEqual([])
    expect(screen.queryAllByTestId("flight")).toHaveLength(0)
  })

  it("a count that does not match the new cards uses the per-slot flight", () => {
    const view = render(table(withHand(1, [RED_7])))
    view.rerender(table(withHand(2, [RED_7, GREEN_3, BLUE_9], drewBy("a", 3))))
    expect(moves()).toHaveLength(3)
    moves().forEach((props) => {
      expect(numbers(props.x)).toHaveLength(2)
    })
    advance(arrivalMs(1, 2))
    expect(arrivingIds()).toEqual([])
  })

  it("a tap on a card that is still arriving sends nothing", () => {
    const sent: ClientFrame[] = []
    const view = render(table(withHand(1, [RED_7]), (frame) => sent.push(frame)))
    view.rerender(
      table(withHand(2, [RED_7, GREEN_3, BLUE_9], drewBy("a", 2)), (frame) => sent.push(frame))
    )
    fireEvent.click(handCard(GREEN_3.id))
    fireEvent.click(handCard(BLUE_9.id))
    expect(sent).toEqual([])
  })

  it("a single drawn card is unchanged", () => {
    const view = render(table(withHand(1, [RED_7, RAINBOW])))
    view.rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    const [only] = moves()
    expect(numbers(only?.x)).toHaveLength(2)
    const slot = SLOT_RECTS[GREEN_3.id]
    expect(numbers(only?.x).at(-1)).toBe((slot?.x ?? 0) + (slot?.width ?? 0) / 2)
  })

  it("an opponent's draw is unchanged", () => {
    const view = render(table(withHand(1, [RED_7, RAINBOW])))
    view.rerender(table(withHand(2, [RED_7, RAINBOW], drewBy("b", 2))))
    expect(arrivingIds()).toEqual([])
    expect(screen.getAllByTestId("flight")).toHaveLength(2)
  })
})

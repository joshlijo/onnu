import { act, render } from "@testing-library/react"
import { isRecord, type Card } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { animate } from "motion/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { arrivalMs } from "../src/table/flights"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { handCard, myHand, RAINBOW, RED_7, tableOf as table } from "./table-fixtures"

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, animate: vi.fn(actual.animate) }
})

const GREEN_3: Card = { id: "green-3-1", kind: "number", colour: "green", value: 3 }
const BLUE_9: Card = { id: "blue-9-1", kind: "number", colour: "blue", value: 9 }
const NEW_CARD_RECT = new DOMRect(100, 500, 60, 90)
const HAND_RECT = new DOMRect(0, 480, 400, 120)

beforeEach(() => {
  alreadyDealt()
  vi.useFakeTimers()
  vi.mocked(animate).mockClear()
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.getAttribute("data-card-id") === GREEN_3.id) return NEW_CARD_RECT
    if (this.getAttribute("data-anchor") === "hand") return HAND_RECT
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

function backCalls() {
  return vi
    .mocked(animate)
    .mock.calls.filter(
      ([target, props]) =>
        target instanceof HTMLElement &&
        target.classList.contains("flight-card") &&
        isRecord(props) &&
        "x" in props
    )
}

describe("D116 the draw landing", () => {
  it("a drawn card is hidden until it lands", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(true)
    advance(arrivalMs(0, 1))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(false)
  })

  it("the back flies to the new card's own slot", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    const props = backCalls().at(-1)?.[1]
    const centre = { x: NEW_CARD_RECT.x + NEW_CARD_RECT.width / 2, y: NEW_CARD_RECT.y + 45 }
    expect(isRecord(props) ? props.x : null).toEqual([expect.any(Number), centre.x])
    expect(isRecord(props) ? props.y : null).toEqual([expect.any(Number), centre.y])
  })

  it("leaves at the deck's size and lands at the slot's size and tilt (D295)", () => {
    const sizes = (
      <style>
        {".deck .card { width: 86px } .hand-card .card { width: 82px } .hand-card { rotate: 5deg }"}
      </style>
    )
    const page = (state: StateFrame) => (
      <>
        {sizes}
        {table(state)}
      </>
    )
    const { rerender } = render(page(withHand(1, [RED_7, RAINBOW])))
    rerender(page(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    const [target, props] = backCalls().at(-1) ?? []
    expect(target instanceof HTMLElement && target.style.width).toBe("86px")
    expect(isRecord(props) ? props.scale : null).toEqual([1, 82 / 86])
    expect(isRecord(props) ? props.rotate : null).toEqual([0, 5])
  })

  it("turns over in the air, so it lands face up", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    const turn = vi
      .mocked(animate)
      .mock.calls.find(([, props]) => isRecord(props) && "scaleX" in props)?.[2]
    const ends = isRecord(turn) ? Number(turn.delay) + Number(turn.duration) : Infinity
    expect(ends * 1000).toBeLessThan(arrivalMs(0, 1))
  })

  it("two drawn cards land one after the other", () => {
    const { rerender } = render(table(withHand(1, [RED_7])))
    rerender(table(withHand(2, [RED_7, GREEN_3, BLUE_9], drewBy("a", 2))))
    advance(arrivalMs(0, 2))
    const arriving = [GREEN_3, BLUE_9].filter((card) =>
      handCard(card.id).classList.contains("arriving")
    )
    expect(arriving).toHaveLength(1)
  })

  it("a newer state ends the hold", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    rerender(table(withHand(3, [RED_7, RAINBOW, GREEN_3], { kind: "passed", by: "b" })))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(false)
  })

  it("a resync shows every card", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], null)))
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })

  it("a real resync repeats the seq and shows every card", () => {
    const hand = [RED_7, RAINBOW, GREEN_3]
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, hand, drewBy("a", 1))))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(true)
    rerender(table(withHand(2, hand, null)))
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })

  it("a drawn playable card keeps its raised class while it arrives", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW, GREEN_3], drewBy("a", 1))))
    const classes = handCard(GREEN_3.id).classList
    expect(classes.contains("arriving")).toBe(true)
    expect(classes.contains("raised")).toBe(true)
  })

  it("an opponent's draw hides none of my cards", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [RED_7, RAINBOW], drewBy("b", 1))))
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })
})

describe("D274 a traded hand arrives like a draw", () => {
  const swapped = (by: string, target: string): StateFrame["event"] => ({
    kind: "swapped",
    by,
    target,
    card: { id: "swap-1", kind: "swap" },
    colour: "green",
    byCount: 2,
    targetCount: 2,
    called: false,
  })

  it("hides a traded hand of one card until it lands", () => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    const event: StateFrame["event"] = {
      kind: "swapped",
      by: "a",
      target: "b",
      card: { id: "swap-1", kind: "swap" },
      colour: "green",
      byCount: 1,
      targetCount: 2,
      called: false,
    }
    rerender(table(withHand(2, [GREEN_3], event)))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(true)
    advance(arrivalMs(0, 1))
    expect(handCard(GREEN_3.id).classList.contains("arriving")).toBe(false)
  })

  it.each([
    ["the mover", swapped("a", "b")],
    ["the player swapped with", swapped("b", "a")],
  ])("hides the new hand from %s until it lands, with the old one gone", (_who, event) => {
    const { rerender } = render(table(withHand(1, [RED_7, RAINBOW])))
    rerender(table(withHand(2, [GREEN_3, BLUE_9], event)))
    const cards = [...document.querySelectorAll("[data-card-id]")]
    expect(cards.map((card) => card.getAttribute("data-card-id")).sort()).toEqual(
      [GREEN_3.id, BLUE_9.id].sort()
    )
    expect(cards.every((card) => card.classList.contains("arriving"))).toBe(true)
    advance(arrivalMs(1, 2))
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })
})

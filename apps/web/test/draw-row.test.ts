import { describe, expect, it } from "vitest"
import { rowPoints } from "../src/table/draw-row"
import { ROW_MARGIN_PX } from "../src/table/flights"

const CARD_W = 90
const CARD_H = 135
const VIEWPORT = 360
const HAND = { left: 30, top: 500, width: 300, height: 150 }
const HAND_MIDDLE = HAND.left + HAND.width / 2

function row(count: number, hand = HAND, viewport = VIEWPORT) {
  return rowPoints(hand, count, CARD_W, CARD_H, viewport)
}

describe("D119 row points", () => {
  it("no cards gives no points", () => {
    expect(row(0)).toEqual([])
  })

  it("one card sits at the hand's middle", () => {
    expect(row(1).map((point) => point.x)).toEqual([HAND_MIDDLE])
  })

  it("two cards are one card width apart when there is room", () => {
    const [first, second] = row(2)
    expect((second?.x ?? 0) - (first?.x ?? 0)).toBe(CARD_W)
  })

  it("the points are evenly spaced and centred on the hand's middle", () => {
    const xs = row(4).map((point) => point.x)
    const steps = xs.slice(1).map((x, index) => x - (xs[index] ?? 0))
    expect(new Set(steps.map((step) => Math.round(step * 1000))).size).toBe(1)
    expect(((xs[0] ?? 0) + (xs[3] ?? 0)) / 2).toBeCloseTo(HAND_MIDDLE, 6)
  })

  it("8 cards on a 360 px screen stay inside the margins", () => {
    const xs = row(8).map((point) => point.x)
    expect(Math.min(...xs) - CARD_W / 2).toBeGreaterThanOrEqual(ROW_MARGIN_PX - 1e-9)
    expect(Math.max(...xs) + CARD_W / 2).toBeLessThanOrEqual(VIEWPORT - ROW_MARGIN_PX + 1e-9)
  })

  it("25 cards on a 360 px screen stay inside and keep their order", () => {
    const xs = row(25).map((point) => point.x)
    expect(Math.min(...xs) - CARD_W / 2).toBeGreaterThanOrEqual(ROW_MARGIN_PX - 1e-9)
    expect(Math.max(...xs) + CARD_W / 2).toBeLessThanOrEqual(VIEWPORT - ROW_MARGIN_PX + 1e-9)
    xs.slice(1).forEach((x, index) => {
      expect(x).toBeGreaterThan(xs[index] ?? Infinity)
    })
  })

  it("an off-centre hand shifts the row back inside the margins", () => {
    const xs = row(3, { ...HAND, left: 200, width: 150 }).map((point) => point.x)
    expect(Math.max(...xs) + CARD_W / 2).toBeLessThanOrEqual(VIEWPORT - ROW_MARGIN_PX + 1e-9)
  })

  it("the row sits above the hand", () => {
    row(3).forEach((point) => {
      expect(point.y).toBeLessThan(HAND.top)
    })
  })
})

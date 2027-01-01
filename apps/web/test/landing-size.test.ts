import { describe, expect, it } from "vitest"
import { startScale } from "../src/table/flights"

// D285: the flying card is laid out at the pile card's size and shrunk to the size it leaves at.
describe("D285 a card lands at the pile's own size", () => {
  it("starts at the size of the card it leaves", () => {
    expect(startScale(54.4, 86.4)).toBeCloseTo(0.63, 2)
    expect(startScale(81.6, 86.4)).toBeCloseTo(0.944, 3)
  })

  it("starts at the pile's size when there is no card to measure", () => {
    expect(startScale(null, 86.4)).toBe(1)
  })

  it("starts at full size before there is a layout", () => {
    expect(startScale(54.4, 0)).toBe(1)
    expect(startScale(0, 86.4)).toBe(1)
  })
})

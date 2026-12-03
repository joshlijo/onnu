import { describe, expect, it } from "vitest"
import { fanSlots } from "../src/table/fan-slots"

describe("D99 fan slots", () => {
  it("one card sits in the middle", () => {
    expect(fanSlots([true])).toEqual([0.5])
  })

  it("even slices when nothing is playable", () => {
    expect(fanSlots([false, false, false])).toEqual([0, 0.5, 1])
  })

  it("a playable card's slice is 3 to 1.3", () => {
    const [first = 0, second = 0, third = 0] = fanSlots([true, false, false])
    expect(second - first).toBeCloseTo(3 / 4.3, 6)
    expect(third - second).toBeCloseTo(1.3 / 4.3, 6)
  })

  it("the last card's slice is not counted", () => {
    expect(fanSlots([false, true])).toEqual([0, 1])
  })

  it("30 cards with 2 playable", () => {
    const playable = Array.from({ length: 30 }, (_, index) => index === 4 || index === 17)
    const slots = fanSlots(playable)
    expect(slots[0]).toBe(0)
    expect(slots[29]).toBeCloseTo(1, 9)
    const slices = slots.slice(1).map((slot, index) => slot - (slots[index] ?? 0))
    for (const slice of slices) expect(slice).toBeGreaterThan(0)
    const widest = Math.max(...slices.filter((_, index) => !playable[index]))
    for (const [index, isPlayable] of playable.entries()) {
      if (isPlayable) expect(slices[index]).toBeGreaterThan(widest)
    }
  })

  it("an empty hand has no slots", () => {
    expect(fanSlots([])).toEqual([])
  })
})

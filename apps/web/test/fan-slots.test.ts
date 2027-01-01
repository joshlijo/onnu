import { describe, expect, it } from "vitest"
import {
  DIMMED_SLICE_WEIGHT,
  MAX_SLICE_PER_UNIT,
  PLAYABLE_SLICE_WEIGHT,
  fanLayout,
  wideFan,
} from "../src/table/fan-slots"

describe("D117 fan layout", () => {
  it("an empty hand has nothing", () => {
    expect(fanLayout([])).toEqual({ units: [], total: 0 })
  })

  it("one card has no slice", () => {
    expect(fanLayout([true])).toEqual({ units: [0], total: 0 })
  })

  it("even weights when nothing is playable", () => {
    const { units, total } = fanLayout([false, false, false])
    expect(units).toHaveLength(3)
    expect(units[1]).toBeCloseTo(1.3, 6)
    expect(units[2]).toBeCloseTo(2.6, 6)
    expect(total).toBeCloseTo(2.6, 6)
  })

  it("a playable card's slice is 3 to 1.3", () => {
    const { units, total } = fanLayout([true, false, false])
    expect(units[0]).toBe(0)
    expect(units[1]).toBeCloseTo(3, 6)
    expect(units[2]).toBeCloseTo(4.3, 6)
    expect(total).toBeCloseTo(4.3, 6)
  })

  it("the last card's slice is not counted", () => {
    const { units, total } = fanLayout([false, true])
    expect(units[0]).toBe(0)
    expect(units[1]).toBeCloseTo(1.3, 6)
    expect(total).toBeCloseTo(1.3, 6)
  })

  it("30 cards with 2 playable", () => {
    const playable = Array.from({ length: 30 }, (_, index) => index === 4 || index === 17)
    const { units, total } = fanLayout(playable)
    expect(units[0]).toBe(0)
    expect(units[29]).toBeCloseTo(total, 9)
    const slices = units.slice(1).map((unit, index) => unit - (units[index] ?? 0))
    for (const slice of slices) expect(slice).toBeGreaterThan(0)
    const widest = Math.max(...slices.filter((_, index) => !playable[index]))
    for (const [index, isPlayable] of playable.entries()) {
      if (isPlayable) expect(slices[index]).toBeGreaterThan(widest)
    }
  })

  it("the cap keeps the 3 to 1.3 ratio", () => {
    expect(MAX_SLICE_PER_UNIT * PLAYABLE_SLICE_WEIGHT).toBeCloseTo(0.9, 6)
    expect(MAX_SLICE_PER_UNIT * DIMMED_SLICE_WEIGHT).toBeCloseTo(0.39, 6)
  })
})

describe("D279 wide fan", () => {
  it("counts the cards that overlap the next one, which the last card does not", () => {
    expect(wideFan([true, false, false, true])).toMatchObject({ raised: 1, dimmed: 2 })
  })

  it("gives a playable card its weighted share of the room", () => {
    expect(wideFan([true, false, false]).share).toBeCloseTo(3 / 4.3, 6)
  })

  it("never gives the cards more than the whole room", () => {
    const { share, raised } = wideFan(Array.from({ length: 30 }, (_, index) => index % 3 === 0))
    expect(share * raised).toBeLessThan(1)
    expect(wideFan(Array.from({ length: 30 }, () => true)).share * 29).toBeCloseTo(1, 6)
  })

  it("one card takes the whole room", () => {
    expect(wideFan([true])).toEqual({ share: 1, raised: 0, dimmed: 0 })
  })
})

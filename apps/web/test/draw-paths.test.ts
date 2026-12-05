import { describe, expect, it } from "vitest"
import { blob, marks, pts, rng, rough, scallop, smooth, star4, wob } from "../src/places/draw/paths"

const firstFive = (next: () => number): number[] => Array.from({ length: 5 }, () => next())
const numbersIn = (path: string): string[] => path.match(/-?\d+(?:\.\d+)?/g) ?? []

describe("D127 the drawing kit keeps every picture the same on every device", () => {
  it("gives the same numbers for the same seed and others for another seed", () => {
    expect(firstFive(rng(7))).toEqual(firstFive(rng(7)))
    expect(firstFive(rng(7))).not.toEqual(firstFive(rng(8)))
  })

  // Golden values printed by docs/mockups/places/common.js itself, so a ported scene draws the
  // same shapes as the approved mockup (D123).
  it("draws exactly what the mockups' common.js draws", () => {
    const next = rng(7)
    expect([next(), next()]).toEqual([0.011704753153026104, 0.06195825757458806])
    expect(blob(0, 0, 10, 10, 2, 3)).toBe(
      "M10.9 -1.8C10.6 -0.9 9.4 1 8.8 2.6C8.2 4.2 8.4 6.8 7.3 7.7C6.2 8.7 3.9 8 2.2 8.4C0.4 8.8 -1.6 10.3 -3.2 10C-4.8 9.6 -6.6 7.1 -7.5 6.2C-8.3 5.2 -7.9 5 -8.2 4.2C-8.4 3.5 -8.6 2.8 -8.8 1.5C-9.1 0.2 -10 -2.1 -9.7 -3.6C-9.4 -5 -8.4 -6.3 -7.1 -7.1C-5.8 -7.9 -3.7 -7.7 -2.1 -8.4C-0.5 -9.2 0.7 -11.7 2.4 -11.7C4 -11.7 6.3 -10 7.7 -8.6C9.1 -7.2 10.2 -4.4 10.8 -3.3C11.3 -2.1 11.2 -2.8 10.9 -1.8Z"
    )
    expect(marks(0, 0, 50, 50, 2, 9, 12)).toBe("M9.9 42.6l7.7 0.7M36.2 34.4l9.1 1.1")
    expect(
      rough(
        [
          [0, 0],
          [90, 3],
          [40, 70],
        ],
        2,
        4
      )
    ).toBe("M1.7 -0.7L43.9 -0.2L88.9 3L63.3 38.4L40.5 70.8L21.1 34.5Z")
    expect(star4(10, 10, 4)).toBe(
      "M10 6L11.120000000000001 8.879999999999999L14 10L11.120000000000001 11.120000000000001L10 14L8.879999999999999 11.120000000000001L6 10L8.879999999999999 8.879999999999999Z"
    )
  })

  it("wobbles the same way for the same seed", () => {
    const square = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ] as const
    expect(wob(square, 2, 5)).toBe(wob(square, 2, 5))
    expect(wob(square, 2, 5)).not.toBe(wob(square, 2, 6))
  })

  it("rounds every number to one decimal place", () => {
    for (const path of [
      blob(0, 0, 10, 10, 2, 3),
      marks(0, 0, 50, 50, 4, 9, 12),
      rough(
        [
          [0, 0],
          [90, 3],
          [40, 70],
        ],
        2,
        4
      ),
    ]) {
      for (const number of numbersIn(path)) expect(number).toMatch(/^-?\d+(\.\d)?$/)
    }
  })

  it("closes a closed path and leaves an open one open", () => {
    const triangle = [
      [0, 0],
      [10, 0],
      [5, 8],
    ] as const
    expect(smooth(triangle, true).endsWith("Z")).toBe(true)
    expect(smooth(triangle, false).endsWith("Z")).toBe(false)
    expect(rough(triangle, 1, 2, false).endsWith("Z")).toBe(false)
  })

  it("rings a scallop with two points per bump", () => {
    expect(scallop(0, 0, 10, 6, 1)).toHaveLength(12)
  })

  it("pairs a flat list of numbers into points", () => {
    expect(pts([1, 2, 3, 4])).toEqual([
      [1, 2],
      [3, 4],
    ])
    expect(pts([])).toEqual([])
  })
})

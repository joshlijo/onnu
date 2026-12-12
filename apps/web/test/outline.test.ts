import { describe, expect, it } from "vitest"
import { discPath, grain, JITTER, outline, type Segment } from "../src/avatars/outline"

const square: Segment[] = [
  [10, 0],
  [10, 10],
  [0, 10],
  [0, 0],
]

const numbersIn = (path: string): number[] => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)

describe("D235 hand-cut outlines", () => {
  it("draws the same path for the same seed and another for another", () => {
    expect(outline([0, 0], square, 3)).toBe(outline([0, 0], square, 3))
    expect(outline([0, 0], square, 3)).not.toBe(outline([0, 0], square, 4))
  })

  it("keeps every point within the jitter of the true curve", () => {
    const numbers = numbersIn(outline([0, 0], [[10, 0]], 1, false))
    expect(numbers.length).toBeGreaterThan(4)
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      expect(Math.abs(numbers[i + 1] ?? 9)).toBeLessThanOrEqual(JITTER + 0.05)
    }
  })

  it("closes a closed outline and leaves an open one open", () => {
    expect(outline([0, 0], square, 1).endsWith("Z")).toBe(true)
    expect(outline([0, 0], square, 1, false).endsWith("Z")).toBe(false)
  })
})

describe("D235 the finish picked at Q39", () => {
  it("speckles the grain in every direction, not in level dashes", () => {
    const strokes = [...grain(1).matchAll(/l(-?[\d.]+) (-?[\d.]+)/g)]
    expect(strokes.some(([, x]) => Number(x) < 0)).toBe(true)
    expect(strokes.some(([, x, y]) => Math.abs(Number(y)) > Math.abs(Number(x)))).toBe(true)
  })

  it("keeps the disc edge close to a true circle", () => {
    const numbers = numbersIn(discPath(11))
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      const radius = Math.hypot((numbers[i] ?? 0) - 50, (numbers[i + 1] ?? 0) - 50)
      expect(Math.abs(radius - 50)).toBeLessThan(1)
    }
  })
})

import { describe, expect, it } from "vitest"
import { underAngle } from "../src/table/pile-memory"

describe("D100 D285 an older card's tilt", () => {
  it("is stable and within 12 degrees for any play", () => {
    for (let playKey = 0; playKey <= 200; playKey += 1) {
      const angle = underAngle(playKey, "red-5-1")
      expect(angle).toBe(underAngle(playKey, "red-5-1"))
      expect(Math.abs(angle)).toBeLessThanOrEqual(12)
    }
  })

  it("differs between two plays of the same card", () => {
    expect(underAngle(3, "red-5-1")).not.toBe(underAngle(9, "red-5-1"))
  })
})

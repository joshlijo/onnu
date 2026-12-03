import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { rememberTop, underAngle } from "../src/table/pile-memory"

function red(value: number): Card {
  return { id: `red-${String(value)}-1`, kind: "number", colour: "red", value }
}

describe("D100 pile memory", () => {
  it("keeps the last three tops, newest last", () => {
    expect(rememberTop([red(1), red(2), red(3)], red(4), red(5))).toEqual([red(2), red(3), red(4)])
  })

  it("the same top again adds nothing", () => {
    expect(rememberTop([red(1)], red(2), red(2))).toEqual([red(1)])
  })

  it("a fresh screen has no history", () => {
    expect(rememberTop([], null, red(5))).toEqual([])
  })

  it("the angle is stable and within 12 degrees", () => {
    for (let index = 0; index < 3; index += 1) {
      for (let value = 0; value < 40; value += 1) {
        const angle = underAngle(index, `red-${String(value)}-1`)
        expect(angle).toBe(underAngle(index, `red-${String(value)}-1`))
        expect(Math.abs(angle)).toBeLessThanOrEqual(12)
      }
    }
  })
})

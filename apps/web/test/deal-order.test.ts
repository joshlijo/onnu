import { describe, expect, it } from "vitest"
import { dealDurationMs, dealGapMs, dealOrder } from "../src/table/deal-order"

const seats = (...counts: number[]) =>
  counts.map((cardCount, index) => ({ id: ["a", "b", "c", "d", "e", "f"][index] ?? "", cardCount }))

describe("D102 deal order", () => {
  it("two seats of seven alternate, first player first", () => {
    const order = dealOrder(seats(7, 7), "b", 1)
    expect(order).toHaveLength(14)
    expect(order.join("")).toBe("ba".repeat(7))
  })

  it("three seats with counts 7, 2, 5 deal round by round and drop full seats", () => {
    expect(dealOrder(seats(7, 2, 5), "a", 1).join("")).toBe(
      "abc" + "abc" + "ac".repeat(3) + "a".repeat(2)
    )
  })

  it("direction -1 goes the other way", () => {
    expect(dealOrder(seats(2, 2, 2), "a", -1).join("")).toBe("acbacb")
  })

  it("a first player who is not seated starts from the first seat", () => {
    expect(dealOrder(seats(1, 1), "z", 1).join("")).toBe("ab")
  })

  it("seats with no cards are never dealt to", () => {
    expect(dealOrder(seats(0, 0), "a", 1)).toEqual([])
  })
})

describe("D102 deal timing", () => {
  it("95 ms between cards for 14 cards and for six seats of seven", () => {
    expect(dealGapMs(14)).toBe(95)
    expect(dealGapMs(42)).toBe(95)
  })

  it("long deals shorten the gap so the dealing never passes 4 seconds", () => {
    expect(dealGapMs(80)).toBe(50)
    expect(80 * dealGapMs(80)).toBeLessThanOrEqual(4000)
  })

  it("about three seconds for two players", () => {
    expect(dealDurationMs(14)).toBeGreaterThan(2500)
    expect(dealDurationMs(14)).toBeLessThan(3200)
  })
})

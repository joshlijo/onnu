import { seededRng } from "@onnu/rules/testing"
import { describe, expect, it } from "vitest"
import { firstPlayerFor } from "../src/first-player"

const SEATS = ["a", "b", "c", "d"]
const SEEDS = 200

function picks(lastResult: { cardsLeft: Record<string, number> } | null): Set<string | null> {
  return new Set(
    Array.from({ length: SEEDS }, (_unused, seed) =>
      firstPlayerFor(SEATS, lastResult, seededRng(seed))
    )
  )
}

describe("D38 who goes first", () => {
  it("the first game picks any seat by the rng", () => {
    expect(firstPlayerFor(SEATS, null, seededRng(1))).toBe(
      firstPlayerFor(SEATS, null, seededRng(1))
    )
    expect(picks(null)).toEqual(new Set(SEATS))
  })

  it("the player with the most cards goes first", () => {
    const lastResult = { cardsLeft: { a: 0, b: 9, c: 3, d: 5 } }
    expect(picks(lastResult)).toEqual(new Set(["b"]))
  })

  it("a tie is broken by the rng among the tied only", () => {
    const lastResult = { cardsLeft: { a: 0, b: 6, c: 6, d: 2 } }
    expect(picks(lastResult)).toEqual(new Set(["b", "c"]))
  })

  it("a player from the last game who is not seated now is ignored", () => {
    const lastResult = { cardsLeft: { a: 0, b: 2, z: 30 } }
    expect(picks(lastResult)).toEqual(new Set(["b"]))
  })

  it("picks any seat when nobody from the last game is seated", () => {
    expect(picks({ cardsLeft: { y: 1, z: 30 } })).toEqual(new Set(SEATS))
  })

  it("gives nobody for no seats", () => {
    expect(firstPlayerFor([], null, seededRng(1))).toBeNull()
  })
})

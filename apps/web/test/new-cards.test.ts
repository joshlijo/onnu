import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { newCards } from "../src/table/new-cards"

const red = (value: number): Card => ({
  id: `red-${String(value)}-1`,
  kind: "number",
  colour: "red",
  value,
})

describe("D100 new cards", () => {
  it("a first look has nothing new", () => {
    expect(newCards(null, [red(1), red(2)])).toEqual([])
  })

  it("the cards that were not in the last hand are new, in hand order", () => {
    expect(newCards([red(1)], [red(1), red(2), red(3)])).toEqual([red(2), red(3)])
  })

  it("a played card leaves nothing new", () => {
    expect(newCards([red(1), red(2)], [red(1)])).toEqual([])
  })
})

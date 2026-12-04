import { describe, expect, it } from "vitest"
import { PLACE_IDS, placeFor } from "../src/scene/place-id"

describe("D105 placeFor", () => {
  it("lists the six places in D105's order", () => {
    expect(PLACE_IDS).toEqual([
      "palms",
      "lighthouse",
      "backwater",
      "tea-hills",
      "jungle-elephant",
      "paddy-fields",
    ])
  })

  it("gives the same place for the same id", () => {
    expect(placeFor("room-1")).toBe(placeFor("room-1"))
  })

  it("uses all six places across 600 ids", () => {
    const seen = new Set(
      Array.from({ length: 600 }, (_, index) => placeFor(`room-${String(index)}`))
    )
    expect(seen.size).toBe(PLACE_IDS.length)
  })

  it("maps an empty id and a 500-character unicode id to a place", () => {
    expect(PLACE_IDS).toContain(placeFor(""))
    expect(PLACE_IDS).toContain(placeFor("தமிழ்😀".repeat(100).slice(0, 500)))
  })
})

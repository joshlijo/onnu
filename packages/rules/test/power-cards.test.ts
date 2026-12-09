import { describe, expect, it } from "vitest"
import { ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const THREE = { a: ["red-poda-1", "red-thirumbu-1", "red-1-1"], b: ["green-1-1"], c: ["blue-1-1"] }
const TWO = { a: ["red-poda-1", "red-thirumbu-1", "red-1-1"], b: ["green-1-1"] }

describe("D3 Poda (skip)", () => {
  it("skips the next player", () => {
    expect(ok(play(stateWith({ hands: THREE, top: "red-7-1" }), "a", "red-poda-1")).turn).toBe("c")
  })

  it("gives you another turn with two players", () => {
    expect(ok(play(stateWith({ hands: TWO, top: "red-7-1" }), "a", "red-poda-1")).turn).toBe("a")
  })
})

describe("D3 Thirumbu (reverse)", () => {
  it("reverses the direction with three players", () => {
    const next = ok(play(stateWith({ hands: THREE, top: "red-7-1" }), "a", "red-thirumbu-1"))
    expect(next.turn).toBe("c")
    expect(next.direction).toBe(-1)
  })

  it("acts as Poda with two players", () => {
    expect(ok(play(stateWith({ hands: TWO, top: "red-7-1" }), "a", "red-thirumbu-1")).turn).toBe(
      "a"
    )
  })
})

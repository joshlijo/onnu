import { describe, expect, it } from "vitest"
import type { GameState } from "../src/state"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const TWO = {
  a: ["red-konjo-1", "blue-konjo-1", "addi-venuma-2", "red-1-1"],
  b: ["addi-venuma-1", "green-1-1", "green-2-1"],
}

const THREE = {
  a: ["red-konjo-1", "red-1-1", "addi-venuma-3"],
  b: ["blue-konjo-1", "green-1-1", "green-2-1"],
  c: ["addi-venuma-1", "yellow-1-1", "yellow-2-1"],
}

function bouncedToA() {
  const facingB = ok(play(stateWith({ hands: TWO, top: "red-7-1" }), "a", "red-konjo-1"))
  return ok(play(facingB, "b", "addi-venuma-1", "green"))
}

function bouncedToBOfThree() {
  const facingB = ok(play(stateWith({ hands: THREE, top: "red-7-1" }), "a", "red-konjo-1"))
  const facingC = ok(play(facingB, "b", "blue-konjo-1"))
  return ok(play(facingC, "c", "addi-venuma-1", "yellow"))
}

describe("D8 Addi venuma", () => {
  it("bounces the stack back to the player who sent it, with your colour", () => {
    const bounced = bouncedToA()
    expect(bounced.turn).toBe("a")
    expect(bounced.stack).toEqual({ count: 2, from: "b", bounced: true })
    expect(bounced.activeColour).toBe("green")
  })

  it("only lets a bounced stack be answered by Addi venuma or by taking it", () => {
    const bounced = bouncedToA()
    expect(play(bounced, "a", "blue-konjo-1")).toEqual({ ok: false, error: "card_not_playable" })
    expect(ok(apply(bounced, { type: "take-stack", playerId: "a" })).turn).toBe("b")
  })

  it("bounces back again with another Addi venuma", () => {
    const again = ok(play(bouncedToA(), "a", "addi-venuma-2", "red"))
    expect(again.turn).toBe("b")
    expect(again.stack).toEqual({ count: 2, from: "a", bounced: true })
  })

  it("sends the stack to the last stacker with three players", () => {
    const bounced = bouncedToBOfThree()
    expect(bounced.turn).toBe("b")
    expect(bounced.stack).toEqual({ count: 4, from: "c", bounced: true })
  })

  it("lets the player after the taker play next", () => {
    const bounced = bouncedToBOfThree()
    const before = handOf(bounced, "b").length
    const next = ok(apply(bounced, { type: "take-stack", playerId: "b" }))
    expect(handOf(next, "b")).toHaveLength(before + 4)
    expect(next.turn).toBe("c")
  })

  describe("with no stack", () => {
    const taken = (state: GameState) => ok(apply(state, { type: "take", playerId: "b" }))

    it("makes the next player take 1 and then have their turn", () => {
      const state = stateWith({ hands: THREE, top: "blue-9-1" })
      const next = taken(ok(play(state, "a", "addi-venuma-3", "red")))
      expect(handOf(next, "b")).toHaveLength(THREE.b.length + 1)
      expect(next.turn).toBe("b")
      expect(next.activeColour).toBe("red")
    })

    it("cannot be stacked on or bounced", () => {
      const state = stateWith({ hands: THREE, top: "blue-9-1" })
      const next = taken(ok(play(state, "a", "addi-venuma-3", "blue")))
      expect(next.stack).toBeNull()
      expect(play(next, "b", "green-1-1")).toEqual({ ok: false, error: "card_not_playable" })
      expect(ok(play(next, "b", "blue-konjo-1")).stack?.count).toBe(2)
    })
  })
})

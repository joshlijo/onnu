import type { GameState } from "../src/state"
import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES } from "../src/cards"
import { FULL_DECK_SIZE } from "../src/constants"
import { buildDeck } from "../src/deck"
import { apply, handOf, ok, play } from "./moves-helpers"
import { cardCount, stateWith } from "./state-with"

const HANDS = {
  a: ["red-konjo-1", "neraiya-1", "red-1-1", "red-2-1"],
  b: ["blue-konjo-1", "neraiya-2", "red-3-1", "rainbow-da-1", "green-konjo-1"],
  c: ["yellow-konjo-1", "neraiya-3", "yellow-1-1"],
}

function afterRedKonjo() {
  return ok(play(stateWith({ hands: HANDS, top: "red-7-1" }), "a", "red-konjo-1"))
}

describe("D5 stacking", () => {
  it("lets you add a Konjo or a Neraiya to a Konjo", () => {
    const facing = afterRedKonjo()
    expect(facing.stack).toEqual({ count: 2, from: "a", bounced: false })
    expect(facing.turn).toBe("b")
    expect(ok(play(facing, "b", "blue-konjo-1")).stack).toEqual({
      count: 4,
      from: "b",
      bounced: false,
    })
    expect(ok(play(facing, "b", "neraiya-2", "green")).stack?.count).toBe(6)
  })

  it("lets you add only a Neraiya to a Neraiya", () => {
    const facing = ok(play(stateWith({ hands: HANDS, top: "red-7-1" }), "a", "neraiya-1", "green"))
    expect(facing.stack?.count).toBe(4)
    expect(play(facing, "b", "green-konjo-1")).toEqual({ ok: false, error: "card_not_playable" })
    expect(ok(play(facing, "b", "neraiya-2", "blue")).stack?.count).toBe(8)
  })

  it("lets you stack a Konjo of any colour", () => {
    const facing = afterRedKonjo()
    expect(ok(play(facing, "b", "green-konjo-1")).stack?.count).toBe(4)
  })

  it("rejects a number or Rainbow da when facing a stack", () => {
    const facing = afterRedKonjo()
    expect(play(facing, "b", "red-3-1")).toEqual({ ok: false, error: "card_not_playable" })
    expect(play(facing, "b", "rainbow-da-1", "red")).toEqual({
      ok: false,
      error: "card_not_playable",
    })
  })

  it("rejects a plain draw or pass when facing a stack", () => {
    const facing = afterRedKonjo()
    for (const type of ["draw", "pass"] as const) {
      expect(apply(facing, { type, playerId: "b" })).toEqual({
        ok: false,
        error: "must_answer_stack",
      })
    }
  })

  it("takes the whole stack and loses the turn", () => {
    const facingC = ok(play(afterRedKonjo(), "b", "blue-konjo-1"))
    const before = handOf(facingC, "c").length
    const next = ok(apply(facingC, { type: "take-stack", playerId: "c" }))
    expect(handOf(next, "c")).toHaveLength(before + 4)
    expect(next.stack).toBeNull()
    expect(next.turn).toBe("a")
  })

  it("rejects taking a stack when there is none", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-1" })
    expect(apply(state, { type: "take-stack", playerId: "a" })).toEqual({
      ok: false,
      error: "no_stack",
    })
  })

  it("taking a stack larger than the cards left draws what exists", () => {
    const kept = ["red-konjo-1", "red-1-1", "red-1-2", "blue-5-1"]
    const rest = buildDeck(DEFAULT_ROOM_RULES)
      .map((card) => card.id)
      .filter((id) => !kept.includes(id))
    const state = stateWith({
      hands: { a: rest, b: ["blue-5-1"] },
      top: "red-konjo-1",
      drawPile: ["red-1-1", "red-1-2"],
      turn: "b",
      stack: { count: 12, from: "a", bounced: false },
    })
    const next = ok(apply(state, { type: "take-stack", playerId: "b" }))
    expect(handOf(next, "b")).toHaveLength(3)
    expect(next.stack).toBeNull()
    expect(next.turn).toBe("a")
    expect(cardCount(next)).toBe(FULL_DECK_SIZE)
  })

  describe("stacking off", () => {
    const rules = { stacking: false }
    const taken = (state: GameState) => ok(apply(state, { type: "take", playerId: "b" }))

    it("makes the next player take 2 and lose the turn", () => {
      const state = stateWith({ hands: HANDS, top: "red-7-1", rules })
      const next = taken(ok(play(state, "a", "red-konjo-1")))
      expect(handOf(next, "b")).toHaveLength(HANDS.b.length + 2)
      expect(next.turn).toBe("c")
      expect(next.stack).toBeNull()
    })

    it("makes the next player take 4 on a Neraiya", () => {
      const state = stateWith({ hands: HANDS, top: "red-7-1", rules })
      const next = taken(ok(play(state, "a", "neraiya-1", "blue")))
      expect(handOf(next, "b")).toHaveLength(HANDS.b.length + 4)
      expect(next.turn).toBe("c")
      expect(next.stack).toBeNull()
    })

    it("gives you another turn with two players", () => {
      const state = stateWith({ hands: { a: HANDS.a, b: HANDS.b }, top: "red-7-1", rules })
      const next = taken(ok(play(state, "a", "red-konjo-1")))
      expect(handOf(next, "b")).toHaveLength(HANDS.b.length + 2)
      expect(next.turn).toBe("a")
    })
  })
})

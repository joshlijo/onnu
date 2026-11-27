import { describe, expect, it } from "vitest"
import type { Move } from "../src/moves"
import { apply, handOf, ok, play, topId } from "./moves-helpers"
import { stateWith } from "./state-with"

const HANDS = {
  a: ["red-3-1", "blue-7-1", "rainbow-da-1", "blue-3-1"],
  b: ["green-1-1", "green-2-1"],
  c: ["yellow-1-1", "yellow-2-1"],
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null) {
    for (const child of Object.values(value)) deepFreeze(child)
    Object.freeze(value)
  }
  return value
}

describe("D1 turns", () => {
  it("plays a card that matches the colour", () => {
    const next = ok(play(stateWith({ hands: HANDS, top: "red-7-2" }), "a", "red-3-1"))
    expect(topId(next)).toBe("red-3-1")
    expect(handOf(next, "a")).not.toContain("red-3-1")
    expect(next.turn).toBe("b")
  })

  it("plays a card that matches the number", () => {
    const next = ok(play(stateWith({ hands: HANDS, top: "red-7-2" }), "a", "blue-7-1"))
    expect(next.activeColour).toBe("blue")
    expect(next.turn).toBe("b")
  })

  it("plays a wild on anything and sets the chosen colour", () => {
    const next = ok(
      play(stateWith({ hands: HANDS, top: "green-9-1" }), "a", "rainbow-da-1", "yellow")
    )
    expect(topId(next)).toBe("rainbow-da-1")
    expect(next.activeColour).toBe("yellow")
    expect(next.turn).toBe("b")
  })

  it("rejects a card that matches nothing", () => {
    const state = stateWith({ hands: HANDS, top: "green-9-1" })
    expect(play(state, "a", "red-3-1")).toEqual({ ok: false, error: "card_not_playable" })
  })

  it("rejects a wild with no colour or an unknown colour", () => {
    const state = stateWith({ hands: HANDS, top: "green-9-1" })
    expect(play(state, "a", "rainbow-da-1")).toEqual({ ok: false, error: "colour_required" })
    const move: Move = { type: "play", playerId: "a", cardId: "rainbow-da-1" }
    Reflect.set(move, "colour", "purple")
    expect(apply(state, move)).toEqual({ ok: false, error: "colour_required" })
  })

  it("rejects a colour on a coloured card", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2" })
    expect(play(state, "a", "red-3-1", "red")).toEqual({ ok: false, error: "colour_not_allowed" })
  })

  it("rejects a move out of turn", () => {
    const state = stateWith({ hands: HANDS, top: "green-9-1" })
    expect(play(state, "b", "green-1-1")).toEqual({ ok: false, error: "not_your_turn" })
  })

  it("rejects a card that is not in your hand", () => {
    const state = stateWith({ hands: HANDS, top: "green-9-1" })
    expect(play(state, "a", "green-1-1")).toEqual({ ok: false, error: "card_not_in_hand" })
  })

  it("rejects a move from a player who is not seated", () => {
    const state = stateWith({ hands: HANDS, top: "green-9-1" })
    expect(apply(state, { type: "draw", playerId: "z" })).toEqual({
      ok: false,
      error: "unknown_player",
    })
  })

  it("rejects the same play sent twice", () => {
    const once = ok(play(stateWith({ hands: HANDS, top: "red-7-2" }), "a", "red-3-1"))
    expect(play(once, "a", "red-3-1")).toEqual({ ok: false, error: "not_your_turn" })
  })

  it("lets you draw even when you hold a playable card", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["green-5-1"] })
    const next = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(handOf(next, "a")).toContain("green-5-1")
    expect(next.turn).toBe("b")
  })

  it("lets you play the card you just drew when it is playable", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["red-9-1"] })
    const drawn = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(drawn.turn).toBe("a")
    expect(drawn.drawnCardId).toBe("red-9-1")
    const next = ok(play(drawn, "a", "red-9-1"))
    expect(topId(next)).toBe("red-9-1")
    expect(next.turn).toBe("b")
    expect(next.drawnCardId).toBeNull()
  })

  it("allows only the drawn card after drawing", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["red-9-1"] })
    const drawn = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(play(drawn, "a", "red-3-1")).toEqual({ ok: false, error: "only_drawn_card" })
  })

  it("passes after drawing a playable card", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["red-9-1"] })
    const drawn = ok(apply(state, { type: "draw", playerId: "a" }))
    const next = ok(apply(drawn, { type: "pass", playerId: "a" }))
    expect(next.turn).toBe("b")
    expect(next.drawnCardId).toBeNull()
    expect(handOf(next, "a")).toContain("red-9-1")
  })

  it("ends your turn when the drawn card is not playable", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["green-5-1"] })
    const next = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(next.turn).toBe("b")
    expect(next.drawnCardId).toBeNull()
  })

  it("rejects a second draw in one turn", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["green-5-1", "red-9-1"] })
    const drawn = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(apply(drawn, { type: "draw", playerId: "a" })).toEqual({
      ok: false,
      error: "already_drew",
    })
  })

  it("rejects a pass without drawing", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2" })
    expect(apply(state, { type: "pass", playerId: "a" })).toEqual({
      ok: false,
      error: "nothing_to_pass",
    })
  })

  it("never changes the state it was given", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2", drawPile: ["green-5-1"] })
    const before = structuredClone(state)
    deepFreeze(state)
    expect(play(state, "a", "red-3-1").ok).toBe(true)
    expect(apply(state, { type: "draw", playerId: "a" }).ok).toBe(true)
    expect(state).toEqual(before)
  })

  it("rejects any move once the game is over", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-2" })
    state.status = "finished"
    state.winner = "b"
    expect(play(state, "a", "red-3-1")).toEqual({ ok: false, error: "game_over" })
  })
})

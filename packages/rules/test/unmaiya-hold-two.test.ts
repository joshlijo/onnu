import { describe, expect, it } from "vitest"
import type { CardId } from "../src/cards"
import { NERAIYA_DRAW } from "../src/constants"
import { playableCardIds } from "../src/playable"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const NOT_NOW = { ok: false, error: "unmaiya_not_now" }
const PAIR: CardId[] = ["unmaiya-1", "unmaiya-2"]
const OTHER: CardId[] = ["green-1-1", "green-2-1"]

describe("D256 Unmaiya? as a plain wild when you hold two or more", () => {
  it("plays one of two with no stack: the colour is named and nobody draws", () => {
    const hands = { a: [...PAIR, "yellow-1-1"], b: OTHER }
    const state = stateWith({ hands, top: "red-7-1" })
    expect(playableCardIds(state, "a")).toEqual(PAIR)
    const next = ok(play(state, "a", "unmaiya-1", "blue"))
    expect(next.activeColour).toBe("blue")
    expect(handOf(next, "a")).toEqual(["unmaiya-2", "yellow-1-1"])
    expect(handOf(next, "b")).toEqual(OTHER)
    expect(next.turn).toBe("b")
  })

  it("needs a colour", () => {
    const state = stateWith({ hands: { a: PAIR, b: OTHER }, top: "red-7-1" })
    expect(play(state, "a", "unmaiya-1")).toEqual({ ok: false, error: "colour_required" })
  })

  it("is refused with only one in a bigger hand", () => {
    const state = stateWith({ hands: { a: ["unmaiya-1", "yellow-1-1"], b: OTHER }, top: "red-7-1" })
    expect(play(state, "a", "unmaiya-1", "blue")).toEqual(NOT_NOW)
  })

  it("opens the Onnu window when it leaves one card", () => {
    const state = stateWith({ hands: { a: PAIR, b: OTHER }, top: "red-7-1" })
    const next = ok(play(state, "a", "unmaiya-1", "blue", true))
    expect(next.onnu).toEqual({ playerId: "a", called: true })
  })

  it("can be the card just drawn, when it makes a pair", () => {
    const hands = { a: ["unmaiya-1", "yellow-1-1"], b: OTHER }
    const state = stateWith({ hands, top: "red-7-1", drawPile: ["unmaiya-2"] })
    const drew = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(playableCardIds(drew, "a")).toEqual(["unmaiya-2"])
  })

  it("is refused on a Konjo stack, even with two", () => {
    const hands = { a: ["red-konjo-1", "yellow-1-1"], b: [...PAIR, "green-1-1"] }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
    expect(play(facing, "b", "unmaiya-1", "blue")).toEqual(NOT_NOW)
  })

  it("still obeys a Kovam silence", () => {
    const state = stateWith({ hands: { a: PAIR, b: OTHER }, top: "red-7-1", silenced: "a" })
    expect(play(state, "a", "unmaiya-1", "red")).toEqual({ ok: false, error: "silenced" })
  })

  it("is still the challenge when a Neraiya faces you", () => {
    const hands = { a: ["neraiya-1", "red-2-1"], b: [...PAIR, "green-1-1"] }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const next = ok(play(facing, "b", "unmaiya-1", "green"))
    expect(handOf(next, "a")).toHaveLength(1 + NERAIYA_DRAW)
  })
})

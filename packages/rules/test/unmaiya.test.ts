import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES, type CardId } from "../src/cards"
import { NERAIYA_DRAW, UNMAIYA_EXTRA_DRAW } from "../src/constants"
import { buildDeck } from "../src/deck"
import { playableCardIds } from "../src/playable"
import type { GameState } from "../src/state"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

// a sends a Neraiya over red 7; b holds Unmaiya? and answers it.
const A_LEGAL: CardId[] = ["neraiya-1", "red-2-1", "blue-9-1"]
const A_ONLY_WILDS: CardId[] = ["neraiya-1", "addi-venuma-1", "blue-9-1"]
const B_HAND: CardId[] = ["unmaiya-1", "green-1-1", "green-2-1"]
const C_HAND: CardId[] = ["yellow-1-1", "yellow-2-1", "yellow-3-1"]

function facingB(aHand: CardId[] = A_LEGAL): GameState {
  const start = stateWith({ hands: { a: aHand, b: B_HAND, c: C_HAND }, top: "red-7-1" })
  return ok(play(start, "a", "neraiya-1", "blue"))
}

const NOT_NOW = { ok: false, error: "unmaiya_not_now" }

describe("D151 when Unmaiya? can be played", () => {
  it("is refused when no stack faces you", () => {
    const state = stateWith({ hands: { a: A_LEGAL, b: B_HAND }, top: "red-7-1", turn: "b" })
    expect(play(state, "b", "unmaiya-1", "red")).toEqual(NOT_NOW)
    expect(playableCardIds(state, "b")).not.toContain("unmaiya-1")
  })

  it("is refused on a stack built by stacking a Neraiya", () => {
    const hands = { a: A_LEGAL, b: ["neraiya-2", "green-1-1"], c: ["unmaiya-1", "yellow-1-1"] }
    const stacked = ok(
      play(
        ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue")),
        "b",
        "neraiya-2",
        "red"
      )
    )
    expect(stacked.stack?.count).toBe(NERAIYA_DRAW * 2)
    expect(play(stacked, "c", "unmaiya-1", "red")).toEqual(NOT_NOW)
    expect(playableCardIds(stacked, "c")).not.toContain("unmaiya-1")
  })

  it("is refused on a bounced stack", () => {
    const hands = { a: ["neraiya-1", "unmaiya-1", "red-2-1"], b: ["addi-venuma-1", "green-1-1"] }
    const first = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const bounced = ok(play(first, "b", "addi-venuma-1", "green"))
    expect(bounced.stack?.bounced).toBe(true)
    expect(play(bounced, "a", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })

  it("is refused on a Konjo plus Konjo stack that also counts 4", () => {
    const hands = {
      a: ["red-konjo-1", "red-2-1"],
      b: ["blue-konjo-1", "green-1-1"],
      c: ["unmaiya-1", "yellow-1-1"],
    }
    const first = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
    const second = ok(play(first, "b", "blue-konjo-1"))
    expect(second.stack?.count).toBe(NERAIYA_DRAW)
    expect(play(second, "c", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })

  it("is refused when stacking is off, because a Neraiya then hits the next seat at once", () => {
    const hands = { a: A_LEGAL, b: ["green-1-1", "green-2-1"], c: ["unmaiya-1", "yellow-1-1"] }
    const start = stateWith({ hands, top: "red-7-1", rules: { stacking: false } })
    const hit = ok(play(start, "a", "neraiya-1", "blue"))
    const after = ok(apply(hit, { type: "take", playerId: "b" }))
    expect(after.stack).toBeNull()
    expect(play(after, "c", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })

  it("is playable, and only then, facing a fresh Neraiya", () => {
    expect(playableCardIds(facingB(), "b")).toContain("unmaiya-1")
  })

  it("is refused for a seat whose turn it is not, even while the flag is set", () => {
    const facing = facingB()
    expect(facing.neraiyaBluff).not.toBeNull()
    expect(play(facing, "a", "unmaiya-1", "red")).toEqual({ ok: false, error: "not_your_turn" })
    expect(play(facing, "c", "unmaiya-1", "red")).toEqual({ ok: false, error: "not_your_turn" })
  })

  it("needs a colour like any wild", () => {
    expect(play(facingB(), "b", "unmaiya-1")).toEqual({ ok: false, error: "colour_required" })
  })
})

describe("D152 the stored yes or no", () => {
  it("is true when the Neraiya player still held a matching coloured card", () => {
    expect(facingB(A_LEGAL).neraiyaBluff).toBe(true)
  })

  it("is false when only wilds and non-matching cards were left", () => {
    expect(facingB(A_ONLY_WILDS).neraiyaBluff).toBe(false)
  })

  it("is not changed by an Onnu catch that hands the Neraiya player a legal card", () => {
    // The catch draws red-3-1 on top, a match for red 7: a check made at answer time would
    // call the Neraiya a bluff, but the answer stored at play time stays honest (C38).
    const drawPile = [
      "yellow-5-1",
      "yellow-6-1",
      "yellow-7-1",
      "yellow-8-1",
      "blue-5-1",
      "blue-6-1",
      "blue-7-1",
      "red-3-1",
    ]
    const hands = { a: ["neraiya-1", "addi-venuma-1"], b: B_HAND, c: C_HAND }
    const start = stateWith({ hands, top: "red-7-1", drawPile })
    const facing = ok(play(start, "a", "neraiya-1", "blue"))
    expect(facing.neraiyaBluff).toBe(false)
    const caught = ok(apply(facing, { type: "catch", playerId: "c" }))
    expect(handOf(caught, "a")).toContain("red-3-1")
    expect(caught.neraiyaBluff).toBe(false)
    const answered = ok(play(caught, "b", "unmaiya-1", "green"))
    expect(handOf(answered, "b")).toHaveLength(
      B_HAND.length - 1 + NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW
    )
    expect(handOf(answered, "a")).toHaveLength(handOf(caught, "a").length)
  })

  it("goes back to null when the stack is stacked, bounced or taken", () => {
    const hands = { a: A_LEGAL, b: ["neraiya-2", "addi-venuma-1", "green-1-1"], c: C_HAND }
    const fresh = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    expect(ok(play(fresh, "b", "neraiya-2", "red")).neraiyaBluff).toBeNull()
    expect(ok(play(fresh, "b", "addi-venuma-1", "red")).neraiyaBluff).toBeNull()
    expect(ok(apply(fresh, { type: "take-stack", playerId: "b" })).neraiyaBluff).toBeNull()
  })
})

describe("D153 a bluff is caught", () => {
  it("makes the Neraiya player draw the 4, the caller nothing, and passes the turn on", () => {
    const next = ok(play(facingB(A_LEGAL), "b", "unmaiya-1", "green"))
    expect(handOf(next, "a")).toHaveLength(2 + NERAIYA_DRAW)
    expect(handOf(next, "b")).toHaveLength(B_HAND.length - 1)
    expect(next.activeColour).toBe("green")
    expect(next.stack).toBeNull()
    expect(next.neraiyaBluff).toBeNull()
    expect(next.turn).toBe("c")
  })

  it("passes the turn to the seat after the caller when play runs the other way", () => {
    const hands = { a: ["yellow-1-1"], b: ["unmaiya-1", "yellow-2-1"], c: A_LEGAL }
    const start = stateWith({ hands, top: "red-7-1", turn: "c", direction: -1 })
    const facing = ok(play(start, "c", "neraiya-1", "blue"))
    expect(facing.turn).toBe("b")
    expect(ok(play(facing, "b", "unmaiya-1", "red")).turn).toBe("a")
  })

  it("hands the turn back to the Neraiya player in a two-player game", () => {
    const start = stateWith({ hands: { a: A_LEGAL, b: B_HAND }, top: "red-7-1" })
    const next = ok(play(ok(play(start, "a", "neraiya-1", "blue")), "b", "unmaiya-1", "red"))
    expect(next.turn).toBe("a")
  })

  it("wins the game when it was the caller's last card, after the Neraiya player drew the 4", () => {
    const hands = { a: A_LEGAL, b: ["unmaiya-1"], c: C_HAND }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const next = ok(play(facing, "b", "unmaiya-1", "red"))
    expect(next.status).toBe("finished")
    expect(next.winner).toBe("b")
    expect(handOf(next, "a")).toHaveLength(2 + NERAIYA_DRAW)
  })

  it("opens the Onnu window when it leaves the caller on one card", () => {
    const next = ok(play(facingB(A_LEGAL), "b", "unmaiya-1", "green"))
    expect(next.onnu).toBeNull()
    const hands = { a: A_LEGAL, b: ["unmaiya-1", "green-1-1"], c: C_HAND }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    expect(ok(play(facing, "b", "unmaiya-1", "red")).onnu).toEqual({ playerId: "b", called: false })
  })
})

describe("D154 an honest Neraiya", () => {
  it("makes the caller draw the 4 and 4 more, pick the colour, and lose the turn", () => {
    const next = ok(play(facingB(A_ONLY_WILDS), "b", "unmaiya-1", "green"))
    expect(handOf(next, "b")).toHaveLength(B_HAND.length - 1 + NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW)
    expect(handOf(next, "a")).toHaveLength(2)
    expect(next.activeColour).toBe("green")
    expect(next.stack).toBeNull()
    expect(next.turn).toBe("c")
  })

  it("never wins, so a caller left with only Unmaiya? draws the 8 and plays on", () => {
    const hands = { a: A_ONLY_WILDS, b: ["unmaiya-1"], c: C_HAND }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const next = ok(play(facing, "b", "unmaiya-1", "red"))
    expect(next.status).toBe("playing")
    expect(handOf(next, "b")).toHaveLength(NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW)
  })

  it("draws only what exists when the cards run short, and still does not win", () => {
    const ids = buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id)
    const aHand: CardId[] = ["neraiya-1", "addi-venuma-1"]
    const bHand: CardId[] = ["unmaiya-1"]
    const used = [...aHand, ...bHand, "red-7-1"]
    const hands = { a: aHand, b: bHand, c: ids.filter((id) => !used.includes(id)) }
    const start = stateWith({ hands, top: "red-7-1", drawPile: [] })
    const next = ok(play(ok(play(start, "a", "neraiya-1", "blue")), "b", "unmaiya-1", "red"))
    // Only the Neraiya and the card under it are left to reshuffle into a draw pile.
    expect(handOf(next, "b")).toHaveLength(2)
    expect(next.status).toBe("playing")
    expect(next.winner).toBeNull()
  })
})

describe("D155 D118 a call must not reveal the stored answer", () => {
  function callPlay(aHand: CardId[], bHand: CardId[] = ["unmaiya-1", "green-1-1"]) {
    const hands = { a: aHand, b: bHand, c: C_HAND }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    return play(facing, "b", "unmaiya-1", "red", true)
  }

  it("accepts the call on a bluff that leaves the caller on one card, and marks it called", () => {
    expect(ok(callPlay(A_LEGAL)).onnu).toEqual({ playerId: "b", called: true })
  })

  it("accepts the same call on an honest Neraiya and drops it, with no error", () => {
    const next = ok(callPlay(A_ONLY_WILDS))
    expect(next.onnu).toBeNull()
    expect(handOf(next, "b")).toHaveLength(1 + NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW)
  })

  it("gives a bluff and an honest Neraiya the same answer to the same call-play", () => {
    expect(callPlay(A_ONLY_WILDS).ok).toBe(callPlay(A_LEGAL).ok)
  })

  it("refuses a call from a hand of three, bluff or honest, by the public hand size alone", () => {
    const three: CardId[] = ["unmaiya-1", "green-1-1", "green-2-1"]
    const error = { ok: false, error: "call_needs_one_card" }
    expect(callPlay(A_LEGAL, three)).toEqual(error)
    expect(callPlay(A_ONLY_WILDS, three)).toEqual(error)
  })

  it("refuses a call from a hand of one, bluff or honest", () => {
    const error = { ok: false, error: "call_needs_one_card" }
    expect(callPlay(A_LEGAL, ["unmaiya-1"])).toEqual(error)
    expect(callPlay(A_ONLY_WILDS, ["unmaiya-1"])).toEqual(error)
  })
})

describe("D151 A40 Unmaiya? as your last card", () => {
  const LAST: CardId[] = ["unmaiya-1"]
  const OTHER: CardId[] = ["green-1-1", "green-2-1"]

  it("goes out as a plain wild when it is your only card and no stack faces you", () => {
    const state = stateWith({ hands: { a: LAST, b: OTHER }, top: "red-7-1" })
    expect(playableCardIds(state, "a")).toEqual(["unmaiya-1"])
    const next = ok(play(state, "a", "unmaiya-1", "blue"))
    expect(next.status).toBe("finished")
    expect(next.winner).toBe("a")
    expect(next.activeColour).toBe("blue")
  })

  it("is refused with another card in hand, because only the last card may be plain", () => {
    const state = stateWith({ hands: { a: ["unmaiya-1", "yellow-1-1"], b: OTHER }, top: "red-7-1" })
    expect(play(state, "a", "unmaiya-1", "blue")).toEqual(NOT_NOW)
  })

  it("is still refused on a stack that is not a fresh Neraiya", () => {
    const hands = { a: ["neraiya-1", "red-2-1"], b: ["neraiya-2", "green-1-1"], c: LAST }
    const stacked = ok(
      play(
        ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue")),
        "b",
        "neraiya-2",
        "red"
      )
    )
    expect(play(stacked, "c", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })

  it("still obeys a Kovam silence", () => {
    const state = stateWith({ hands: { a: LAST, b: OTHER }, top: "red-7-1", silenced: "a" })
    expect(play(state, "a", "unmaiya-1", "red")).toEqual({ ok: false, error: "silenced" })
  })

  it("is still the challenge when a fresh Neraiya faces you", () => {
    const hands = { a: A_LEGAL, b: LAST, c: C_HAND }
    const facing = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const next = ok(play(facing, "b", "unmaiya-1", "red"))
    expect(handOf(next, "a")).toHaveLength(2 + NERAIYA_DRAW)
    expect(next.winner).toBe("b")
  })
})

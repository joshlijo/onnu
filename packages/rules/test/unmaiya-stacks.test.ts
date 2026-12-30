import { describe, expect, it } from "vitest"
import type { CardId } from "../src/cards"
import { KONJO_DRAW, NERAIYA_DRAW, UNMAIYA_EXTRA_DRAW } from "../src/constants"
import { playableCardIds } from "../src/playable"
import type { GameState } from "../src/state"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const NOT_NOW = { ok: false, error: "unmaiya_not_now" }
const CALLER: CardId[] = ["unmaiya-1", "green-1-1", "green-2-1"]
const SIX = KONJO_DRAW + NERAIYA_DRAW
const TEN = KONJO_DRAW + NERAIYA_DRAW * 2

// a plays a red Konjo, b answers it with a Neraiya, and the stack of 6 faces c.
function sixFacingC(bRest: CardId[], cHand: CardId[] = CALLER): GameState {
  const hands = { a: ["red-konjo-1", "yellow-1-1"], b: ["neraiya-1", ...bRest], c: cHand }
  const konjo = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
  return ok(play(konjo, "b", "neraiya-1", "blue"))
}

// The same, then c adds a Neraiya on blue, and the stack of 10 faces a.
function tenFacingA(bRest: CardId[], cRest: CardId[]): GameState {
  const hands = {
    a: ["red-konjo-1", ...CALLER],
    b: ["neraiya-1", ...bRest],
    c: ["neraiya-2", ...cRest],
  }
  const konjo = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
  const six = ok(play(konjo, "b", "neraiya-1", "blue"))
  return ok(play(six, "c", "neraiya-2", "yellow"))
}

describe("D263 Unmaiya? answers a Neraiya on any stack", () => {
  it("is playable on a Konjo then a Neraiya", () => {
    const state = sixFacingC(["yellow-2-1"])
    expect(state.stack?.count).toBe(SIX)
    expect(playableCardIds(state, "c")).toContain("unmaiya-1")
  })

  it("is playable on a Neraiya on a Neraiya", () => {
    const hands = { a: ["neraiya-1", "red-2-1"], b: ["neraiya-2", "green-3-1"], c: CALLER }
    const first = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "neraiya-1", "blue"))
    const state = ok(play(first, "b", "neraiya-2", "red"))
    expect(state.stack?.count).toBe(NERAIYA_DRAW * 2)
    expect(playableCardIds(state, "c")).toContain("unmaiya-1")
  })

  it("is playable on a Konjo then two Neraiyas", () => {
    const state = tenFacingA(["yellow-2-1"], ["yellow-3-1"])
    expect(state.stack?.count).toBe(TEN)
    expect(playableCardIds(state, "a")).toContain("unmaiya-1")
  })

  it("is refused while a Konjo is on top", () => {
    const hands = { a: ["red-konjo-1", "yellow-1-1"], b: CALLER }
    const state = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
    expect(play(state, "b", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })

  it("is refused on a big stack once Addi venuma has bounced it", () => {
    const hands = {
      a: ["red-konjo-1", "yellow-1-1"],
      b: ["neraiya-1", ...CALLER],
      c: ["addi-venuma-1", "yellow-2-1"],
    }
    const konjo = ok(play(stateWith({ hands, top: "red-7-1" }), "a", "red-konjo-1"))
    const six = ok(play(konjo, "b", "neraiya-1", "blue"))
    const bounced = ok(play(six, "c", "addi-venuma-1", "green"))
    expect(bounced.turn).toBe("b")
    expect(play(bounced, "b", "unmaiya-1", "red")).toEqual(NOT_NOW)
  })
})

describe("D264 what counts as a bluff on a stack", () => {
  it("is a bluff when a card left in hand matched the colour under the Neraiya", () => {
    expect(sixFacingC(["red-2-1"]).neraiyaBluff).toBe(true)
  })

  it("is a bluff when a Konjo of another colour was left in hand", () => {
    expect(sixFacingC(["green-konjo-1"]).neraiyaBluff).toBe(true)
  })

  it("is honest when nothing left in hand matched", () => {
    expect(sixFacingC(["yellow-2-1", "addi-venuma-1"]).neraiyaBluff).toBe(false)
  })

  it("judges the last Neraiya, not the first", () => {
    expect(tenFacingA(["red-2-1"], ["yellow-3-1"]).neraiyaBluff).toBe(false)
    expect(tenFacingA(["yellow-2-1"], ["blue-3-1"]).neraiyaBluff).toBe(true)
  })

  it("forgets the answer when the stack is taken", () => {
    const taken = ok(apply(sixFacingC(["red-2-1"]), { type: "take-stack", playerId: "c" }))
    expect(taken.neraiyaBluff).toBeNull()
  })
})

describe("D265 who draws a big stack", () => {
  it("makes the last Neraiya player draw all 10 on a bluff, and nobody else", () => {
    const next = ok(play(tenFacingA(["yellow-2-1"], ["blue-3-1"]), "a", "unmaiya-1", "green"))
    expect(handOf(next, "c")).toHaveLength(1 + TEN)
    expect(handOf(next, "b")).toHaveLength(1)
    expect(handOf(next, "a")).toHaveLength(CALLER.length - 1)
    expect(next.stack).toBeNull()
    expect(next.activeColour).toBe("green")
    expect(next.turn).toBe("b")
  })

  it("makes the caller draw the 10 and 4 more on an honest Neraiya", () => {
    const next = ok(play(tenFacingA(["yellow-2-1"], ["yellow-3-1"]), "a", "unmaiya-1", "green"))
    expect(handOf(next, "a")).toHaveLength(CALLER.length - 1 + TEN + UNMAIYA_EXTRA_DRAW)
    expect(handOf(next, "c")).toHaveLength(1)
    expect(next.stack).toBeNull()
    expect(next.turn).toBe("b")
  })

  it("wins with the caller's last card on a bluff, after the 6 are drawn", () => {
    const next = ok(play(sixFacingC(["red-2-1"], ["unmaiya-1"]), "c", "unmaiya-1", "red"))
    expect(next.winner).toBe("c")
    expect(handOf(next, "b")).toHaveLength(1 + SIX)
  })

  it("never wins on an honest Neraiya", () => {
    const next = ok(play(sixFacingC(["yellow-2-1"], ["unmaiya-1"]), "c", "unmaiya-1", "red"))
    expect(next.status).toBe("playing")
    expect(handOf(next, "c")).toHaveLength(SIX + UNMAIYA_EXTRA_DRAW)
  })

  it("answers a call-play the same way, bluff or honest (A39)", () => {
    const two: CardId[] = ["unmaiya-1", "green-1-1"]
    const bluff = play(sixFacingC(["red-2-1"], two), "c", "unmaiya-1", "red", true)
    const honest = play(sixFacingC(["yellow-2-1"], two), "c", "unmaiya-1", "red", true)
    expect(ok(bluff).onnu).toEqual({ playerId: "c", called: true })
    expect(ok(honest).onnu).toBeNull()
  })
})

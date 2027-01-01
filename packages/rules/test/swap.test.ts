import { describe, expect, it } from "vitest"
import type { MoveResult } from "../src/errors"
import type { Move } from "../src/moves"
import type { GameState, PlayerId } from "../src/state"
import { apply, handOf, ok, play } from "./moves-helpers"
import { allIds, stateWith, type StateSpec } from "./state-with"

const C_HAND = ["green-3-1", "green-4-1", "green-6-1", "green-7-1"]
const HANDS = { a: ["swap-1", "red-1-1", "red-2-1"], b: ["blue-5-1"], c: C_HAND }

function table(change: Partial<StateSpec> = {}): GameState {
  return stateWith({ hands: HANDS, top: "red-9-1", ...change })
}

function swap(
  state: GameState,
  swapWith?: PlayerId,
  extra: Partial<Extract<Move, { type: "play" }>> = {}
): MoveResult {
  const move: Move = { type: "play", playerId: "a", cardId: "swap-1", colour: "blue", ...extra }
  return apply(state, swapWith === undefined ? move : { ...move, swapWith })
}

describe("D257 the swap-hands card", () => {
  it("trades whole hands with the chosen player", () => {
    const after = ok(swap(table(), "c"))
    expect(handOf(after, "a")).toEqual(C_HAND)
    expect(handOf(after, "c")).toEqual(["red-1-1", "red-2-1"])
    expect(handOf(after, "b")).toEqual(["blue-5-1"])
  })

  it("keeps every card in the game exactly once", () => {
    const before = table()
    expect(allIds(ok(swap(before, "c"))).sort()).toEqual(allIds(before).sort())
  })

  it("sets the colour named before the trade", () => {
    expect(ok(swap(table(), "c")).activeColour).toBe("blue")
  })

  it("passes the turn to the seat after the mover, not the target", () => {
    expect(ok(swap(table(), "c")).turn).toBe("b")
    expect(ok(swap(table({ direction: -1 }), "b")).turn).toBe("c")
  })

  it("needs a colour", () => {
    const move: Move = { type: "play", playerId: "a", cardId: "swap-1", swapWith: "c" }
    expect(apply(table(), move)).toEqual({ ok: false, error: "colour_required" })
  })

  it("asks for a target with two or more cards in hand", () => {
    expect(swap(table())).toEqual({ ok: false, error: "swap_target_required" })
    const two = table({ hands: { ...HANDS, a: ["swap-1", "red-1-1"] } })
    expect(swap(two)).toEqual({ ok: false, error: "swap_target_required" })
  })

  it("refuses yourself or a player who is not seated", () => {
    for (const target of ["a", "z"]) {
      expect(swap(table(), target)).toEqual({ ok: false, error: "swap_target_invalid" })
    }
  })

  it("trades with the only other player in a two-player game", () => {
    const after = ok(swap(table({ hands: { a: HANDS.a, b: C_HAND } }), "b"))
    expect(handOf(after, "a")).toEqual(C_HAND)
    expect(handOf(after, "b")).toEqual(["red-1-1", "red-2-1"])
    expect(after.turn).toBe("b")
  })
})

describe("D258 when it can be played", () => {
  const LAST = { ...HANDS, a: ["swap-1"] }

  it("is refused against a stack", () => {
    const state = table({ top: "red-konjo-1", stack: { count: 2, from: "c", bounced: false } })
    expect(swap(state, "c")).toEqual({ ok: false, error: "card_not_playable" })
  })

  it("is refused while cards wait to be taken", () => {
    const state: GameState = {
      ...table(),
      take: { playerId: "a", reason: "addi-venuma", count: 1, held: [], keepsTurn: true },
    }
    expect(swap(state, "c")).toEqual({ ok: false, error: "must_take" })
  })

  it("is refused under a Kovam silence", () => {
    expect(swap(table({ silenced: "a" }), "c")).toEqual({ ok: false, error: "silenced" })
  })

  it("is refused when it is not the drawn card", () => {
    const state = table({ drawnCardId: "red-1-1" })
    expect(swap(state, "c")).toEqual({ ok: false, error: "only_drawn_card" })
  })

  it("can be played as the card just drawn, which ends the draw", () => {
    const after = ok(swap(table({ drawnCardId: "swap-1" }), "c"))
    expect(handOf(after, "a")).toEqual(C_HAND)
    expect(after.drawnCardId).toBeNull()
  })

  it("trades with stacking off", () => {
    expect(handOf(ok(swap(table({ rules: { stacking: false } }), "c")), "a")).toEqual(C_HAND)
  })

  it("goes out as a plain wild with no colour as the last card and wins", () => {
    const after = ok(play(table({ hands: LAST }), "a", "swap-1"))
    expect(after.status).toBe("finished")
    expect(after.winner).toBe("a")
    expect(handOf(after, "c")).toEqual(C_HAND)
  })

  it("refuses a target with the last card", () => {
    expect(swap(table({ hands: LAST }), "c")).toEqual({ ok: false, error: "swap_target_invalid" })
  })
})

describe("D260 after the swap", () => {
  it("opens the Onnu! window for the mover left on one card", () => {
    expect(ok(swap(table(), "b")).onnu).toEqual({ playerId: "a", called: false })
  })

  it("accepts a call when the swap leaves one card", () => {
    expect(ok(swap(table(), "b", { call: true })).onnu).toEqual({ playerId: "a", called: true })
  })

  it("refuses a call when the swap leaves more than one card", () => {
    const result = swap(table(), "c", { call: true })
    expect(result).toEqual({ ok: false, error: "call_needs_one_card" })
  })

  it("gives the swapped-with player no window", () => {
    const after = ok(swap(table({ hands: { ...HANDS, a: ["swap-1", "red-1-1"] } }), "c"))
    expect(handOf(after, "c")).toEqual(["red-1-1"])
    expect(after.onnu).toBeNull()
  })

  it("leaves an unread notice with its player (D198)", () => {
    const notices = [{ playerId: "c", reason: "caught" as const, count: 4 }]
    expect(ok(swap({ ...table(), notices }, "c")).notices).toEqual(notices)
  })

  it("counts as no draw for either player's tally (D214)", () => {
    const before = table()
    expect(ok(swap(before, "c")).tallies).toEqual(before.tallies)
  })

  it("never ends the game", () => {
    for (const target of ["b", "c"]) {
      const after = ok(swap(table(), target))
      expect(after.status).toBe("playing")
      expect(after.winner).toBeNull()
    }
  })
})

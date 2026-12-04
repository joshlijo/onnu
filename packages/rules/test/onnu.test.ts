import { describe, expect, it } from "vitest"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const HANDS = {
  a: ["red-1-1", "red-2-1"],
  b: ["green-1-1", "green-2-1"],
  c: ["yellow-1-1", "yellow-2-1"],
}

function onOneCard(rules?: { catchPenalty: 2 | 4 }) {
  const state = stateWith(
    rules === undefined ? { hands: HANDS, top: "red-7-1" } : { hands: HANDS, top: "red-7-1", rules }
  )
  return ok(play(state, "a", "red-1-1"))
}

describe("D7 Onnu! and Deiiii!", () => {
  it("opens a window when a play leaves you with one card", () => {
    expect(onOneCard().onnu).toEqual({ playerId: "a", called: false })
  })

  it("keeps you safe once you call Onnu!", () => {
    const called = ok(apply(onOneCard(), { type: "call-onnu", playerId: "a" }))
    expect(called.onnu).toEqual({ playerId: "a", called: true })
    expect(apply(called, { type: "catch", playerId: "b" })).toEqual({
      ok: false,
      error: "onnu_already_called",
    })
    expect(apply(called, { type: "call-onnu", playerId: "a" })).toEqual({
      ok: false,
      error: "onnu_already_called",
    })
  })

  it("makes you draw 4 when caught first", () => {
    const caught = ok(apply(onOneCard(), { type: "catch", playerId: "b" }))
    expect(handOf(caught, "a")).toHaveLength(5)
    expect(caught.onnu).toBeNull()
    expect(caught.turn).toBe("b")
  })

  it("makes you draw 2 when the room penalty is 2", () => {
    const caught = ok(apply(onOneCard({ catchPenalty: 2 }), { type: "catch", playerId: "c" }))
    expect(handOf(caught, "a")).toHaveLength(3)
  })

  it("closes the window on the next player's move", () => {
    const moved = ok(apply(onOneCard(), { type: "draw", playerId: "b" }))
    expect(moved.onnu).toBeNull()
    expect(apply(moved, { type: "catch", playerId: "c" })).toEqual({
      ok: false,
      error: "no_onnu_window",
    })
  })

  it("the one-card player's own next move closes the window", () => {
    const two = { a: ["red-poda-1", "red-2-1"], b: ["green-1-1", "green-2-1"] }
    const state = stateWith({ hands: two, top: "red-7-1", drawPile: ["blue-9-1", "blue-8-1"] })
    const again = ok(play(state, "a", "red-poda-1"))
    expect(again.turn).toBe("a")
    expect(again.onnu).toEqual({ playerId: "a", called: false })

    const uncalled = ok(apply(again, { type: "draw", playerId: "a" }))
    expect(uncalled.onnu).toBeNull()
    expect(apply(uncalled, { type: "catch", playerId: "b" })).toEqual({
      ok: false,
      error: "no_onnu_window",
    })

    const called = ok(apply(again, { type: "call-onnu", playerId: "a" }))
    expect(ok(apply(called, { type: "draw", playerId: "a" })).onnu).toBeNull()
  })

  it("a second Deiiii! does nothing", () => {
    const caught = ok(apply(onOneCard(), { type: "catch", playerId: "b" }))
    expect(apply(caught, { type: "catch", playerId: "c" })).toEqual({
      ok: false,
      error: "no_onnu_window",
    })
  })

  it("rejects catching yourself", () => {
    expect(apply(onOneCard(), { type: "catch", playerId: "a" })).toEqual({
      ok: false,
      error: "cannot_catch_self",
    })
  })

  it("rejects someone else calling your Onnu!", () => {
    expect(apply(onOneCard(), { type: "call-onnu", playerId: "b" })).toEqual({
      ok: false,
      error: "not_onnu_player",
    })
  })

  it("rejects a call or catch with no window open", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-1" })
    expect(apply(state, { type: "call-onnu", playerId: "a" })).toEqual({
      ok: false,
      error: "no_onnu_window",
    })
  })

  it("accepts a call or catch out of turn", () => {
    const window = onOneCard()
    expect(window.turn).toBe("b")
    expect(apply(window, { type: "call-onnu", playerId: "a" }).ok).toBe(true)
    expect(apply(window, { type: "catch", playerId: "c" }).ok).toBe(true)
  })
})

describe("D118 call with the play", () => {
  const THREE = { ...HANDS, a: ["red-1-1", "red-2-1", "red-3-1"] }

  function calledPlay() {
    return ok(play(stateWith({ hands: HANDS, top: "red-7-1" }), "a", "red-1-1", undefined, true))
  }

  it("leaves the window already called", () => {
    expect(calledPlay().onnu).toEqual({ playerId: "a", called: true })
  })

  it("lets nobody catch a call-play", () => {
    expect(apply(calledPlay(), { type: "catch", playerId: "b" })).toEqual({
      ok: false,
      error: "onnu_already_called",
    })
  })

  it("refuses the late call after a call-play", () => {
    expect(apply(calledPlay(), { type: "call-onnu", playerId: "a" })).toEqual({
      ok: false,
      error: "onnu_already_called",
    })
  })

  it("still opens an uncalled window when the play is not armed", () => {
    expect(onOneCard().onnu).toEqual({ playerId: "a", called: false })
  })

  it("refuses a call on a play that leaves two cards", () => {
    const state = stateWith({ hands: THREE, top: "red-7-1" })
    expect(play(state, "a", "red-1-1", undefined, true)).toEqual({
      ok: false,
      error: "call_needs_one_card",
    })
    expect(handOf(state, "a")).toHaveLength(3)
  })

  it("refuses a call on the winning play", () => {
    const state = stateWith({ hands: { ...HANDS, a: ["red-1-1"] }, top: "red-7-1" })
    expect(play(state, "a", "red-1-1", undefined, true)).toEqual({
      ok: false,
      error: "call_needs_one_card",
    })
  })

  // No card changes the mover's own hand, so this shows only that a draw-effect card still opens
  // a window the call can ride on; it cannot show whether the check runs before or after the effect.
  it("carries the call on a draw-effect card that leaves one card", () => {
    const state = stateWith({
      hands: { ...HANDS, a: ["red-konjo-1", "red-2-1"] },
      top: "red-7-1",
    })
    const next = ok(play(state, "a", "red-konjo-1", undefined, true))
    expect(next.onnu).toEqual({ playerId: "a", called: true })
  })

  it("carries the call on a wild with a colour", () => {
    const state = stateWith({ hands: { ...HANDS, a: ["rainbow-da-1", "red-2-1"] }, top: "red-7-1" })
    const next = ok(play(state, "a", "rainbow-da-1", "green", true))
    expect(next.onnu).toEqual({ playerId: "a", called: true })
    expect(next.activeColour).toBe("green")
  })
})

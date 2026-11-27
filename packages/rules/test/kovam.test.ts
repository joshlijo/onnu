import { describe, expect, it } from "vitest"
import { apply, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const HANDS = {
  a: ["red-kovam-1", "red-1-1", "red-2-1"],
  b: ["red-poda-1", "rainbow-da-1", "neraiya-1", "red-5-1", "green-5-1"],
}

function silencedB(drawPile?: string[]) {
  const state = stateWith(
    drawPile === undefined
      ? { hands: HANDS, top: "red-7-1" }
      : { hands: HANDS, top: "red-7-1", drawPile }
  )
  return ok(play(state, "a", "red-kovam-1"))
}

describe("D9 Kovam", () => {
  it("limits the next player to numbers", () => {
    const silenced = silencedB()
    expect(silenced.turn).toBe("b")
    expect(silenced.silenced).toBe("b")
    expect(play(silenced, "b", "red-poda-1")).toEqual({ ok: false, error: "silenced" })
    expect(play(silenced, "b", "rainbow-da-1", "red")).toEqual({ ok: false, error: "silenced" })
    expect(play(silenced, "b", "neraiya-1", "red")).toEqual({ ok: false, error: "silenced" })
    expect(ok(play(silenced, "b", "red-5-1")).turn).toBe("a")
  })

  it("lets a silenced player play a drawn number but not a drawn power card", () => {
    const drewNumber = ok(apply(silencedB(["red-9-1"]), { type: "draw", playerId: "b" }))
    expect(drewNumber.drawnCardId).toBe("red-9-1")
    expect(ok(play(drewNumber, "b", "red-9-1")).turn).toBe("a")

    const drewPower = ok(apply(silencedB(["red-konjo-1"]), { type: "draw", playerId: "b" }))
    expect(drewPower.drawnCardId).toBeNull()
    expect(drewPower.turn).toBe("a")
    expect(drewPower.silenced).toBeNull()
  })

  it("ends the silence after one turn", () => {
    const afterB = ok(play(silencedB(), "b", "red-5-1"))
    expect(afterB.silenced).toBeNull()
    const backToB = ok(play(afterB, "a", "red-1-1"))
    expect(ok(play(backToB, "b", "red-poda-1")).turn).toBe("b")
  })

  it("cannot be played on a stack", () => {
    const state = stateWith({
      hands: HANDS,
      top: "red-konjo-1",
      turn: "a",
      stack: { count: 2, from: "b", bounced: false },
    })
    expect(play(state, "a", "red-kovam-1")).toEqual({ ok: false, error: "card_not_playable" })
  })
})

import { describe, expect, it } from "vitest"
import { applyFrame } from "../src/room/apply-frame"
import { INITIAL_MODEL, type RoomModel } from "../src/room/room-model"
import { errorFrame, playerView, roomFrame, stateFrame } from "./frames"

function holding(seq: number): RoomModel {
  return { ...INITIAL_MODEL, state: stateFrame(seq), pending: true }
}

describe("D48 applyFrame", () => {
  it("every room frame replaces the last", () => {
    const first = applyFrame(INITIAL_MODEL, roomFrame())
    const second = applyFrame(first, roomFrame({ phase: "playing" }))
    expect(second.room?.phase).toBe("playing")
  })

  it("a state with a higher seq replaces the held one", () => {
    const next = applyFrame(holding(3), stateFrame(4))
    expect(next.state?.seq).toBe(4)
    expect(next.pending).toBe(false)
  })

  it("a state with the same seq replaces it (a resync)", () => {
    const resync = stateFrame(3, playerView({ drawPileCount: 50 }))
    const next = applyFrame(holding(3), resync)
    expect(next.state).toBe(resync)
    expect(next.pending).toBe(false)
  })

  it("a state with a lower seq is ignored", () => {
    const model = holding(3)
    const next = applyFrame(model, stateFrame(2))
    expect(next.state?.seq).toBe(3)
    expect(next.pending).toBe(true)
  })

  it("an error is kept and clears pending", () => {
    const next = applyFrame(holding(3), errorFrame("not_your_turn"))
    expect(next.error).toEqual(errorFrame("not_your_turn"))
    expect(next.pending).toBe(false)
  })

  it("the next room or state frame clears the error (D49 toast)", () => {
    const withError = applyFrame(holding(3), errorFrame("not_your_turn"))
    expect(applyFrame(withError, roomFrame()).error).toBeNull()
    expect(applyFrame(withError, stateFrame(4)).error).toBeNull()
  })

  it("does not change the model it is given", () => {
    const model = holding(3)
    applyFrame(model, stateFrame(4))
    expect(model.state?.seq).toBe(3)
  })
})

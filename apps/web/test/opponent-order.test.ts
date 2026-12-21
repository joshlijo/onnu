import { describe, expect, it } from "vitest"
import type { SpectatorView } from "@onnu/rules"
import { opponentsClockwise } from "../src/table/opponent-order"

const SEATED: SpectatorView["players"] = ["a", "b", "c", "d"].map((id) => ({ id, cardCount: 7 }))
const ids = (players: SpectatorView["players"]): string[] => players.map((player) => player.id)

describe("D252 opponents run clockwise from you", () => {
  it("starts with the player who plays after me", () => {
    expect(ids(opponentsClockwise(SEATED, "b", 1))).toEqual(["c", "d", "a"])
  })

  it("flips the order after a Thirumbu", () => {
    expect(ids(opponentsClockwise(SEATED, "b", -1))).toEqual(["a", "d", "c"])
  })

  it("keeps seat order for a spectator", () => {
    expect(ids(opponentsClockwise(SEATED, null, 1))).toEqual(["a", "b", "c", "d"])
    expect(ids(opponentsClockwise(SEATED, null, -1))).toEqual(["a", "b", "c", "d"])
  })

  it("lists everyone in seat order when the viewer is not seated", () => {
    expect(ids(opponentsClockwise(SEATED, "z", 1))).toEqual(["a", "b", "c", "d"])
  })

  it("leaves one opponent at a two-player table whichever way play goes", () => {
    const two = SEATED.slice(0, 2)
    expect(ids(opponentsClockwise(two, "a", 1))).toEqual(["b"])
    expect(ids(opponentsClockwise(two, "a", -1))).toEqual(["b"])
  })

  it("does not change the list it was given", () => {
    const before = ids(SEATED)
    opponentsClockwise(SEATED, "c", -1)
    expect(ids(SEATED)).toEqual(before)
  })
})

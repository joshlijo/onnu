import { describe, expect, it } from "vitest"
import { readServerFrame } from "../src/room/read-frame"
import { errorFrame, roomFrame, stateFrame } from "./frames"

describe("D41 readServerFrame", () => {
  it("reads room, state and error frames", () => {
    for (const frame of [roomFrame(), stateFrame(1), errorFrame("not_host")]) {
      expect(readServerFrame(JSON.stringify(frame))).toEqual(frame)
    }
    const clash = { type: "error", code: "game_already_open", roomId: "abcdefghijklmnopqrstuv" }
    expect(readServerFrame(JSON.stringify(clash))).toEqual(clash)
  })

  it("returns null for non-JSON, an unknown type or extra top-level keys", () => {
    expect(readServerFrame("{not json")).toBeNull()
    expect(readServerFrame(42)).toBeNull()
    expect(readServerFrame(JSON.stringify([roomFrame()]))).toBeNull()
    expect(readServerFrame(JSON.stringify({ type: "chat", text: "hi" }))).toBeNull()
    expect(readServerFrame(JSON.stringify({ ...roomFrame(), extra: 1 }))).toBeNull()
    expect(readServerFrame(JSON.stringify({ ...stateFrame(1), seq: "1" }))).toBeNull()
    expect(readServerFrame(JSON.stringify({ type: "error", code: "made_up" }))).toBeNull()
  })

  it("D162 a room frame with wins is read, and one without wins is refused", () => {
    const withWins = roomFrame({ wins: { a: 2, b: 0 } })
    expect(readServerFrame(JSON.stringify(withWins))).toEqual(withWins)
    expect(readServerFrame(JSON.stringify({ ...withWins, wins: undefined }))).toBeNull()
  })

  it("a state frame without a number game is refused", () => {
    expect(readServerFrame(JSON.stringify({ ...stateFrame(1), game: undefined }))).toBeNull()
    expect(readServerFrame(JSON.stringify({ ...stateFrame(1), game: "1" }))).toBeNull()
  })
})

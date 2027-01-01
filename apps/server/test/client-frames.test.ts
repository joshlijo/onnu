import { DEFAULT_ROOM_RULES, parseMove } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { MAX_FRAME_BYTES } from "../src/constants"
import { parseClientFrame, toMove } from "../src/client-frames"

function frame(value: unknown): string {
  return JSON.stringify(value)
}

describe("D41 client frames", () => {
  it.each([
    [{ type: "hello", token: "t0ken" }],
    [{ type: "move", move: { type: "play", cardId: "red-1-1" } }],
    [{ type: "move", move: { type: "play", cardId: "neraiya-1", colour: "blue" } }],
    [{ type: "move", move: { type: "draw" } }],
    [{ type: "move", move: { type: "catch" } }],
    [{ type: "set-rules", rules: DEFAULT_ROOM_RULES }],
    [{ type: "start" }],
    [{ type: "rematch" }],
    [{ type: "end-game" }],
  ])("accepts %j", (value) => {
    expect(parseClientFrame(frame(value))).toEqual(value)
  })

  it("rejects a move that names a playerId", () => {
    const value = { type: "move", move: { type: "draw", playerId: "b" } }
    expect(parseClientFrame(frame(value))).toBeNull()
  })

  it.each([
    ["a binary frame", new ArrayBuffer(8)],
    ["a 5 KB frame", frame({ type: "hello", token: "x".repeat(MAX_FRAME_BYTES + 1000) })],
    ["text that is not JSON", "{"],
    ["an extra key", frame({ type: "start", x: 1 })],
    ["an end-game with an extra key", frame({ type: "end-game", now: true })],
    ["a hello without a token", frame({ type: "hello" })],
    ["a hello with an empty token", frame({ type: "hello", token: "" })],
    ["an unknown move", frame({ type: "move", move: { type: "fly" } })],
    [
      "a move with an unknown colour",
      frame({ type: "move", move: { type: "play", cardId: "neraiya-1", colour: "pink" } }),
    ],
    [
      "invalid rules",
      frame({ type: "set-rules", rules: { ...DEFAULT_ROOM_RULES, catchPenalty: 3 } }),
    ],
    ["an unknown type", frame({ type: "leave" })],
    ["an array", frame([{ type: "start" }])],
  ])("rejects %s", (_label, raw) => {
    expect(parseClientFrame(raw)).toBeNull()
  })

  it("toMove adds the socket's player id and gives parseMove's result", () => {
    const intent = { type: "play", cardId: "red-1-1" } as const
    expect(toMove(intent, "a")).toEqual(parseMove({ ...intent, playerId: "a" }))
    expect(toMove(intent, "a")).toEqual({ type: "play", cardId: "red-1-1", playerId: "a" })
  })
})

describe("D63 presence frames", () => {
  it("a presence frame needs a boolean visible", () => {
    expect(parseClientFrame(frame({ type: "presence", visible: true }))).toEqual({
      type: "presence",
      visible: true,
    })
    expect(parseClientFrame(frame({ type: "presence", visible: "yes" }))).toBeNull()
    expect(parseClientFrame(frame({ type: "presence", visible: false, x: 1 }))).toBeNull()
  })
})

describe("D118 call frames", () => {
  it("passes call: true on a play through", () => {
    const value = { type: "move", move: { type: "play", cardId: "red-1-1", call: true } }
    expect(parseClientFrame(frame(value))).toEqual(value)
  })

  it.each([
    ["call: false", { type: "play", cardId: "red-1-1", call: false }],
    ["call as a string", { type: "play", cardId: "red-1-1", call: "true" }],
    ["call as a number", { type: "play", cardId: "red-1-1", call: 1 }],
    ["call as null", { type: "play", cardId: "red-1-1", call: null }],
    ["a stray key beside call", { type: "play", cardId: "red-1-1", call: true, extra: 1 }],
    ["call on a draw", { type: "draw", call: true }],
  ])("refuses a malformed call: %s", (_label, move) => {
    expect(parseClientFrame(frame({ type: "move", move }))).toBeNull()
  })

  it("leaves call off an ordinary play", () => {
    const parsed = parseClientFrame(
      frame({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    )
    expect(parsed).toEqual({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    expect(JSON.stringify(parsed)).not.toContain("call")
  })
})

describe("D159 an Unmaiya? play is the ordinary play frame", () => {
  it("passes a play with a colour through", () => {
    const value = { type: "move", move: { type: "play", cardId: "unmaiya-1", colour: "red" } }
    expect(parseClientFrame(frame(value))).toEqual(value)
  })

  it("refuses a stray key beside it", () => {
    const move = { type: "play", cardId: "unmaiya-1", colour: "red", bluff: true }
    expect(parseClientFrame(frame({ type: "move", move }))).toBeNull()
  })
})

describe("D209 a Kovam throw frame", () => {
  const move = { type: "play", cardId: "kovam-1", colour: "red", throwId: "red-1-1" }

  it("passes the card to throw through", () => {
    const value = { type: "move", move }
    expect(parseClientFrame(frame(value))).toEqual(value)
  })

  it.each([1, null, true])("refuses a throwId of %s", (throwId) => {
    expect(parseClientFrame(frame({ type: "move", move: { ...move, throwId } }))).toBeNull()
  })

  it("refuses a throwId on a draw", () => {
    const draw = { type: "draw", throwId: "red-1-1" }
    expect(parseClientFrame(frame({ type: "move", move: draw }))).toBeNull()
  })
})

describe("D261 a swap frame", () => {
  const move = { type: "play", cardId: "swap-1", colour: "red", swapWith: "player-c" }

  it("passes the player to swap with through", () => {
    const value = { type: "move", move }
    expect(parseClientFrame(frame(value))).toEqual(value)
  })

  it.each([3, null, true])("refuses a swapWith of %s", (swapWith) => {
    expect(parseClientFrame(frame({ type: "move", move: { ...move, swapWith } }))).toBeNull()
  })
})

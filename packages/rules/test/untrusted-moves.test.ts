import { describe, expect, it } from "vitest"
import { applyMove } from "../src/apply-move"
import { hasMoveShape, parseMove } from "../src/moves"
import { seededRng } from "./seeded-rng"
import { stateWith } from "./state-with"

const STATE = stateWith({
  hands: { a: ["red-3-1", "rainbow-da-1"], b: ["green-1-1"] },
  top: "red-7-1",
})

// Feeds applyMove a value straight from JSON.parse, as the server will.
function applyRaw(raw: unknown): unknown {
  return Reflect.apply(applyMove, undefined, [STATE, raw, seededRng(1)])
}

const MALFORMED: unknown[] = [
  null,
  "draw",
  ["draw", "a"],
  { type: "bogus", playerId: "a" },
  { type: "draw" },
  { type: "draw", playerId: 5 },
  { type: "play", playerId: "a" },
  { type: "play", playerId: "a", cardId: 7 },
  { type: "draw", playerId: "a", extra: true },
  { type: "draw", playerId: "a", colour: "red" },
  { type: "draw", playerId: "a", call: true },
  { type: "play", playerId: "a", cardId: "red-3-1", call: false },
  { type: "play", playerId: "a", cardId: "red-3-1", call: "true" },
  { type: "play", playerId: "a", cardId: "red-3-1", call: 1 },
  { type: "play", playerId: "a", cardId: "red-3-1", call: null },
]

describe("D29 untrusted moves", () => {
  it("rejects a malformed move with invalid_move instead of throwing", () => {
    for (const raw of MALFORMED) {
      expect(applyRaw(raw)).toEqual({ ok: false, error: "invalid_move" })
    }
  })

  it("still judges a well-formed move by the rules", () => {
    expect(
      applyRaw({ type: "play", playerId: "a", cardId: "rainbow-da-1", colour: "purple" })
    ).toEqual({ ok: false, error: "colour_required" })
    expect(applyRaw({ type: "play", playerId: "a", cardId: "red-3-1" })).toMatchObject({ ok: true })
  })

  it("parses every well-formed move", () => {
    const moves = [
      { type: "play", playerId: "a", cardId: "red-3-1" },
      { type: "play", playerId: "a", cardId: "rainbow-da-1", colour: "blue" },
      { type: "draw", playerId: "a" },
      { type: "pass", playerId: "a" },
      { type: "take-stack", playerId: "a" },
      { type: "call-onnu", playerId: "a" },
      { type: "catch", playerId: "b" },
    ]
    for (const move of moves) expect(parseMove(JSON.parse(JSON.stringify(move)))).toEqual(move)
  })

  it("returns null for a malformed move or an unknown colour", () => {
    for (const raw of MALFORMED) expect(parseMove(raw)).toBeNull()
    expect(
      parseMove({ type: "play", playerId: "a", cardId: "rainbow-da-1", colour: "purple" })
    ).toBeNull()
  })
})

describe("D261 move shape", () => {
  const PLAY = { type: "play", playerId: "a", cardId: "swap-1", colour: "red" }

  it("accepts a swap target on a play and keeps it", () => {
    const move = { ...PLAY, swapWith: "c" }
    expect(hasMoveShape(move)).toBe(true)
    expect(parseMove(JSON.parse(JSON.stringify(move)))).toEqual(move)
  })

  it("rejects a target that is not text, on another move, or under another name", () => {
    const bad: unknown[] = [
      { ...PLAY, swapWith: 5 },
      { ...PLAY, swapWith: null },
      { type: "draw", playerId: "a", swapWith: "c" },
      { ...PLAY, swapTo: "c" },
    ]
    for (const raw of bad) {
      expect(hasMoveShape(raw)).toBe(false)
      expect(parseMove(raw)).toBeNull()
    }
  })

  it("refuses a target on any other card", () => {
    const onWild = { ...PLAY, cardId: "rainbow-da-1", swapWith: "b" }
    expect(applyRaw(onWild)).toEqual({ ok: false, error: "swap_target_invalid" })
    const onNumber = { type: "play", playerId: "a", cardId: "red-3-1", swapWith: "b" }
    expect(applyRaw(onNumber)).toEqual({ ok: false, error: "swap_target_invalid" })
  })
})

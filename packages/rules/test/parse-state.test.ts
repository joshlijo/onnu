import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES, type RoomRules } from "../src/cards"
import { applyMove } from "../src/apply-move"
import { parseGameState } from "../src/parse-state"
import { createGame } from "../src/setup"
import type { GameState } from "../src/state"
import { listLegalMoves } from "./legal-moves"
import { seededRng } from "./seeded-rng"
import { cardCount, stateWith } from "./state-with"

const MOVES = 50
const DECK_BEFORE_SWAP = 120

function roundTrip(state: unknown): unknown {
  return JSON.parse(JSON.stringify(state))
}

// The states a real game passes through: a deal, then seeded legal moves.
function statesOfAGame(seed: number, rules: RoomRules): GameState[] {
  const rng = seededRng(seed)
  const created = createGame({ playerIds: ["a", "b", "c"], firstPlayerId: "b", rules }, rng)
  if (!created.ok) throw new Error(created.error)
  const states = [created.state]
  for (let step = 0; step < MOVES; step += 1) {
    const current = states.at(-1)
    const legal = current === undefined ? [] : listLegalMoves(current)
    const move = legal[Math.floor(rng() * legal.length)]
    if (current === undefined || move === undefined) break
    const result = applyMove(current, move, rng)
    if (!result.ok) throw new Error(result.error)
    states.push(result.state)
  }
  return states
}

function sample(): GameState {
  return stateWith({
    hands: { a: ["red-3-1", "blue-7-1"], b: ["green-1-1"] },
    top: "red-7-2",
    stack: { count: 2, from: "b", bounced: false },
    onnu: { playerId: "b", called: false },
  })
}

describe("D42 stored game state", () => {
  it("accepts every state the engine produces", () => {
    const rules = [DEFAULT_ROOM_RULES, { ...DEFAULT_ROOM_RULES, signatureCards: false }]
    const states = rules.flatMap((ruleSet, index) => statesOfAGame(index + 7, ruleSet))
    expect(states.length).toBeGreaterThan(MOVES)
    for (const state of states) expect(parseGameState(roundTrip(state))).toEqual(state)
  })

  it("accepts a stack, an Onnu window and a finished game", () => {
    const finished = { ...sample(), status: "finished", winner: "a", endReason: "dead" }
    expect(parseGameState(roundTrip(sample()))).toEqual(sample())
    expect(parseGameState(roundTrip(finished))).toEqual(finished)
  })

  // A fresh Neraiya from "b" faces "a": a stack of 4, not bounced, on a Neraiya.
  function facingFreshNeraiya(flag: boolean | null): GameState {
    return stateWith({
      hands: { a: ["red-3-1", "blue-7-1"], b: ["green-1-1"] },
      top: "neraiya-1",
      activeColour: "blue",
      stack: { count: 4, from: "b", bounced: false },
      ...(flag === null ? {} : { neraiyaBluff: flag }),
    })
  }

  it("D159 keeps the stored Neraiya flag as true, false or null", () => {
    for (const flag of [true, false, null]) {
      const state = facingFreshNeraiya(flag)
      expect(parseGameState(roundTrip(state))).toEqual(state)
    }
  })

  it("D266 keeps the flag on a bigger stack", () => {
    const stack = { count: 6, from: "b", bounced: false }
    const state = { ...facingFreshNeraiya(true), stack }
    expect(parseGameState(roundTrip(state))).toEqual(state)
  })

  it("D152 rejects a flag that no Neraiya backs", () => {
    const fresh = facingFreshNeraiya(true)
    const noStack = { ...fresh, stack: null }
    const bounced = { ...fresh, stack: { count: 4, from: "b", bounced: true } }
    const notNeraiya = { ...sample(), neraiyaBluff: false }
    for (const state of [noStack, bounced, notNeraiya]) {
      expect(parseGameState(roundTrip(state))).toBeNull()
    }
  })

  it("D159 rejects a Neraiya flag that is not a boolean or null", () => {
    expect(parseGameState(roundTrip({ ...sample(), neraiyaBluff: "yes" }))).toBeNull()
    expect(parseGameState(roundTrip({ ...sample(), neraiyaBluff: 1 }))).toBeNull()
  })

  it("D159 reads a saved game without the Neraiya flag as null", () => {
    const older = Object.fromEntries(
      Object.entries(sample()).filter(([key]) => key !== "neraiyaBluff")
    )
    expect(parseGameState(roundTrip(older))).toEqual(sample())
  })

  it("D159 still rejects an unknown key", () => {
    expect(parseGameState(roundTrip({ ...sample(), extra: 1 }))).toBeNull()
  })

  it("rejects a card that is not in the deck", () => {
    const state = sample()
    state.drawPile.push({ id: "red-11-1", kind: "number", colour: "red", value: 11 })
    expect(parseGameState(roundTrip(state))).toBeNull()
  })

  it("rejects a card whose face does not match its id", () => {
    const state = sample()
    state.drawPile.push({ id: "red-9-1", kind: "number", colour: "red", value: 8 })
    expect(parseGameState(roundTrip(state))).toBeNull()
  })

  it("rejects a card held twice", () => {
    const state = sample()
    const card = state.players[0]?.hand[0]
    if (card !== undefined) state.drawPile.push({ ...card })
    expect(parseGameState(roundTrip(state))).toBeNull()
  })

  it("rejects a signature card when signature cards are off", () => {
    const state = sample()
    state.rules = { ...state.rules, signatureCards: false }
    expect(parseGameState(roundTrip(state))).toBeNull()
  })

  it("rejects a turn for an unseated player", () => {
    expect(parseGameState(roundTrip({ ...sample(), turn: "z" }))).toBeNull()
  })

  it.each([
    ["a stack from an unseated player", { stack: { count: 2, from: "z", bounced: false } }],
    ["an Onnu window for an unseated player", { onnu: { playerId: "z", called: false } }],
    ["an unseated winner", { winner: "z" }],
    ["an unseated silenced player", { silenced: "z" }],
    ["a direction of 2", { direction: 2 }],
    ["an unknown status", { status: "paused" }],
    ["an unknown end reason", { endReason: "quit" }],
    ["a negative empty-draw count", { emptyDraws: -1 }],
    ["an extra field", { note: "x" }],
  ])("rejects %s", (_label, change) => {
    expect(parseGameState(roundTrip({ ...sample(), ...change }))).toBeNull()
  })

  it("rejects a missing field, null and an array", () => {
    const missing: Partial<GameState> = sample()
    delete missing.winner
    expect(parseGameState(roundTrip(missing))).toBeNull()
    expect(parseGameState(null)).toBeNull()
    expect(parseGameState([])).toBeNull()
  })
})

describe("D259 a game dealt before the swap card", () => {
  it("loads and plays with no swap cards in it", () => {
    const state = stateWith({
      hands: { a: ["red-3-1", "blue-7-1"], b: ["green-1-1"] },
      top: "red-7-2",
    })
    const older = { ...state, drawPile: state.drawPile.filter((card) => card.kind !== "swap") }
    expect(cardCount(older)).toBe(DECK_BEFORE_SWAP)

    const loaded = parseGameState(roundTrip(older))
    expect(loaded).toEqual(older)
    if (loaded === null) throw new Error("the older game did not load")
    const result = applyMove(
      loaded,
      { type: "play", playerId: "a", cardId: "red-3-1" },
      seededRng(1)
    )
    expect(result.ok).toBe(true)
  })
})

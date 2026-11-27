import { describe, expect, it } from "vitest"
import type { RoomRules } from "../src/cards"
import { CLASSIC_DECK_SIZE, FULL_DECK_SIZE } from "../src/constants"
import { applyMove } from "../src/apply-move"
import type { Move } from "../src/moves"
import type { Rng } from "../src/rng"
import { createGame } from "../src/setup"
import type { GameState } from "../src/state"
import { listLegalMoves } from "./legal-moves"
import { seededRng } from "./seeded-rng"
import { allIds } from "./state-with"

const SEEDS = 300
const MOVE_CAP = 3000
const PLAY_CHANCE = 0.9
const SEATS = ["a", "b", "c", "d", "e", "f"]

const RULE_SETS: RoomRules[] = [true, false].flatMap((stacking) =>
  ([2, 4] as const).flatMap((catchPenalty) =>
    [true, false].map((signatureCards) => ({ stacking, catchPenalty, signatureCards }))
  )
)

function pick<T>(items: readonly T[], rng: Rng): T | undefined {
  return items[Math.floor(rng() * items.length)]
}

// Playing a card most of the time keeps hands from growing without end.
function chooseMove(state: GameState, legal: Move[], rng: Rng): Move | undefined {
  const plays = legal.filter((move) => move.type === "play")
  if (plays.length > 0 && rng() < PLAY_CHANCE) return pick(plays, rng)
  return pick(legal, rng)
}

function checkInvariants(state: GameState): void {
  const ids = allIds(state)
  expect(ids).toHaveLength(state.rules.signatureCards ? FULL_DECK_SIZE : CLASSIC_DECK_SIZE)
  expect(new Set(ids).size).toBe(ids.length)
  expect(state.players.some((player) => player.id === state.turn)).toBe(true)
  if (state.stack !== null) {
    expect(state.stack.count).toBeGreaterThanOrEqual(2)
    expect(state.stack.count % 2).toBe(0)
  }
  // D40: a dead game's winner may still hold cards.
  if (state.status === "finished" && state.endReason === "won") {
    const winner = state.players.find((player) => player.id === state.winner)
    expect(winner?.hand).toEqual([])
  }
}

// Returns the number of moves played when the game finished, or null at the cap.
function playGame(seed: number): number | null {
  const rng = seededRng(seed)
  const players = SEATS.slice(0, 2 + (seed % 5))
  const rules = RULE_SETS[seed % RULE_SETS.length]
  const created = createGame(
    { playerIds: players, firstPlayerId: "a", ...(rules && { rules }) },
    rng
  )
  if (!created.ok) throw new Error(created.error)
  let state = created.state
  checkInvariants(state)

  for (let moveNumber = 1; moveNumber <= MOVE_CAP; moveNumber += 1) {
    const legal = listLegalMoves(state)
    for (const move of legal) {
      const result = applyMove(state, move, seededRng(seed + moveNumber))
      if (!result.ok) expect.fail(`seed ${String(seed)}: ${JSON.stringify(move)} → ${result.error}`)
    }
    const move = chooseMove(state, legal, rng)
    if (move === undefined) throw new Error(`seed ${String(seed)}: no legal move`)
    const result = applyMove(state, move, rng)
    if (!result.ok) throw new Error(result.error)
    state = result.state
    checkInvariants(state)
    if (state.status === "finished") return moveNumber
  }
  return null
}

// Each game is played once, on first use, so the tests below pass in any order or alone.
const outcomes = new Map<number, number | null>()
function finishedIn(seed: number): number | null {
  if (!outcomes.has(seed)) outcomes.set(seed, playGame(seed))
  return outcomes.get(seed) ?? null
}

describe("whole games", () => {
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    it(`plays seed ${String(seed)} with every listed move accepted`, () => {
      finishedIn(seed)
    })
  }

  it("finishes at least one game for every player count from 2 to 6", () => {
    const finished = new Set<number>()
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      if (finishedIn(seed) !== null) finished.add(2 + (seed % 5))
    }
    expect([...finished].sort()).toEqual([2, 3, 4, 5, 6])
  })
})

import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES, type Card } from "../src/cards"
import { CLASSIC_DECK_SIZE, FULL_DECK_SIZE, HAND_SIZE } from "../src/constants"
import { buildDeck } from "../src/deck"
import { createGame, setupGame } from "../src/setup"
import type { GameState } from "../src/state"
import { seededRng } from "./seeded-rng"
import { cardCount } from "./state-with"

const SEATS = ["a", "b", "c", "d", "e", "f", "g"]

function started(playerCount: number, seed: number): GameState {
  const result = createGame(
    { playerIds: SEATS.slice(0, playerCount), firstPlayerId: "a" },
    seededRng(seed)
  )
  if (!result.ok) throw new Error(`setup failed: ${result.error}`)
  return result.state
}

function topCard(state: GameState): Card | undefined {
  return state.discardPile.at(-1)
}

describe("D2 D4 setup", () => {
  it("deals 7 cards to each of 2 to 6 players", () => {
    for (let count = 2; count <= 6; count += 1) {
      const state = started(count, count)
      expect(state.players).toHaveLength(count)
      for (const player of state.players) expect(player.hand).toHaveLength(HAND_SIZE)
      expect(state.turn).toBe("a")
      expect(state.direction).toBe(1)
      expect(state.status).toBe("playing")
    }
  })

  it("rejects 1 player and 7 players", () => {
    const rng = seededRng(1)
    expect(createGame({ playerIds: ["a"], firstPlayerId: "a" }, rng)).toEqual({
      ok: false,
      error: "invalid_player_count",
    })
    expect(createGame({ playerIds: SEATS, firstPlayerId: "a" }, rng)).toEqual({
      ok: false,
      error: "invalid_player_count",
    })
  })

  it("rejects a repeated player id", () => {
    expect(createGame({ playerIds: ["a", "b", "a"], firstPlayerId: "a" }, seededRng(1))).toEqual({
      ok: false,
      error: "duplicate_player",
    })
  })

  it("rejects a first player who is not seated", () => {
    expect(createGame({ playerIds: ["a", "b"], firstPlayerId: "z" }, seededRng(1))).toEqual({
      ok: false,
      error: "first_player_not_seated",
    })
  })

  it("starts on a number card", () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const state = started(2 + (seed % 5), seed)
      const top = topCard(state)
      expect(top?.kind).toBe("number")
      expect(state.discardPile).toHaveLength(1)
      expect(top !== undefined && "colour" in top ? top.colour : null).toBe(state.activeColour)
    }
  })

  it("puts a non-number start card back and flips again", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    const poda = deck.find((card) => card.id === "red-poda-1")
    const seven = deck.find((card) => card.id === "blue-7-1")
    if (poda === undefined || seven === undefined) throw new Error("missing card")
    const others = deck.filter((card) => card !== poda && card !== seven)
    const dealt = others.slice(-2 * HAND_SIZE)
    // The pile's top is its end: after dealing two hands, red-poda-1 is on top, then blue-7-1.
    const ordered = [...others.slice(0, -2 * HAND_SIZE), seven, poda, ...dealt]

    const result = setupGame(ordered, { playerIds: ["a", "b"], firstPlayerId: "a" }, () => 0)
    if (!result.ok) throw new Error(result.error)
    expect(topCard(result.state)?.id).toBe("blue-7-1")
    expect(result.state.activeColour).toBe("blue")
    expect(result.state.drawPile[0]?.id).toBe("red-poda-1")
  })

  it("gives each game its own copy of the default rules", () => {
    const state = started(2, 4)
    expect(state.rules).toEqual(DEFAULT_ROOM_RULES)
    expect(state.rules).not.toBe(DEFAULT_ROOM_RULES)
  })

  it("starts with no empty draws and no end reason", () => {
    const state = started(2, 4)
    expect(state.emptyDraws).toBe(0)
    expect(state.endReason).toBeNull()
  })

  it("keeps all 116 cards", () => {
    expect(cardCount(started(6, 9))).toBe(FULL_DECK_SIZE)
  })

  it("uses the 108-card deck when signature cards are off", () => {
    const result = createGame(
      {
        playerIds: ["a", "b"],
        firstPlayerId: "b",
        rules: { ...DEFAULT_ROOM_RULES, signatureCards: false },
      },
      seededRng(3)
    )
    if (!result.ok) throw new Error(result.error)
    expect(cardCount(result.state)).toBe(CLASSIC_DECK_SIZE)
    expect(result.state.turn).toBe("b")
    expect(result.state.rules.signatureCards).toBe(false)
  })
})

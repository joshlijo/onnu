import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES } from "../src/cards"
import { isRecord } from "../src/json-shape"
import { parseGameState } from "../src/parse-state"
import { toPlayerView } from "../src/player-view"
import { createGame } from "../src/setup"
import { toSpectatorView } from "../src/spectator-view"
import type { GameState } from "../src/state"
import { apply, ok, play } from "./moves-helpers"
import { seededRng } from "./seeded-rng"
import { stateWith, type StateSpec } from "./state-with"

const NONE = { biggestStack: 0, mostDrawn: 0, timesCaught: 0 }
const SPARE = { a: ["red-1-1", "red-2-1"], b: ["blue-3-1", "blue-4-1"] }

function game(a: string[], b: string[], spec: Partial<StateSpec> = {}): GameState {
  return stateWith({
    hands: { a: [...a, ...SPARE.a], b: [...b, ...SPARE.b] },
    top: "red-7-1",
    ...spec,
  })
}

describe("D214 biggest stack dealt", () => {
  it("goes to whoever put the last card on the pile", () => {
    let state = ok(play(game(["red-konjo-1"], ["blue-konjo-1"]), "a", "red-konjo-1"))
    state = ok(play(state, "b", "blue-konjo-1"))
    state = ok(apply(state, { type: "take-stack", playerId: "a" }))
    expect(state.tallies.b?.biggestStack).toBe(4)
    expect(state.tallies.a?.biggestStack).toBe(0)
    expect(state.tallies.a?.mostDrawn).toBe(4)
  })

  it("goes to the bouncer after an Addi venuma", () => {
    let state = ok(play(game(["red-konjo-1"], ["addi-venuma-1"]), "a", "red-konjo-1"))
    state = ok(play(state, "b", "addi-venuma-1", "red"))
    state = ok(apply(state, { type: "take-stack", playerId: "a" }))
    expect(state.tallies.b?.biggestStack).toBe(2)
    expect(state.tallies.a?.biggestStack).toBe(0)
  })

  it("goes to the card's player with stacking off", () => {
    const rules = { stacking: false }
    let state = ok(play(game(["neraiya-1"], [], { rules }), "a", "neraiya-1", "red"))
    state = ok(apply(state, { type: "take", playerId: "b" }))
    expect(state.tallies.a?.biggestStack).toBe(4)
    expect(state.tallies.b?.mostDrawn).toBe(4)
  })

  it("counts the pile a winning card leaves", () => {
    const last = stateWith({ hands: { a: ["red-konjo-1"], b: SPARE.b }, top: "red-7-1" })
    const state = ok(play(last, "a", "red-konjo-1"))
    expect(state.status).toBe("finished")
    expect(state.tallies.a?.biggestStack).toBe(2)
    expect(state.tallies.b?.mostDrawn).toBe(2)
  })
})

describe("D214 most drawn in one hit", () => {
  it("counts a smack, which is not a stack", () => {
    let state = ok(play(game(["addi-venuma-1"], []), "a", "addi-venuma-1", "red"))
    state = ok(apply(state, { type: "take", playerId: "b" }))
    expect(state.tallies.b?.mostDrawn).toBe(1)
    expect(state.tallies.a?.biggestStack).toBe(0)
  })

  it("counts a thrown card as one", () => {
    let state = ok(
      apply(game(["kovam-1"], []), {
        type: "play",
        playerId: "a",
        cardId: "kovam-1",
        colour: "red",
        throwId: "red-1-1",
      })
    )
    state = ok(apply(state, { type: "take", playerId: "b" }))
    expect(state.tallies.b?.mostDrawn).toBe(1)
    expect(state.tallies.a?.biggestStack).toBe(0)
  })

  it("counts an Unmaiya? penalty and credits nobody with a stack", () => {
    let state = ok(play(game(["neraiya-1"], ["unmaiya-1"]), "a", "neraiya-1", "red"))
    state = ok(play(state, "b", "unmaiya-1", "blue"))
    expect(state.tallies.a?.mostDrawn).toBe(4)
    expect(state.tallies.a?.biggestStack).toBe(0)
    expect(state.tallies.b?.biggestStack).toBe(0)
  })

  it("keeps the largest", () => {
    const state = game([], [])
    state.tallies.a = { ...NONE, mostDrawn: 4 }
    expect(ok(apply(state, { type: "draw", playerId: "a" })).tallies.a?.mostDrawn).toBe(4)
  })
})

describe("D214 times caught", () => {
  it("counts Deiiii! against you", () => {
    const two = stateWith({ hands: { a: ["red-1-1", "red-2-1"], b: SPARE.b }, top: "red-7-1" })
    let state = ok(play(two, "a", "red-1-1"))
    state = ok(apply(state, { type: "catch", playerId: "b" }))
    expect(state.tallies.a?.timesCaught).toBe(1)
    expect(state.tallies.a?.mostDrawn).toBe(state.rules.catchPenalty)
    expect(state.tallies.b).toEqual(NONE)
  })
})

describe("D214 the tally in saved games and views", () => {
  const fresh = (): GameState => {
    const created = createGame(
      { playerIds: ["a", "b"], firstPlayerId: "a", rules: DEFAULT_ROOM_RULES },
      seededRng(1)
    )
    if (!created.ok) throw new Error(created.error)
    return created.state
  }

  it("starts at zero for every seat", () => {
    expect(fresh().tallies).toEqual({ a: NONE, b: NONE })
  })

  it("reads a game saved without one as zeros", () => {
    const saved: unknown = JSON.parse(JSON.stringify(fresh()))
    if (!isRecord(saved)) throw new Error("a saved game is an object")
    delete saved.tallies
    expect(parseGameState(saved)?.tallies).toEqual({ a: NONE, b: NONE })
  })

  it("reads back what was saved", () => {
    const state = fresh()
    state.tallies.b = { biggestStack: 8, mostDrawn: 4, timesCaught: 2 }
    expect(parseGameState(JSON.parse(JSON.stringify(state)))?.tallies).toEqual(state.tallies)
  })

  it.each([
    ["a missing seat", { a: NONE }],
    ["an extra seat", { a: NONE, b: NONE, c: NONE }],
    ["a negative number", { a: NONE, b: { ...NONE, mostDrawn: -1 } }],
    ["an extra key", { a: NONE, b: { ...NONE, extra: 1 } }],
    ["no object", null],
  ])("refuses %s", (_label, tallies) => {
    expect(parseGameState({ ...fresh(), tallies })).toBeNull()
  })

  it("is in no view", () => {
    const state = fresh()
    const views = JSON.stringify([toPlayerView(state, "a"), toSpectatorView(state)])
    expect(views).not.toContain("tallies")
    expect(views).not.toContain("biggestStack")
  })

  it("leaves the state a move was applied to unchanged", () => {
    const state = game([], [])
    apply(state, { type: "draw", playerId: "a" })
    expect(state.tallies.a).toEqual(NONE)
  })
})

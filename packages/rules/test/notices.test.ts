import { describe, expect, it } from "vitest"
import type { CardId } from "../src/cards"
import { endWithoutWinner } from "../src/end-without-winner"
import { parseGameState } from "../src/parse-state"
import { toPlayerView } from "../src/player-view"
import { toSpectatorView } from "../src/spectator-view"
import type { GameState, Notice } from "../src/state"
import { apply, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const B_HAND: CardId[] = ["unmaiya-1", "green-1-1", "green-2-1"]

function caught(): GameState {
  const state = stateWith({
    hands: { a: ["red-1-1"], b: B_HAND },
    top: "red-7-1",
    turn: "b",
    onnu: { playerId: "a", called: false },
  })
  return ok(apply(state, { type: "catch", playerId: "b" }))
}

// a plays a Neraiya over red 7, and b answers it with Unmaiya?.
function challenged(aHand: CardId[], bHand: CardId[] = B_HAND): GameState {
  const start = stateWith({ hands: { a: aHand, b: bHand }, top: "red-7-1" })
  const facing = ok(play(start, "a", "neraiya-1", "blue"))
  return ok(play(facing, "b", "unmaiya-1", "red"))
}

const TWO: Notice[] = [
  { playerId: "a", reason: "caught", count: 4 },
  { playerId: "a", reason: "honest-call", count: 8 },
]
const withTwo = (): GameState => ({
  ...stateWith({ hands: { a: ["red-1-1"], b: B_HAND }, top: "red-7-1", turn: "b" }),
  notices: TWO,
})

describe("D198 cards you get when your turn is not next come with a notice", () => {
  it("tells a caught player", () => {
    expect(caught().notices).toEqual([{ playerId: "a", reason: "caught", count: 4 }])
  })

  it("tells the Neraiya player their bluff was caught", () => {
    const state = challenged(["neraiya-1", "red-2-1", "blue-9-1"])
    expect(state.notices).toEqual([{ playerId: "a", reason: "bluff-caught", count: 4 }])
  })

  it("tells a caller the Neraiya was honest", () => {
    const state = challenged(["neraiya-1", "addi-venuma-1", "blue-9-1"])
    expect(state.notices).toEqual([{ playerId: "b", reason: "honest-call", count: 8 }])
  })

  it("gives none when there was nothing to draw", () => {
    const state = stateWith({
      hands: { a: ["red-1-1"], b: B_HAND },
      top: "red-7-1",
      turn: "b",
      onnu: { playerId: "a", called: false },
    })
    const dry = { ...state, drawPile: [], discardPile: state.discardPile.slice(-1) }
    expect(ok(apply(dry, { type: "catch", playerId: "b" })).notices).toEqual([])
  })
})

describe("D198 OK", () => {
  it("clears your first notice only, on anyone's turn", () => {
    const state = ok(apply(withTwo(), { type: "ok", playerId: "a" }))
    expect(state.notices).toEqual(TWO.slice(1))
    expect(state.turn).toBe("b")
  })

  it("is refused with nothing to read", () => {
    expect(apply(withTwo(), { type: "ok", playerId: "b" })).toEqual({
      ok: false,
      error: "no_notice",
    })
  })
})

describe("D199 D209 where notices go", () => {
  it("leaves none after a winning caught bluff", () => {
    const won = challenged(["neraiya-1", "red-2-1", "blue-9-1"], ["unmaiya-1"])
    expect(won.winner).toBe("b")
    expect(won.notices).toEqual([])
  })

  it("leaves none when the game is ended", () => {
    expect(endWithoutWinner(withTwo(), "ended").notices).toEqual([])
  })

  it("shows a notice to its own player and nobody else", () => {
    const state = caught()
    expect(toPlayerView(state, "a")?.notices).toEqual([{ reason: "caught", count: 4 }])
    expect(toPlayerView(state, "b")?.notices).toEqual([])
    expect(toSpectatorView(state)).not.toHaveProperty("notices")
  })

  it("survives a save and a load, and an old save has none", () => {
    expect(parseGameState(JSON.parse(JSON.stringify(withTwo())))).toEqual(withTwo())
    const { notices, ...old } = stateWith({ hands: { a: ["red-1-1"], b: B_HAND }, top: "red-7-1" })
    expect(notices).toEqual([])
    expect(parseGameState(JSON.parse(JSON.stringify(old)))?.notices).toEqual([])
  })

  it.each([
    { name: "an unseated player", notice: { playerId: "z", reason: "caught", count: 4 } },
    { name: "an unknown reason", notice: { playerId: "a", reason: "luck", count: 4 } },
    { name: "no count", notice: { playerId: "a", reason: "caught" } },
  ])("refuses a saved notice with $name", ({ notice }) => {
    expect(parseGameState({ ...withTwo(), notices: [notice] })).toBeNull()
  })
})

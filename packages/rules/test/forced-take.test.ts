import { describe, expect, it } from "vitest"
import { parseGameState } from "../src/parse-state"
import { playableCardIds } from "../src/playable"
import { toPlayerView } from "../src/player-view"
import { toSpectatorView } from "../src/spectator-view"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const HANDS = { a: ["addi-venuma-1", "red-1-1", "red-2-1"], b: ["red-5-1", "blue-3-1"] }

const smacked = () =>
  ok(play(stateWith({ hands: HANDS, top: "red-7-1" }), "a", "addi-venuma-1", "red"))

function hitWithStackingOff(cardId: string, colour?: "red") {
  const state = stateWith({
    hands: { a: [cardId, "red-1-1", "red-2-1"], b: ["blue-3-1", "blue-4-1"] },
    top: "red-7-1",
    rules: { stacking: false },
  })
  return ok(play(state, "a", cardId, colour))
}

describe("D197 forced cards wait for a tap", () => {
  it("holds a smack until the target takes it, then leaves them their turn", () => {
    const state = smacked()
    expect(handOf(state, "b")).toHaveLength(2)
    expect(state.take).toEqual({
      playerId: "b",
      reason: "addi-venuma",
      count: 1,
      held: [],
      keepsTurn: true,
    })
    const taken = ok(apply(state, { type: "take", playerId: "b" }))
    expect(handOf(taken, "b")).toHaveLength(3)
    expect(taken.turn).toBe("b")
    expect(taken.take).toBeNull()
  })

  it("lets nothing else be played or drawn until the take", () => {
    const state = smacked()
    expect(playableCardIds(state, "b")).toEqual([])
    expect(play(state, "b", "red-5-1")).toEqual({ ok: false, error: "must_take" })
    expect(apply(state, { type: "draw", playerId: "b" })).toEqual({
      ok: false,
      error: "must_take",
    })
  })

  it("refuses a second take", () => {
    const taken = ok(apply(smacked(), { type: "take", playerId: "b" }))
    expect(apply(taken, { type: "take", playerId: "b" })).toEqual({
      ok: false,
      error: "nothing_to_take",
    })
  })

  it("refuses a take from anyone but the player whose turn it is", () => {
    expect(apply(smacked(), { type: "take", playerId: "a" })).toEqual({
      ok: false,
      error: "not_your_turn",
    })
  })

  it.each([
    { cardId: "red-konjo-1", reason: "konjo", count: 2 },
    { cardId: "neraiya-1", reason: "neraiya", count: 4 },
  ])("passes the turn after a $reason with stacking off", ({ cardId, reason, count }) => {
    const state = hitWithStackingOff(cardId, cardId === "neraiya-1" ? "red" : undefined)
    expect(state.take).toEqual({ playerId: "b", reason, count, held: [], keepsTurn: false })
    expect(state.turn).toBe("b")
    const taken = ok(apply(state, { type: "take", playerId: "b" }))
    expect(handOf(taken, "b")).toHaveLength(2 + count)
    expect(taken.turn).toBe("a")
  })

  it("clears the take and plays on when both piles are empty", () => {
    const state = smacked()
    const dry = { ...state, drawPile: [], discardPile: state.discardPile.slice(-1) }
    const taken = ok(apply(dry, { type: "take", playerId: "b" }))
    expect(taken.take).toBeNull()
    expect(handOf(taken, "b")).toHaveLength(2)
    expect(taken.status).toBe("playing")
  })
})

describe("D199 a winning card asks for no tap", () => {
  it("puts a winning smack straight into the hand", () => {
    const state = stateWith({
      hands: { a: ["addi-venuma-1"], b: HANDS.b },
      top: "red-7-1",
    })
    const won = ok(play(state, "a", "addi-venuma-1"))
    expect(won.status).toBe("finished")
    expect(won.take).toBeNull()
    expect(handOf(won, "b")).toHaveLength(3)
  })

  it("puts a winning Konjo straight into the hand with stacking off", () => {
    const state = stateWith({
      hands: { a: ["red-konjo-1"], b: HANDS.b },
      top: "red-7-1",
      rules: { stacking: false },
    })
    const won = ok(play(state, "a", "red-konjo-1"))
    expect(won.take).toBeNull()
    expect(handOf(won, "b")).toHaveLength(4)
  })
})

describe("D202 taking and the Onnu! window", () => {
  const twoCardSmack = () =>
    ok(
      play(
        stateWith({ hands: { a: ["addi-venuma-1", "red-1-1"], b: HANDS.b }, top: "red-7-1" }),
        "a",
        "addi-venuma-1",
        "red"
      )
    )

  it("stays open when the taker keeps their turn", () => {
    const taken = ok(apply(twoCardSmack(), { type: "take", playerId: "b" }))
    expect(taken.onnu).toEqual({ playerId: "a", called: false })
    expect(ok(apply(taken, { type: "catch", playerId: "b" })).onnu).toBeNull()
  })

  it("closes when the take ends the turn", () => {
    const state = stateWith({
      hands: { a: ["red-konjo-1", "red-1-1"], b: HANDS.b },
      top: "red-7-1",
      rules: { stacking: false },
    })
    const hit = ok(play(state, "a", "red-konjo-1"))
    expect(hit.onnu).not.toBeNull()
    expect(ok(apply(hit, { type: "take", playerId: "b" })).onnu).toBeNull()
  })
})

describe("D209 the waiting take in views and storage", () => {
  it("is shown to every seat and spectator without the held cards", () => {
    const state = smacked()
    const shown = { playerId: "b", reason: "addi-venuma", count: 1, keepsTurn: true }
    expect(toPlayerView(state, "a")?.take).toEqual(shown)
    expect(toPlayerView(state, "b")?.take).toEqual(shown)
    expect(toSpectatorView(state)?.take).toEqual(shown)
  })

  it("survives a save and a load", () => {
    const state = smacked()
    expect(parseGameState(JSON.parse(JSON.stringify(state)))).toEqual(state)
  })

  it("reads a game saved before takes existed as having none", () => {
    const { take, ...old } = stateWith({ hands: HANDS, top: "red-7-1" })
    expect(take).toBeNull()
    expect(parseGameState(JSON.parse(JSON.stringify(old)))?.take).toBeNull()
  })

  it.each([
    { name: "an unseated player", change: { playerId: "z" } },
    { name: "an unknown reason", change: { reason: "luck" } },
    { name: "a negative count", change: { count: -1 } },
    { name: "a card that is already in a hand", change: { held: [{ id: "red-1-1" }] } },
    { name: "an extra key", change: { extra: true } },
  ])("refuses a saved take with $name", ({ change }) => {
    const state = smacked()
    expect(parseGameState({ ...state, take: { ...state.take, ...change } })).toBeNull()
  })
})

import { DEFAULT_ROOM_RULES, applyMove, buildDeck, type GameState, type Move } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { seededRng, stateWith } from "@onnu/rules/testing"
import { eventFor } from "../src/game-event"

const DECK_IDS = new Set(buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id))
const OTHERS = { b: ["green-1-1", "green-2-1"], c: ["yellow-1-1", "yellow-2-1"] }

function after(state: GameState, move: Move): GameState {
  const result = applyMove(state, move, seededRng(1))
  if (!result.ok) throw new Error(result.error)
  return result.state
}

function eventOf(state: GameState, move: Move) {
  return eventFor(state, after(state, move), move)
}

describe("D41 events", () => {
  it("a played card is on the event with no colour for a coloured card", () => {
    const state = stateWith({ hands: { a: ["red-1-1", "red-2-1"], ...OTHERS }, top: "red-7-1" })
    const event = eventOf(state, { type: "play", playerId: "a", cardId: "red-1-1" })
    expect(event).toEqual({
      kind: "played",
      by: "a",
      card: { id: "red-1-1", kind: "number", colour: "red", value: 1 },
      colour: null,
      called: false,
    })
  })

  it("a played wild carries the chosen colour", () => {
    const state = stateWith({
      hands: { a: ["rainbow-da-1", "red-2-1"], ...OTHERS },
      top: "red-7-1",
    })
    const event = eventOf(state, {
      type: "play",
      playerId: "a",
      cardId: "rainbow-da-1",
      colour: "blue",
    })
    expect(event).toEqual({
      kind: "played",
      by: "a",
      card: { id: "rainbow-da-1", kind: "rainbow-da" },
      colour: "blue",
      called: false,
    })
  })

  it("a call-play's event says it was called", () => {
    const state = stateWith({ hands: { a: ["red-1-1", "red-2-1"], ...OTHERS }, top: "red-7-1" })
    const event = eventOf(state, { type: "play", playerId: "a", cardId: "red-1-1", call: true })
    expect(event).toMatchObject({ kind: "played", by: "a", called: true })
  })

  it("a drew event carries a count and no card", () => {
    const state = stateWith({
      hands: { a: ["red-1-1"], ...OTHERS },
      top: "blue-7-1",
      drawPile: ["green-9-1"],
    })
    const event = eventOf(state, { type: "draw", playerId: "a" })
    expect(event).toEqual({ kind: "drew", by: "a", count: 1 })
    const ids = JSON.stringify(event).match(/[a-z]+(-[a-z0-9]+)+/g) ?? []
    expect(ids.filter((id) => DECK_IDS.has(id))).toEqual([])
  })

  it("a pass is a passed event", () => {
    const state = stateWith({
      hands: { a: ["red-1-1", "blue-1-1"], ...OTHERS },
      top: "blue-7-1",
      drawnCardId: "blue-1-1",
    })
    expect(eventOf(state, { type: "pass", playerId: "a" })).toEqual({ kind: "passed", by: "a" })
  })

  it("a taken stack carries the number of cards drawn", () => {
    const state = stateWith({
      hands: { a: ["red-1-1"], ...OTHERS },
      top: "red-konjo-1",
      stack: { count: 4, from: "c", bounced: false },
    })
    const event = eventOf(state, { type: "take-stack", playerId: "a" })
    expect(event).toEqual({ kind: "took-stack", by: "a", count: 4 })
  })

  it("an Onnu! call names the caller", () => {
    const state = stateWith({
      hands: { a: ["red-1-1", "red-2-1"], b: ["green-1-1"], c: OTHERS.c },
      top: "red-7-1",
      onnu: { playerId: "b", called: false },
    })
    expect(eventOf(state, { type: "call-onnu", playerId: "b" })).toEqual({
      kind: "called-onnu",
      by: "b",
    })
  })

  it("a catch names the catcher, the target and the penalty", () => {
    const state = stateWith({
      hands: { a: ["red-1-1", "red-2-1"], b: ["green-1-1"], c: OTHERS.c },
      top: "red-7-1",
      onnu: { playerId: "b", called: false },
    })
    expect(eventOf(state, { type: "catch", playerId: "c" })).toEqual({
      kind: "caught",
      by: "c",
      target: "b",
      count: DEFAULT_ROOM_RULES.catchPenalty,
    })
  })
})

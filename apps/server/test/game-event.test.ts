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

describe("D155 the challenged event", () => {
  const OTHER = { c: ["yellow-1-1", "yellow-2-1"] }

  function challenge(aHand: string[]) {
    const start = stateWith({
      hands: { a: aHand, b: ["unmaiya-1", "green-1-1"], ...OTHER },
      top: "red-7-1",
    })
    const facing = after(start, {
      type: "play",
      playerId: "a",
      cardId: "neraiya-1",
      colour: "blue",
    })
    const move: Move = { type: "play", playerId: "b", cardId: "unmaiya-1", colour: "green" }
    return { event: eventOf(facing, move), facing }
  }

  it("says bluff, who called, who played the Neraiya, the card, the colour and the 4 drawn", () => {
    const { event } = challenge(["neraiya-1", "red-2-1", "blue-9-1"])
    expect(event).toEqual({
      kind: "challenged",
      by: "b",
      target: "a",
      bluff: true,
      card: { id: "unmaiya-1", kind: "unmaiya" },
      colour: "green",
      count: 4,
      called: false,
    })
  })

  it("says honest, with the caller drawing 8", () => {
    const { event } = challenge(["neraiya-1", "addi-venuma-1", "blue-9-1"])
    expect(event).toMatchObject({
      kind: "challenged",
      by: "b",
      target: "a",
      bluff: false,
      count: 8,
    })
  })

  it("D265 counts the whole stack: 6 on a bluff, 10 when honest", () => {
    for (const [left, bluff, count] of [
      ["red-2-1", true, 6],
      ["yellow-3-1", false, 10],
    ] as const) {
      const hands = {
        a: ["red-konjo-1", "yellow-1-1"],
        b: ["neraiya-1", left],
        c: ["unmaiya-1", "green-1-1"],
      }
      const konjo = after(stateWith({ hands, top: "red-7-1" }), {
        type: "play",
        playerId: "a",
        cardId: "red-konjo-1",
      })
      const facing = after(konjo, {
        type: "play",
        playerId: "b",
        cardId: "neraiya-1",
        colour: "blue",
      })
      const move: Move = { type: "play", playerId: "c", cardId: "unmaiya-1", colour: "green" }
      expect(eventOf(facing, move)).toMatchObject({
        kind: "challenged",
        by: "c",
        target: "b",
        bluff,
        count,
      })
    }
  })

  it("carries no hand, no stored flag and no card id but the public Unmaiya? card", () => {
    for (const aHand of [
      ["neraiya-1", "red-2-1", "blue-9-1"],
      ["neraiya-1", "addi-venuma-1", "blue-9-1"],
    ]) {
      const json = JSON.stringify(challenge(aHand).event)
      expect(json).not.toContain("neraiyaBluff")
      const ids = [...DECK_IDS].filter((id) => json.includes(`"${id}"`))
      expect(ids).toEqual(["unmaiya-1"])
    }
  })
})

describe("A40 Unmaiya? as a last card", () => {
  it("is an ordinary played event, not a challenge, when no stack faced the player", () => {
    const state = stateWith({ hands: { a: ["unmaiya-1"], b: ["green-1-1"] }, top: "red-7-1" })
    const event = eventOf(state, {
      type: "play",
      playerId: "a",
      cardId: "unmaiya-1",
      colour: "blue",
    })
    expect(event).toEqual({
      kind: "played",
      by: "a",
      card: { id: "unmaiya-1", kind: "unmaiya" },
      colour: "blue",
      called: false,
    })
  })
})

describe("A39 the challenged event and a call", () => {
  function challengeWithCall(aHand: string[]) {
    const start = stateWith({
      hands: { a: aHand, b: ["unmaiya-1", "green-1-1"], c: ["yellow-1-1", "yellow-2-1"] },
      top: "red-7-1",
    })
    const facing = after(start, {
      type: "play",
      playerId: "a",
      cardId: "neraiya-1",
      colour: "blue",
    })
    const move: Move = {
      type: "play",
      playerId: "b",
      cardId: "unmaiya-1",
      colour: "red",
      call: true,
    }
    return eventOf(facing, move)
  }

  it("says called when a caught bluff leaves the caller on one called card", () => {
    expect(challengeWithCall(["neraiya-1", "red-2-1", "blue-9-1"])).toMatchObject({
      bluff: true,
      called: true,
    })
  })

  it("says not called when the call falls away on an honest Neraiya", () => {
    expect(challengeWithCall(["neraiya-1", "addi-venuma-1", "blue-9-1"])).toMatchObject({
      bluff: false,
      called: false,
    })
  })
})

describe("D197 the took event", () => {
  it("says who took, why and how many, with no card", () => {
    const start = stateWith({
      hands: { a: ["addi-venuma-1", "red-2-1"], ...OTHERS },
      top: "red-7-1",
    })
    const waiting = after(start, {
      type: "play",
      playerId: "a",
      cardId: "addi-venuma-1",
      colour: "red",
    })
    expect(eventOf(waiting, { type: "take", playerId: "b" })).toEqual({
      kind: "took",
      by: "b",
      reason: "addi-venuma",
      count: 1,
    })
  })
})

describe("D261 the swapped event", () => {
  const HANDS = {
    a: ["swap-1", "red-1-1", "red-2-1"],
    b: ["blue-5-1"],
    c: ["green-3-1", "green-4-1", "green-6-1", "green-7-1"],
  }

  function swapEvent(swapWith: string, call?: true) {
    const state = stateWith({ hands: HANDS, top: "red-9-1" })
    const move: Move = { type: "play", playerId: "a", cardId: "swap-1", colour: "green", swapWith }
    return eventOf(state, call === true ? { ...move, call } : move)
  }

  it("names both players, the card on the pile, the colour and the two new hand sizes", () => {
    expect(swapEvent("c")).toEqual({
      kind: "swapped",
      by: "a",
      target: "c",
      card: { id: "swap-1", kind: "swap" },
      colour: "green",
      byCount: 4,
      targetCount: 2,
      called: false,
    })
  })

  it("says when the swap was called", () => {
    expect(swapEvent("b", true)).toMatchObject({ kind: "swapped", byCount: 1, called: true })
  })

  it("carries no card id but the public swap card", () => {
    const json = JSON.stringify(swapEvent("c"))
    expect([...DECK_IDS].filter((id) => json.includes(`"${id}"`))).toEqual(["swap-1"])
  })

  it("is an ordinary played event for a last card", () => {
    const state = stateWith({ hands: { ...HANDS, a: ["swap-1"] }, top: "red-9-1" })
    const event = eventOf(state, { type: "play", playerId: "a", cardId: "swap-1" })
    expect(event).toMatchObject({ kind: "played", by: "a", card: { id: "swap-1" } })
  })
})

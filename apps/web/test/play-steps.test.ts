import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { needsColour, needsThrow, throwTarget } from "../src/table/play-steps"
import { playerView } from "./frames"

const KOVAM: Card = { id: "kovam-1", kind: "kovam" }
const UNMAIYA: Card = { id: "unmaiya-1", kind: "unmaiya" }
const RED_1: Card = { id: "red-1-1", kind: "number", colour: "red", value: 1 }
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
const holding = (...hand: Card[]) => playerView({ hand })

describe("D208 whether a play asks for a colour", () => {
  it("asks for a wild with other cards left", () => {
    expect(needsColour(KOVAM, holding(KOVAM, RED_1))).toBe(true)
  })

  it("does not ask for a coloured card", () => {
    expect(needsColour(RED_1, holding(RED_1, RED_2))).toBe(false)
  })

  it.each([KOVAM, UNMAIYA])("does not ask for a last $kind", (card) => {
    expect(needsColour(card, holding(card))).toBe(false)
  })

  it("asks for a last Unmaiya? that answers a Neraiya", () => {
    const stack = { count: 4, from: "b", bounced: false }
    expect(needsColour(UNMAIYA, playerView({ hand: [UNMAIYA], stack }))).toBe(true)
  })
})

describe("D204 whether a play throws a card", () => {
  it("throws when a Kovam leaves two or more cards", () => {
    expect(needsThrow(KOVAM, holding(KOVAM, RED_1, RED_2))).toBe(true)
  })

  it("does not when it leaves one or none", () => {
    expect(needsThrow(KOVAM, holding(KOVAM, RED_1))).toBe(false)
    expect(needsThrow(KOVAM, holding(KOVAM))).toBe(false)
  })

  it("does not for any other card", () => {
    expect(needsThrow(UNMAIYA, holding(UNMAIYA, RED_1, RED_2))).toBe(false)
  })
})

describe("D205 who the card is thrown at", () => {
  const players = ["a", "b", "c"].map((id) => ({ id, cardCount: 3 }))

  it("is the next seat in the direction of play", () => {
    expect(throwTarget(playerView({ players }))).toBe("b")
    expect(throwTarget(playerView({ players, direction: -1 }))).toBe("c")
  })
})

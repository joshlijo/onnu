import type { Card } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { anchorSelector, flightsFor } from "../src/table/flights"

const RED_7: Card = { id: "red-7-1", kind: "number", colour: "red", value: 7 }

describe("D100 flights", () => {
  it("a resync starts no flight", () => {
    expect(flightsFor(null, "a")).toEqual([])
  })

  it("an opponent's play flies from their seat to the pile", () => {
    const event: GameEvent = { kind: "played", by: "b", card: RED_7, colour: null }
    expect(flightsFor(event, "a")).toEqual([
      { from: { kind: "seat", playerId: "b" }, to: { kind: "pile" }, card: RED_7, count: 1 },
    ])
  })

  it("my play flies from my hand", () => {
    const event: GameEvent = { kind: "played", by: "a", card: RED_7, colour: null }
    expect(flightsFor(event, "a")).toEqual([
      { from: { kind: "hand" }, to: { kind: "pile" }, card: RED_7, count: 1 },
    ])
  })

  it("a draw of 2 flies two backs to the drawer", () => {
    const event: GameEvent = { kind: "drew", by: "b", count: 2 }
    expect(flightsFor(event, "a")).toEqual([
      { from: { kind: "deck" }, to: { kind: "seat", playerId: "b" }, card: null, count: 2 },
    ])
    expect(flightsFor({ kind: "drew", by: "a", count: 2 }, "a")).toEqual([
      { from: { kind: "deck" }, to: { kind: "hand" }, card: null, count: 2 },
    ])
  })

  it("a spectator sees a draw fly to the seat", () => {
    expect(flightsFor({ kind: "drew", by: "a", count: 1 }, null)).toEqual([
      { from: { kind: "deck" }, to: { kind: "seat", playerId: "a" }, card: null, count: 1 },
    ])
  })

  it("taking a stack of 8 flies eight backs", () => {
    expect(flightsFor({ kind: "took-stack", by: "b", count: 8 }, "a")).toEqual([
      { from: { kind: "deck" }, to: { kind: "seat", playerId: "b" }, card: null, count: 8 },
    ])
  })

  it("a catch flies the penalty to the target", () => {
    expect(flightsFor({ kind: "caught", by: "b", target: "a", count: 2 }, "a")).toEqual([
      { from: { kind: "deck" }, to: { kind: "hand" }, card: null, count: 2 },
    ])
  })

  it("a pass, a call and a deal fly nothing", () => {
    expect(flightsFor({ kind: "passed", by: "b" }, "a")).toEqual([])
    expect(flightsFor({ kind: "called-onnu", by: "b" }, "a")).toEqual([])
    expect(flightsFor({ kind: "dealt", firstPlayerId: "a" }, "a")).toEqual([])
  })

  it("anchors have a selector", () => {
    expect(anchorSelector({ kind: "seat", playerId: "b" })).toBe('[data-anchor="seat:b"]')
    expect(anchorSelector({ kind: "hand" })).toBe('[data-anchor="hand"]')
  })
})

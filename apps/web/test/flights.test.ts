import { NERAIYA_DRAW, UNMAIYA_EXTRA_DRAW, type Card } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import {
  GROUP_SLIDE_MS,
  anchorSelector,
  arrivalMs,
  flightsFor,
  gapMs,
  groupTimes,
  throwerOf,
} from "../src/table/flights"

const RED_7: Card = { id: "red-7-1", kind: "number", colour: "red", value: 7 }

describe("D100 flights", () => {
  it("a resync starts no flight", () => {
    expect(flightsFor(null, "a")).toEqual([])
  })

  it("an opponent's play flies from their seat to the pile", () => {
    const event: GameEvent = { kind: "played", by: "b", card: RED_7, colour: null, called: false }
    expect(flightsFor(event, "a")).toEqual([
      { from: { kind: "seat", playerId: "b" }, to: { kind: "pile" }, card: RED_7, count: 1 },
    ])
  })

  it("my play flies from my hand", () => {
    const event: GameEvent = { kind: "played", by: "a", card: RED_7, colour: null, called: false }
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

describe("D120 group timings", () => {
  it("two cards take 1500 ms", () => {
    expect(arrivalMs(1, 2)).toBe(1500)
  })

  it("the gap shrinks with the count", () => {
    expect(gapMs(2)).toBe(175)
    expect(gapMs(8)).toBe(25)
    expect(gapMs(4)).toBeCloseTo(175 / 3, 6)
  })

  it("a stack of 8 takes the same 1500 ms", () => {
    expect(arrivalMs(7, 8)).toBeCloseTo(1500, 6)
  })

  it("no stack is slower than 1.5 s", () => {
    for (let count = 2; count <= 30; count++) {
      expect(arrivalMs(count - 1, count)).toBeLessThanOrEqual(1500 + 1e-9)
    }
  })

  it("every card turns over at the same moment", () => {
    const turns = [0, 1, 2, 3, 4].map((index) => groupTimes(index, 5).turnAt)
    expect(new Set(turns).size).toBe(1)
  })

  it("cards slide one after another in order", () => {
    const times = [0, 1, 2, 3, 4].map((index) => groupTimes(index, 5))
    times.forEach((time, index) => {
      expect(time.landedAt).toBe(time.slideAt + GROUP_SLIDE_MS)
      if (index > 0) expect(time.slideAt).toBeGreaterThan(times[index - 1]?.slideAt ?? Infinity)
    })
  })

  it("one card keeps the A26 time", () => {
    expect(arrivalMs(0, 1)).toBe(450 + 2 * 100)
  })
})

describe("D155 a challenge flies the card, then the draw", () => {
  const unmaiya: Card = { id: "unmaiya-1", kind: "unmaiya" }
  const challenged = (bluff: boolean, count: number): GameEvent => ({
    kind: "challenged",
    by: "b",
    target: "c",
    bluff,
    card: unmaiya,
    colour: "green",
    count,
    called: false,
  })

  it("on a bluff, the card goes to the pile and the Neraiya player draws", () => {
    expect(flightsFor(challenged(true, NERAIYA_DRAW), "a")).toEqual([
      { from: { kind: "seat", playerId: "b" }, to: { kind: "pile" }, card: unmaiya, count: 1 },
      {
        from: { kind: "deck" },
        to: { kind: "seat", playerId: "c" },
        card: null,
        count: NERAIYA_DRAW,
      },
    ])
  })

  it("on an honest Neraiya, the caller draws, into my hand when I am the caller", () => {
    const count = NERAIYA_DRAW + UNMAIYA_EXTRA_DRAW
    expect(flightsFor(challenged(false, count), "b")).toEqual([
      { from: { kind: "hand" }, to: { kind: "pile" }, card: unmaiya, count: 1 },
      { from: { kind: "deck" }, to: { kind: "hand" }, card: null, count },
    ])
  })

  it("sends no draw flight when nothing was drawn", () => {
    expect(flightsFor(challenged(true, 0), "a")).toHaveLength(1)
  })
})

describe("D197 a forced take", () => {
  it("flies the taken cards from the deck", () => {
    expect(flightsFor({ kind: "took", by: "b", reason: "konjo", count: 2 }, "a")).toEqual([
      { from: { kind: "deck" }, to: { kind: "seat", playerId: "b" }, card: null, count: 2 },
    ])
  })
})

describe("D225 a thrown card", () => {
  const took: GameEvent = { kind: "took", by: "b", reason: "kovam", count: 1 }

  it("flies from the thrower, not the deck", () => {
    expect(flightsFor(took, "a", "c")).toEqual([
      {
        from: { kind: "seat", playerId: "c" },
        to: { kind: "seat", playerId: "b" },
        card: null,
        count: 1,
      },
    ])
  })

  it("flies from my hand when I threw it", () => {
    expect(flightsFor(took, "a", "a")[0]?.from).toEqual({ kind: "hand" })
  })

  it("leaves other takes coming from the deck", () => {
    const konjo: GameEvent = { kind: "took", by: "b", reason: "konjo", count: 2 }
    expect(flightsFor(konjo, "a", "c")[0]?.from).toEqual({ kind: "deck" })
  })
})

describe("D225 who threw it", () => {
  const players = [{ id: "a" }, { id: "b" }, { id: "c" }]

  it("is the seat before the taker in the direction of play", () => {
    expect(throwerOf("b", players, 1)).toBe("a")
    expect(throwerOf("a", players, 1)).toBe("c")
    expect(throwerOf("b", players, -1)).toBe("c")
  })
})

describe("D274 the trade flies", () => {
  const card: Card = { id: "swap-1", kind: "swap" }
  const swapped: GameEvent = {
    kind: "swapped",
    by: "b",
    target: "c",
    card,
    colour: "green",
    byCount: 4,
    targetCount: 2,
    called: false,
  }
  const seat = (playerId: string) => ({ kind: "seat", playerId })
  const hand = { kind: "hand" }

  it.each([
    ["a watcher", "a", seat("b"), seat("c")],
    ["the mover", "b", hand, seat("c")],
    ["the player swapped with", "c", seat("b"), hand],
  ])("for %s, the card goes to the pile and the hands cross", (_who, viewer, by, target) => {
    expect(flightsFor(swapped, viewer)).toEqual([
      { from: by, to: { kind: "pile" }, card, count: 1 },
      { from: by, to: target, card: null, count: 2 },
      { from: target, to: by, card: null, count: 4 },
    ])
  })
})

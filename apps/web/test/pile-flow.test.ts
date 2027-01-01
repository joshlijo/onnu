import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import type { Flight } from "../src/table/flights"
import {
  landPile,
  nextPile,
  startPile,
  type PileFlow,
  type PileFrame,
} from "../src/table/pile-flow"
import { underAngle } from "../src/table/pile-memory"

const red = (value: number): Card => ({
  id: `red-${String(value)}-1`,
  kind: "number",
  colour: "red",
  value,
})
const RED_5 = red(5)
const RED_7 = red(7)
const RAINBOW: Card = { id: "rainbow-da-1", kind: "rainbow-da" }

const flightOf = (card: Card): Flight => ({
  from: { kind: "seat", playerId: "b" },
  to: { kind: "pile" },
  card,
  count: 1,
})
const played = (seq: number, card: Card): PileFrame => ({
  game: 1,
  seq,
  topCard: card,
  flight: flightOf(card),
  hasEvent: true,
})
const silent = (seq: number, card: Card, game = 1): PileFrame => ({
  game,
  seq,
  topCard: card,
  flight: null,
  hasEvent: false,
})

const start = startPile(silent(1, RED_5))
const oneFlying = nextPile(start, played(2, RED_7))
const twoFlying = nextPile(oneFlying, played(3, RAINBOW))

const keys = (flow: PileFlow): number[] => flow.flying.map(({ key }) => key)
const under = (flow: PileFlow): Card[] => flow.under.map(({ card }) => card)

describe("D286 moves that overlap", () => {
  it("keeps the old top until the card lands", () => {
    expect(oneFlying.top.card).toEqual(RED_5)
    expect(keys(oneFlying)).toEqual([2])
    const landed = landPile(oneFlying, 2)
    expect(landed.top.card).toEqual(RED_7)
    expect(under(landed)).toEqual([RED_5])
    expect(landed.flying).toEqual([])
  })

  it("shows two overlapping plays in order", () => {
    expect(twoFlying.top.card).toEqual(RED_5)
    expect(keys(twoFlying)).toEqual([2, 3])
    const first = landPile(twoFlying, 2)
    expect(first.top.card).toEqual(RED_7)
    expect(keys(first)).toEqual([3])
    const second = landPile(first, 3)
    expect(second.top.card).toEqual(RAINBOW)
    expect(under(second)).toEqual([RED_5, RED_7])
  })

  it("lands older cards first when a later one reports first", () => {
    const landed = landPile(twoFlying, 3)
    expect(landed.top.card).toEqual(RAINBOW)
    expect(under(landed)).toEqual([RED_5, RED_7])
    expect(landed.flying).toEqual([])
  })

  it("a card that has already landed changes nothing", () => {
    const landed = landPile(oneFlying, 2)
    expect(landPile(landed, 2)).toBe(landed)
  })

  it("a re-render of the same live frame changes nothing", () => {
    expect(nextPile(oneFlying, played(2, RED_7))).toBe(oneFlying)
  })

  it("a draw leaves a card in the air", () => {
    const draw: PileFrame = { ...silent(3, RED_7), hasEvent: true }
    expect(keys(nextPile(oneFlying, draw))).toEqual([2])
  })

  it("reading a notice leaves a card in the air (D198)", () => {
    expect(keys(nextPile(oneFlying, silent(3, RED_7)))).toEqual([2])
  })

  it.each([
    ["repeats the seq", silent(2, RED_7), RED_7],
    ["brings a new top", silent(5, RAINBOW), RAINBOW],
  ])("a resync that %s shows the newest pile at once", (_name, frame, top) => {
    const flow = nextPile(oneFlying, frame)
    expect(flow.top.card).toEqual(top)
    expect(flow.flying).toEqual([])
  })

  it("a new game starts again", () => {
    const flow = nextPile(landPile(oneFlying, 2), silent(4, RAINBOW, 2))
    expect(flow.top.card).toEqual(RAINBOW)
    expect(flow.under).toEqual([])
    expect(flow.flying).toEqual([])
  })
})

describe("D285 one tilt while in the pile", () => {
  const plays = [6, 7, 8, 9, 1].map(red)
  const piles = plays.reduce<PileFlow[]>(
    (flows, card, index) => {
      const seq = index + 2
      const last = flows.at(-1) ?? start
      return [...flows, landPile(nextPile(last, played(seq, card)), seq)]
    },
    [start]
  )

  it("holds at most three older cards", () => {
    expect(piles.at(-1)?.under).toHaveLength(3)
  })

  it("an older card keeps its tilt as newer cards land", () => {
    const tilts = piles.slice(2, 5).map((flow) => {
      const entry = flow.under.find(({ card }) => card.id === "red-6-1")
      return entry === undefined ? null : underAngle(entry.key, entry.card.id)
    })
    expect(tilts[0]).not.toBeNull()
    expect(new Set(tilts).size).toBe(1)
  })
})

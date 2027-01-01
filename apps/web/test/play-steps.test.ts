import type { Card, PlayerView } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import {
  needsColour,
  needsSwapTarget,
  needsThrow,
  pairWildCount,
  soleSwapTarget,
  swapTargets,
  throwTarget,
} from "../src/table/play-steps"
import { playerView } from "./frames"

const KOVAM: Card = { id: "kovam-1", kind: "kovam" }
const UNMAIYA: Card = { id: "unmaiya-1", kind: "unmaiya" }
const RED_1: Card = { id: "red-1-1", kind: "number", colour: "red", value: 1 }
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
const SWAP: Card = { id: "swap-1", kind: "swap" }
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

describe("D272 whom to swap with", () => {
  const seats = (...ids: string[]) => ids.map((id) => ({ id, cardCount: 3 }))
  const three = (...hand: Card[]) => playerView({ me: "b", hand, players: seats("a", "b", "c") })
  const two = (...hand: Card[]) => playerView({ hand, players: seats("a", "b") })

  it("offers the other players in the order play reaches them (D252)", () => {
    const view = three(SWAP, RED_1)
    expect(swapTargets(view).map((player) => player.id)).toEqual(["c", "a"])
    const back = swapTargets({ ...view, direction: -1 })
    expect(back.map((player) => player.id)).toEqual(["a", "c"])
  })

  it("asks with three or more players, for a swap that trades", () => {
    expect(needsSwapTarget(SWAP, three(SWAP, RED_1))).toBe(true)
    expect(needsSwapTarget(SWAP, two(SWAP, RED_1))).toBe(false)
    expect(needsSwapTarget(SWAP, three(SWAP))).toBe(false)
    expect(needsSwapTarget(KOVAM, three(KOVAM, RED_1))).toBe(false)
  })

  it("names the other player by itself with two players", () => {
    expect(soleSwapTarget(SWAP, two(SWAP, RED_1))).toBe("b")
    expect(soleSwapTarget(SWAP, two(SWAP))).toBeNull()
    expect(soleSwapTarget(SWAP, three(SWAP, RED_1))).toBeNull()
    expect(soleSwapTarget(KOVAM, two(KOVAM, RED_1))).toBeNull()
  })
})

describe("D290 when two Unmaiya? make one a wild", () => {
  const SECOND: Card = { id: "unmaiya-2", kind: "unmaiya" }
  const THIRD: Card = { id: "unmaiya-3", kind: "unmaiya" }
  const pair = (overrides: Partial<PlayerView> = {}) =>
    playerView({
      hand: [UNMAIYA, SECOND, RED_2],
      playableCardIds: [UNMAIYA.id, SECOND.id],
      ...overrides,
    })

  it("counts a pair", () => {
    expect(pairWildCount(pair())).toBe(2)
  })

  it("counts three", () => {
    const hand = [UNMAIYA, SECOND, THIRD, RED_2]
    const playableCardIds = [UNMAIYA.id, SECOND.id, THIRD.id]
    expect(pairWildCount(pair({ hand, playableCardIds }))).toBe(3)
  })

  it("counts a pair made by a draw, when only the drawn one can go", () => {
    const view = pair({ playableCardIds: [SECOND.id], drawnCardId: SECOND.id })
    expect(pairWildCount(view)).toBe(2)
  })

  it("says nothing with one", () => {
    const view = pair({ hand: [UNMAIYA, RED_2], playableCardIds: [UNMAIYA.id] })
    expect(pairWildCount(view)).toBeNull()
  })

  it("says nothing facing a Neraiya, where it is the challenge", () => {
    const stack = { count: 4, from: "b", bounced: false }
    expect(pairWildCount(pair({ stack }))).toBeNull()
  })

  it("says nothing when none can be played, as under a silence", () => {
    expect(pairWildCount(pair({ playableCardIds: [] }))).toBeNull()
  })

  it("says nothing when only another card can be played", () => {
    expect(pairWildCount(pair({ playableCardIds: [RED_2.id] }))).toBeNull()
  })

  it("says nothing on another player's turn", () => {
    expect(pairWildCount(pair({ turn: "b" }))).toBeNull()
  })

  it("says nothing once the game is over", () => {
    expect(pairWildCount(pair({ status: "finished" }))).toBeNull()
  })
})

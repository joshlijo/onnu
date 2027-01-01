import { describe, expect, it } from "vitest"
import { tableActions } from "../src/table/table-actions"
import { playerView } from "./frames"

const STACK = { count: 2, from: "b", bounced: false }

describe("D1 D5 D7 tableActions", () => {
  it("it is my turn only while playing and the turn is mine", () => {
    expect(tableActions(playerView()).myTurn).toBe(true)
    expect(tableActions(playerView({ turn: "b" })).myTurn).toBe(false)
    expect(tableActions(playerView({ status: "finished" })).myTurn).toBe(false)
  })

  it("offers Draw on my turn with no stack and nothing drawn", () => {
    expect(tableActions(playerView()).canDraw).toBe(true)
    expect(tableActions(playerView({ turn: "b" })).canDraw).toBe(false)
  })

  it("offers Take stack, not Draw, when a stack is coming at me", () => {
    const actions = tableActions(playerView({ stack: STACK }))
    expect(actions.canTakeStack).toBe(true)
    expect(actions.canDraw).toBe(false)
    expect(tableActions(playerView()).canTakeStack).toBe(false)
    expect(tableActions(playerView({ stack: STACK, turn: "b" })).canTakeStack).toBe(false)
  })

  it("offers Pass only after a playable draw", () => {
    const drawn = tableActions(playerView({ drawnCardId: "red-5-1" }))
    expect(drawn.canPass).toBe(true)
    expect(drawn.canDraw).toBe(false)
    expect(tableActions(playerView()).canPass).toBe(false)
  })

  it("shows the last-card button to me while my window is open and uncalled", () => {
    expect(
      tableActions(playerView({ onnu: { playerId: "a", called: false } })).showCallLastCard
    ).toBe(true)
    expect(
      tableActions(playerView({ onnu: { playerId: "a", called: true } })).showCallLastCard
    ).toBe(false)
    expect(
      tableActions(playerView({ onnu: { playerId: "b", called: false } })).showCallLastCard
    ).toBe(false)
    expect(tableActions(playerView()).showCallLastCard).toBe(false)
  })

  it("shows the catch button to others while the window is open and uncalled", () => {
    expect(tableActions(playerView({ onnu: { playerId: "b", called: false } })).showCatch).toBe(
      true
    )
    expect(tableActions(playerView({ onnu: { playerId: "b", called: true } })).showCatch).toBe(
      false
    )
    expect(tableActions(playerView({ onnu: { playerId: "a", called: false } })).showCatch).toBe(
      false
    )
    expect(tableActions(playerView()).showCatch).toBe(false)
  })
})

describe("D118 canArmCall", () => {
  const two = [
    { id: "red-1-1", kind: "number", colour: "red", value: 1 },
    { id: "red-2-1", kind: "number", colour: "red", value: 2 },
  ] as const
  const playable = ["red-2-1"]
  it("is true on my turn with exactly two cards and a card I can play", () => {
    expect(tableActions(playerView({ hand: [...two], playableCardIds: playable })).canArmCall).toBe(
      true
    )
  })
  it("is false when neither of my two cards can be played", () => {
    expect(tableActions(playerView({ hand: [...two], playableCardIds: [] })).canArmCall).toBe(false)
  })
  it("is false with one or three cards, or when it is not my turn", () => {
    const [first] = two
    expect(tableActions(playerView({ hand: [first] })).canArmCall).toBe(false)
    const three = [...two, { id: "red-3-1", kind: "number", colour: "red", value: 3 } as const]
    expect(tableActions(playerView({ hand: three })).canArmCall).toBe(false)
    expect(tableActions(playerView({ hand: [...two], turn: "b" })).canArmCall).toBe(false)
  })
})

describe("D273 canArmCall with a swap and one other player", () => {
  const swap = { id: "swap-1", kind: "swap" } as const
  const red = (value: number) =>
    ({ id: `red-${String(value)}-1`, kind: "number", colour: "red", value }) as const
  const hand = [swap, red(1), red(2)]
  const players = (...counts: number[]) =>
    counts.map((cardCount, index) => ({ id: ["a", "b", "c"][index] ?? "", cardCount }))
  const view = playerView({ hand, playableCardIds: [swap.id], players: players(3, 1) })

  it("is true when my swap can be played and they hold one card", () => {
    expect(tableActions(view).canArmCall).toBe(true)
  })

  it.each([
    ["they hold more", { players: players(3, 2) }],
    ["the swap cannot be played", { playableCardIds: ["red-1-1"] }],
    ["the swap is my last card", { hand: [swap] }],
    ["there are three players, who get the list", { players: players(3, 1, 1) }],
    ["it is not my turn", { turn: "b" }],
  ])("is false when %s", (_why, change) => {
    expect(tableActions({ ...view, ...change }).canArmCall).toBe(false)
  })
})

describe("D197 canTake", () => {
  const take = { playerId: "a", reason: "konjo", count: 2, keepsTurn: false } as const

  it("is true when cards wait for me, and nothing can be drawn", () => {
    const actions = tableActions(playerView({ take }))
    expect(actions.canTake).toBe(true)
    expect(actions.canDraw).toBe(false)
  })

  it("is false when they wait for someone else, or the game is over", () => {
    expect(tableActions(playerView({ turn: "b", take: { ...take, playerId: "b" } })).canTake).toBe(
      false
    )
    expect(tableActions(playerView({ take, status: "finished" })).canTake).toBe(false)
  })
})

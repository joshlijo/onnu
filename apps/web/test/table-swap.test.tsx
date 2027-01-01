import { fireEvent, render, screen, within } from "@testing-library/react"
import type { Card, PlayerView } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { handCard, RED_7, tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const SWAP: Card = { id: "swap-1", kind: "swap" }
const RED_1: Card = { id: "red-1-1", kind: "number", colour: "red", value: 1 }

// Me holding `hand`, then the other players' card counts in seat order.
function table(hand: Card[], counts: { b: number; c?: number }): PlayerView {
  const others = Object.entries(counts).map(([id, cardCount]) => ({ id, cardCount }))
  return playerView({
    hand,
    playableCardIds: hand.map((card) => card.id),
    players: [{ id: "a", cardCount: hand.length }, ...others],
  })
}

function show(view: PlayerView) {
  const sent: ClientFrame[] = []
  const screenOf = (seq: number, shown: PlayerView) =>
    tableOf(stateFrame(seq, shown), (frame) => sent.push(frame))
  const { rerender } = render(screenOf(1, view))
  return {
    sent,
    next: (changed: PlayerView) => {
      rerender(screenOf(2, changed))
    },
  }
}

function playSwap() {
  fireEvent.click(handCard(SWAP.id))
  fireEvent.click(screen.getByTestId("colour-green"))
}

const picker = () => screen.queryByTestId("swap-picker")
const pick = (playerId: string) => {
  fireEvent.click(screen.getByTestId(`swap-with-${playerId}`))
}
const swapMove = (swapWith: string) => ({
  type: "play",
  cardId: SWAP.id,
  colour: "green",
  swapWith,
})
const HAND = [SWAP, RED_1, RED_7]

describe("D272 D273 playing the swap card", () => {
  it("asks the colour, then lists the other players in clockwise order", () => {
    const { sent, next } = show(table(HAND, { b: 3, c: 4 }))
    playSwap()
    const labels = () =>
      within(screen.getByRole("dialog", { name: WORDS.swapHeading }))
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label") ?? button.textContent)
    expect(labels()).toEqual(["Player B, 3 cards", "Player C, 4 cards", WORDS.cancel])
    next({ ...table(HAND, { b: 3, c: 1 }), direction: -1 })
    expect(labels()).toEqual([
      "Player C, 1 card",
      "Player B, 3 cards",
      WORDS.callLastCard,
      WORDS.cancel,
    ])
    expect(sent).toEqual([])
  })

  it("sends the colour and the player tapped", () => {
    const { sent } = show(table(HAND, { b: 3, c: 4 }))
    playSwap()
    pick("c")
    expect(sent).toEqual([{ type: "move", move: swapMove("c") }])
    expect(picker()).toBeNull()
  })

  it("takes back the whole play on Cancel", () => {
    const { sent } = show(table(HAND, { b: 3, c: 4 }))
    playSwap()
    fireEvent.click(screen.getByTestId("swap-cancel"))
    expect(picker()).toBeNull()
    expect(sent).toEqual([])
    expect(handCard(SWAP.id).hasAttribute("disabled")).toBe(false)
  })

  it("closes if the turn is no longer mine", () => {
    const view = table(HAND, { b: 3, c: 4 })
    const { next } = show(view)
    playSwap()
    next({ ...view, turn: "b", playableCardIds: [] })
    expect(picker()).toBeNull()
  })

  it("trades at once with two players, naming the other player", () => {
    const { sent } = show(table(HAND, { b: 3 }))
    playSwap()
    expect(picker()).toBeNull()
    expect(sent).toEqual([{ type: "move", move: swapMove("b") }])
  })

  it("asks nothing for a last-card swap", () => {
    const { sent } = show(table([SWAP], { b: 3, c: 4 }))
    fireEvent.click(handCard(SWAP.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: SWAP.id } }])
  })
})

describe("D273 the call in the list", () => {
  it("shows only when another player holds one card", () => {
    const { next } = show(table(HAND, { b: 3, c: 4 }))
    playSwap()
    expect(screen.queryByTestId("swap-call")).toBeNull()
    next(table(HAND, { b: 1, c: 4 }))
    expect(screen.getByTestId("swap-call").textContent).toBe(WORDS.callLastCard)
  })

  it("goes out only with a one-card pick", () => {
    const { sent } = show(table(HAND, { b: 1, c: 5 }))
    for (const target of ["b", "c"]) {
      playSwap()
      fireEvent.click(screen.getByTestId("swap-call"))
      pick(target)
    }
    expect(sent).toEqual([
      { type: "move", move: { ...swapMove("b"), call: true } },
      { type: "move", move: swapMove("c") },
    ])
  })

  it("starts as the action bar's toggle was left, and can be turned off", () => {
    const { sent } = show(table([SWAP, RED_1], { b: 1, c: 5 }))
    fireEvent.click(screen.getByTestId("arm-call"))
    playSwap()
    expect(screen.getByTestId("swap-call").getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(screen.getByTestId("swap-call"))
    pick("b")
    expect(sent).toEqual([{ type: "move", move: swapMove("b") }])
  })
})

describe("D273 a list left open while the counts change", () => {
  it("drops the call when the one-card player is caught", () => {
    const { sent, next } = show(table(HAND, { b: 1, c: 5 }))
    playSwap()
    fireEvent.click(screen.getByTestId("swap-call"))
    next(table(HAND, { b: 5, c: 5 }))
    expect(screen.queryByTestId("swap-call")).toBeNull()
    pick("b")
    expect(sent).toEqual([{ type: "move", move: swapMove("b") }])
  })
})

describe("D118 D273 the action bar's call with a swap", () => {
  const arm = () => {
    fireEvent.click(screen.getByTestId("arm-call"))
  }

  it("drops an armed call on a swap into a bigger hand", () => {
    const { sent } = show(table([SWAP, RED_1], { b: 3, c: 4 }))
    arm()
    playSwap()
    pick("b")
    expect(sent).toEqual([{ type: "move", move: swapMove("b") }])
  })

  it("shows with two players when the other holds one card, and rides on the swap", () => {
    const { sent } = show(table(HAND, { b: 1 }))
    arm()
    playSwap()
    expect(sent).toEqual([{ type: "move", move: { ...swapMove("b"), call: true } }])
  })

  it("carries over to a Kovam's throw that leaves me on one card", () => {
    const kovam: Card = { id: "kovam-1", kind: "kovam" }
    const { sent } = show(table([SWAP, kovam, RED_1], { b: 1 }))
    arm()
    fireEvent.click(handCard(kovam.id))
    fireEvent.click(screen.getByTestId("colour-green"))
    expect(screen.getByTestId("throw-call").getAttribute("aria-pressed")).toBe("true")
    const thrower = within(screen.getByTestId("throw-picker"))
    fireEvent.click(thrower.getByRole("button", { name: "Red 1" }))
    fireEvent.click(screen.getByTestId("throw-confirm"))
    const move = { type: "play", cardId: kovam.id, colour: "green", throwId: RED_1.id, call: true }
    expect(sent).toEqual([{ type: "move", move }])
  })

  it("does not ride on another card that leaves me with more than one", () => {
    const { sent } = show(table(HAND, { b: 1 }))
    arm()
    fireEvent.click(handCard(RED_1.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: RED_1.id } }])
  })
})

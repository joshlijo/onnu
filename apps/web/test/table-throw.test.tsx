import { fireEvent, render, screen, within } from "@testing-library/react"
import type { Card, PlayerView } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { handCard, myHand, RED_7, tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const KOVAM: Card = { id: "kovam-1", kind: "kovam" }
const RED_1: Card = { id: "red-1-1", kind: "number", colour: "red", value: 1 }
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }

const holding = (...hand: Card[]) =>
  playerView({ ...myHand, hand, playableCardIds: hand.map((card) => card.id) })

function show(view: PlayerView) {
  const sent: ClientFrame[] = []
  const table = render(tableOf(stateFrame(1, view), (frame) => sent.push(frame)))
  const next = (changed: PlayerView) => {
    table.rerender(tableOf(stateFrame(2, changed), (frame) => sent.push(frame)))
  }
  return { sent, next }
}

function playKovam() {
  fireEvent.click(handCard(KOVAM.id))
  fireEvent.click(screen.getByTestId("colour-red"))
}

function choose(label: string) {
  fireEvent.click(within(screen.getByTestId("throw-picker")).getByRole("button", { name: label }))
}

const confirm = () => screen.getByTestId("throw-confirm")

describe("D206 picking the card to throw", () => {
  it("offers every other card after the colour, naming who it goes to", () => {
    const { sent } = show(holding(KOVAM, RED_1, RED_2, RED_7))
    playKovam()
    const picker = screen.getByRole("dialog", { name: "Throw a card at Player B" })
    expect(
      within(picker)
        .getAllByRole("img")
        .map((card) => card.getAttribute("aria-label"))
    ).toEqual(["Red 1", "Red 2", "Red 7"])
    expect(sent).toEqual([])
  })

  it("throws the card tapped last", () => {
    const { sent } = show(holding(KOVAM, RED_1, RED_2, RED_7))
    playKovam()
    expect(confirm().hasAttribute("disabled")).toBe(true)
    choose("Red 1")
    choose("Red 2")
    fireEvent.click(confirm())
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: KOVAM.id, colour: "red", throwId: RED_2.id } },
    ])
    expect(screen.queryByTestId("throw-picker")).toBeNull()
  })

  it("takes the whole play back on Cancel", () => {
    const { sent } = show(holding(KOVAM, RED_1, RED_2))
    playKovam()
    fireEvent.click(screen.getByTestId("throw-cancel"))
    expect(screen.queryByTestId("throw-picker")).toBeNull()
    expect(sent).toEqual([])
    expect(handCard(KOVAM.id).hasAttribute("disabled")).toBe(false)
  })

  it("offers the call when the throw leaves one card", () => {
    const { sent } = show(holding(KOVAM, RED_1, RED_2))
    playKovam()
    const toggle = screen.getByTestId("throw-call")
    expect(toggle.textContent).toBe(WORDS.callLastCard)
    fireEvent.click(toggle)
    choose("Red 1")
    fireEvent.click(confirm())
    expect(sent).toEqual([
      {
        type: "move",
        move: { type: "play", cardId: KOVAM.id, colour: "red", throwId: RED_1.id, call: true },
      },
    ])
  })

  it("offers no call with more cards than that", () => {
    show(holding(KOVAM, RED_1, RED_2, RED_7))
    playKovam()
    expect(screen.queryByTestId("throw-call")).toBeNull()
  })

  it("is skipped with nothing to spare", () => {
    const { sent } = show(holding(KOVAM, RED_1))
    playKovam()
    expect(screen.queryByTestId("throw-picker")).toBeNull()
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: KOVAM.id, colour: "red" } },
    ])
  })

  it("closes if the turn is no longer mine", () => {
    const { next } = show(holding(KOVAM, RED_1, RED_2))
    playKovam()
    next(playerView({ ...holding(KOVAM, RED_1, RED_2), turn: "b", playableCardIds: [] }))
    expect(screen.queryByTestId("throw-picker")).toBeNull()
  })
})

describe("D208 a wild that wins", () => {
  it("goes straight down with no colour asked", () => {
    const { sent } = show(holding(KOVAM))
    fireEvent.click(handCard(KOVAM.id))
    expect(screen.queryByTestId("colour-picker")).toBeNull()
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: KOVAM.id } }])
  })
})

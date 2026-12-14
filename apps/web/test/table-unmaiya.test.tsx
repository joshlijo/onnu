import { fireEvent, render, screen } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import type { ClientFrame, StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { handCard, tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const UNMAIYA: Card = { id: "unmaiya-1", kind: "unmaiya" }
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
const NERAIYA: Card = { id: "neraiya-1", kind: "neraiya" }
const SEATS = [
  { id: "a", cardCount: 2 },
  { id: "b", cardCount: 3 },
  { id: "c", cardCount: 4 },
]

function facingFreshNeraiya(): StateFrame {
  return stateFrame(
    1,
    playerView({
      hand: [UNMAIYA, RED_2],
      playableCardIds: [UNMAIYA.id],
      players: SEATS,
      topCard: NERAIYA,
      stack: { count: 4, from: "c", bounced: false },
    })
  )
}

function renderTable(state: StateFrame): ClientFrame[] {
  const sent: ClientFrame[] = []
  render(tableOf(state, (frame) => sent.push(frame)))
  return sent
}

describe("D151 Unmaiya? on the table", () => {
  it("is playable against a fresh Neraiya and opens the colour picker like any wild", () => {
    const sent = renderTable(facingFreshNeraiya())
    fireEvent.click(handCard(UNMAIYA.id))
    expect(sent).toEqual([])
    expect(screen.getByTestId("colour-picker")).not.toBeNull()
    fireEvent.click(screen.getByTestId("colour-green"))
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: UNMAIYA.id, colour: "green" } },
    ])
  })

  it("lies dimmed and cannot be tapped when no fresh Neraiya faces me", () => {
    const view = playerView({
      hand: [UNMAIYA, RED_2],
      playableCardIds: [RED_2.id],
      players: SEATS,
    })
    const sent = renderTable(stateFrame(1, view))
    const card = handCard(UNMAIYA.id)
    expect(card.hasAttribute("disabled")).toBe(true)
    fireEvent.click(card)
    expect(sent).toEqual([])
    expect(screen.queryByTestId("colour-picker")).toBeNull()
  })

  it("shows the challenge on the last-move line through the words file", () => {
    const state: StateFrame = {
      ...stateFrame(2, playerView({ hand: [RED_2], players: SEATS, turn: "b" })),
      event: {
        kind: "challenged",
        by: "c",
        target: "b",
        bluff: true,
        card: UNMAIYA,
        colour: "green",
        count: 4,
        called: false,
      },
    }
    renderTable(state)
    const line = screen.getByTestId("last-move").textContent
    expect(line).toContain(WORDS.unmaiyaName)
    expect(line).toContain(WORDS.unmaiyaBluff)
  })
})

describe("A59 the colour picker", () => {
  it("closes when the turn goes while it is open", () => {
    const { rerender } = render(tableOf(facingFreshNeraiya()))
    fireEvent.click(handCard(UNMAIYA.id))
    expect(screen.queryByTestId("colour-picker")).not.toBeNull()
    const gone = playerView({ hand: [UNMAIYA, RED_2], players: SEATS, turn: "b" })
    rerender(tableOf(stateFrame(2, gone)))
    expect(screen.queryByTestId("colour-picker")).toBeNull()
  })
})

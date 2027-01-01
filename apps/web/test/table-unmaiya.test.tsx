import { fireEvent, render, screen } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import type { ClientFrame, StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { SeatControls } from "../src/table/seat-controls"
import { alreadyDealt } from "./dealt"
import { playerView, roomFrame, stateFrame } from "./frames"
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

function facingNeraiya(count = 4, hand: Card[] = [UNMAIYA, RED_2]): StateFrame {
  return stateFrame(
    1,
    playerView({
      hand,
      playableCardIds: [UNMAIYA.id],
      players: SEATS,
      topCard: NERAIYA,
      stack: { count, from: "c", bounced: false },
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
    const sent = renderTable(facingNeraiya())
    fireEvent.click(handCard(UNMAIYA.id))
    expect(sent).toEqual([])
    expect(screen.getByTestId("colour-picker")).not.toBeNull()
    fireEvent.click(screen.getByTestId("colour-green"))
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: UNMAIYA.id, colour: "green" } },
    ])
  })

  it("D263 asks for a colour on a bigger stack, even as my last card", () => {
    const sent = renderTable(facingNeraiya(10, [UNMAIYA]))
    fireEvent.click(handCard(UNMAIYA.id))
    expect(sent).toEqual([])
    expect(screen.getByTestId("colour-picker")).not.toBeNull()
  })

  it("lies dimmed and cannot be tapped when it is not playable", () => {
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
    const { rerender } = render(tableOf(facingNeraiya()))
    fireEvent.click(handCard(UNMAIYA.id))
    expect(screen.queryByTestId("colour-picker")).not.toBeNull()
    const gone = playerView({ hand: [UNMAIYA, RED_2], players: SEATS, turn: "b" })
    rerender(tableOf(stateFrame(2, gone)))
    expect(screen.queryByTestId("colour-picker")).toBeNull()
  })
})

describe("D289 the line that explains a pair", () => {
  const SECOND: Card = { id: "unmaiya-2", kind: "unmaiya" }
  const NOBODY: ReadonlySet<string> = new Set()
  const hand = [UNMAIYA, SECOND, RED_2]
  const view = playerView({ hand, playableCardIds: [UNMAIYA.id, SECOND.id], players: SEATS })
  const seat = (arriving: ReadonlySet<string>, dealing: boolean) => (
    <SeatControls
      room={roomFrame({ phase: "playing" })}
      view={view}
      send={() => undefined}
      pending={false}
      dealing={dealing}
      arriving={arriving}
      crying={NOBODY}
    />
  )

  it("says how many I hold", () => {
    renderTable(stateFrame(1, view))
    expect(screen.getByTestId("pair-wild").textContent).toBe("2 Unmaiya?: play one as a wild")
  })

  it("is not there when I face a Neraiya", () => {
    renderTable(facingNeraiya(4, hand))
    expect(screen.queryByTestId("pair-wild")).toBeNull()
  })

  it("waits for the drawn card to land", () => {
    const { rerender } = render(seat(new Set([SECOND.id]), false))
    expect(screen.queryByTestId("pair-wild")).toBeNull()
    rerender(seat(NOBODY, false))
    expect(screen.queryByTestId("pair-wild")).not.toBeNull()
  })

  it("waits for the deal", () => {
    const { rerender } = render(seat(NOBODY, true))
    expect(screen.queryByTestId("pair-wild")).toBeNull()
    rerender(seat(NOBODY, false))
    expect(screen.queryByTestId("pair-wild")).not.toBeNull()
  })
})

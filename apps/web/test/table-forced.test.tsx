import { fireEvent, render, screen } from "@testing-library/react"
import type { TakeView } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { alreadyDealt } from "./dealt"
import { playerView, spectatorFrame, spectatorView, stateFrame } from "./frames"
import { handCard, myHand, RED_7, tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const MINE: TakeView = { playerId: "a", reason: "addi-venuma", count: 1, keepsTurn: true }
const THEIRS: TakeView = { playerId: "b", reason: "konjo", count: 2, keepsTurn: false }

const waitingOnMe = () => playerView({ ...myHand, playableCardIds: [], take: MINE })
const waitingOnB = () => playerView({ ...myHand, playableCardIds: [], turn: "b", take: THEIRS })

function show(view = waitingOnMe()) {
  const sent: ClientFrame[] = []
  render(tableOf(stateFrame(1, view), (frame) => sent.push(frame)))
  return sent
}

function chips(): (string | null)[] {
  return screen.queryAllByTestId("status-chip").map((chip) => chip.textContent)
}

describe("D197 cards waiting for me", () => {
  it("says what hit me and how many", () => {
    show()
    expect(screen.getByTestId("forced-pill").textContent).toBe("Addi venuma! Take 1 card")
  })

  it("counts more than one card", () => {
    show(playerView({ ...waitingOnMe(), take: { ...MINE, reason: "neraiya", count: 4 } }))
    expect(screen.getByTestId("forced-pill").textContent).toBe("Neraiya! Take 4 cards")
  })

  // The frame has no event, as after a reload: the view alone is enough.
  it("takes them with one tap where Draw was", () => {
    const sent = show()
    expect(screen.queryByTestId("draw")).toBeNull()
    expect(screen.getByTestId("take").textContent).toBe("Take 1")
    fireEvent.click(screen.getByTestId("take"))
    expect(sent).toEqual([{ type: "move", move: { type: "take" } }])
  })

  it("lets no card be played meanwhile", () => {
    show()
    expect(handCard(RED_7.id).hasAttribute("disabled")).toBe(true)
  })

  it("does not tell me that I have to take", () => {
    show()
    expect(chips()).toEqual([])
  })
})

describe("D200 cards waiting for someone else", () => {
  it("shows who has to take and how many", () => {
    show(waitingOnB())
    expect(chips()).toEqual(["Player B has to take 2"])
    expect(screen.queryByTestId("forced-pill")).toBeNull()
    expect(screen.queryByTestId("take")).toBeNull()
    expect(screen.getByTestId("draw")).not.toBeNull()
  })

  it("shows a spectator too", () => {
    render(tableOf(spectatorFrame(1, spectatorView({ turn: "b", take: THEIRS }))))
    expect(chips()).toEqual(["Player B has to take 2"])
  })
})

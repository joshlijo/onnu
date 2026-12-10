import { fireEvent, render, screen } from "@testing-library/react"
import type { NoticeView } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { myHand, tableOf } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

// The frame has no event, as after being away: the view alone is enough.
function show(notices: NoticeView[]) {
  const sent: ClientFrame[] = []
  const view = playerView({ ...myHand, notices })
  render(tableOf(stateFrame(1, view), (frame) => sent.push(frame)))
  return sent
}

describe("D198 the OK notice", () => {
  it.each([
    { reason: "caught", count: 4, heading: "You got caught!", line: "You picked up 4 cards" },
    {
      reason: "bluff-caught",
      count: 4,
      heading: "Your bluff was caught!",
      line: "You picked up 4 cards",
    },
    {
      reason: "honest-call",
      count: 8,
      heading: "It wasn't a bluff!",
      line: "You picked up 8 cards",
    },
    { reason: "caught", count: 1, heading: "You got caught!", line: "You picked up 1 card" },
  ] as const)("says why and how many: $reason, $count", ({ reason, count, heading, line }) => {
    show([{ reason, count }])
    expect(screen.getByRole("dialog", { name: heading }).textContent).toContain(line)
  })

  it("sends OK", () => {
    const sent = show([{ reason: "caught", count: 4 }])
    fireEvent.click(screen.getByTestId("notice-ok"))
    expect(sent).toEqual([{ type: "move", move: { type: "ok" } }])
  })

  it("shows one at a time, the oldest first", () => {
    show([
      { reason: "caught", count: 4 },
      { reason: "honest-call", count: 8 },
    ])
    expect(screen.getAllByTestId("notice")).toHaveLength(1)
    expect(screen.getByTestId("notice").textContent).toContain("You got caught!")
  })

  it("is not there with nothing to read", () => {
    show([])
    expect(screen.queryByTestId("notice")).toBeNull()
  })
})

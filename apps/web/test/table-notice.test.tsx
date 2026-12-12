import { act, fireEvent, render, screen } from "@testing-library/react"
import type { NoticeView } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { arrivalMs } from "../src/table/flights"
import { myHand, RAINBOW, RED_7, handCard, tableOf } from "./table-fixtures"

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

describe("D224 the notice waits for its cards", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("opens once the cards have landed, and locks the hand meanwhile", () => {
    vi.useFakeTimers()
    const before = playerView({ ...myHand, hand: [RED_7] })
    const { rerender } = render(tableOf(stateFrame(1, before)))
    const after = playerView({
      ...myHand,
      hand: [RED_7, RAINBOW],
      notices: [{ reason: "caught", count: 1 }],
    })
    const caught = { kind: "caught", by: "b", target: "a", count: 1 } as const
    rerender(tableOf({ ...stateFrame(2, after), event: caught }))
    expect(screen.queryByTestId("notice")).toBeNull()
    expect(handCard(RED_7.id).hasAttribute("disabled")).toBe(true)
    act(() => {
      vi.advanceTimersByTime(arrivalMs(0, 1))
    })
    expect(screen.getByTestId("notice")).not.toBeNull()
  })
})

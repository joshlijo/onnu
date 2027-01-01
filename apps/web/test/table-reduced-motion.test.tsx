import { act, render, screen, within } from "@testing-library/react"
import type { Card, PlayerView } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SCENE_WAIT_MS } from "../src/places/use-scene-ready"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { myHand, RED_7, tableOf as table } from "./table-fixtures"

// motion reads the preference once and keeps it, so the preference is faked at the hook.
vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, useReducedMotion: () => true }
})

const RED_5: Card = { id: "red-5-1", kind: "number", colour: "red", value: 5 }
const RED_6: Card = { id: "red-6-1", kind: "number", colour: "red", value: 6 }

function topOf(card: Card): PlayerView {
  return playerView({ ...myHand, topCard: card })
}

describe("D98 reduce motion", () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it("still deals", () => {
    vi.useFakeTimers()
    render(table(stateFrame(1, myHand)))
    act(() => {
      vi.advanceTimersByTime(SCENE_WAIT_MS)
    })
    vi.useRealTimers()
    expect(screen.getByTestId("table").getAttribute("data-dealing")).toBe("true")
    expect(screen.queryByTestId("deal-layer")).not.toBeNull()
  })

  it("nothing flies and the new top shows at once", () => {
    alreadyDealt()
    const played: StateFrame = {
      ...stateFrame(2, topOf(RED_7)),
      event: { kind: "played", by: "b", card: RED_7, colour: null, called: false },
    }
    const { rerender } = render(table(stateFrame(1, topOf(RED_5))))
    rerender(table(played))
    expect(screen.queryByTestId("flight")).toBeNull()
    expect(within(screen.getByTestId("top-card")).getByRole("img").getAttribute("aria-label")).toBe(
      "Red 7"
    )
  })

  it("new cards show at once", () => {
    alreadyDealt()
    const drawn: StateFrame = {
      ...stateFrame(
        2,
        playerView({ ...myHand, hand: [RED_7, RED_5], playableCardIds: [RED_7.id, RED_5.id] })
      ),
      event: { kind: "drew", by: "a", count: 1 },
    }
    const { rerender } = render(table(stateFrame(1, myHand)))
    rerender(table(drawn))
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })

  it("a multi-card draw shows at once", () => {
    alreadyDealt()
    const drawn: StateFrame = {
      ...stateFrame(
        2,
        playerView({
          ...myHand,
          hand: [RED_7, RED_5, RED_6],
          playableCardIds: [RED_7.id, RED_5.id, RED_6.id],
        })
      ),
      event: { kind: "drew", by: "a", count: 2 },
    }
    const { rerender } = render(table(stateFrame(1, myHand)))
    rerender(table(drawn))
    expect(screen.queryByTestId("flight")).toBeNull()
    expect(document.querySelectorAll(".hand-card.arriving")).toHaveLength(0)
  })
})

import { act, fireEvent, render, screen } from "@testing-library/react"
import type { ClientFrame, StateFrame } from "@onnu/protocol"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SCENE_WAIT_MS } from "../src/places/use-scene-ready"
import { dealDurationMs, dealLandedMs } from "../src/table/deal-order"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { handCard, myHand, RED_7, tableOf as table } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

describe("D102 the deal", () => {
  // One act per step: the deal's own timers start only once the wait has been rendered.
  function wait(ms: number): void {
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  }

  function dealing(): string | null {
    return screen.getByTestId("table").getAttribute("data-dealing")
  }

  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("a new game deals", () => {
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBe("true")
  })

  it("a dealt game is not dealt again", () => {
    alreadyDealt()
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBeNull()
  })

  it("a rematch is a new game and deals", () => {
    alreadyDealt(1)
    const second: StateFrame = { ...stateFrame(9, myHand), game: 2 }
    render(table(second))
    expect(dealing()).toBe("true")
  })

  it("a finished game does not deal", () => {
    render(table(stateFrame(1, playerView({ ...myHand, status: "finished" }))))
    expect(dealing()).toBeNull()
  })

  it("a resync of the same state does not end or restart the deal", () => {
    const { rerender } = render(table(stateFrame(4, myHand)))
    rerender(table(stateFrame(4, myHand)))
    expect(dealing()).toBe("true")
  })

  it("a tap during the deal skips and sends nothing", () => {
    const sent: ClientFrame[] = []
    render(table(stateFrame(1, myHand), (frame) => sent.push(frame)))
    // One tap: the hand is hidden during the deal, so the press lands on the table.
    fireEvent.pointerDown(screen.getByTestId("table"))
    expect(dealing()).toBeNull()
    expect(sent).toEqual([])
  })

  it("the hand cannot be played while dealing", () => {
    const sent: ClientFrame[] = []
    render(table(stateFrame(1, myHand), (frame) => sent.push(frame)))
    fireEvent.click(handCard(RED_7.id))
    fireEvent.click(screen.getByTestId("draw"))
    expect(sent).toEqual([])
  })

  it("a newer state ends the deal", () => {
    const { rerender } = render(table(stateFrame(1, myHand)))
    expect(dealing()).toBe("true")
    rerender(table(stateFrame(2, myHand)))
    expect(dealing()).toBeNull()
  })

  it("the deal ends on its own", () => {
    vi.useFakeTimers()
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBe("true")
    wait(SCENE_WAIT_MS)
    wait(dealDurationMs(9))
    expect(dealing()).toBeNull()
  })

  it("a tap that skips the deal does not also play the card under the finger", () => {
    const sent: ClientFrame[] = []
    render(table(stateFrame(1, myHand), (frame) => sent.push(frame)))
    fireEvent.pointerDown(screen.getByTestId("table"))
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toEqual([])
    // The next press is a new tap and plays as usual.
    fireEvent.pointerDown(handCard(RED_7.id))
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toHaveLength(1)
  })

  it("your hand shows at the turn-over, before the deal ends", () => {
    vi.useFakeTimers()
    render(table(stateFrame(1, myHand)))
    const shown = (): string | null => screen.getByTestId("table").getAttribute("data-hand-shown")
    expect(shown()).toBeNull()
    wait(SCENE_WAIT_MS)
    wait(dealLandedMs(9))
    expect(shown()).toBe("true")
    expect(dealing()).toBe("true")
  })

  it("a throwing storage still deals", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBe("true")
  })
})

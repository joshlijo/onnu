import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { errorText } from "../src/room/error-text"
import { INITIAL_MODEL, type RoomModel } from "../src/room/room-model"
import { RoomScreen } from "../src/screens/room-screen"
import { Toast, TOAST_MS } from "../src/ui/toast"
import { ME_A, errorFrame, roomFrame, stateFrame } from "./frames"

const CALLED = "onnu_already_called"

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe("D300 a message goes by itself", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("stays for its time, then goes with no new frame", () => {
    render(<Toast error={errorFrame(CALLED)} />)
    wait(TOAST_MS - 1)
    expect(screen.getByRole("status").textContent).toBe(errorText(CALLED))
    wait(1)
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("a tap closes it at once", () => {
    render(<Toast error={errorFrame(CALLED)} />)
    fireEvent.click(screen.getByTestId("toast"))
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("the same refusal again shows again, for its full time", () => {
    const { rerender } = render(<Toast error={errorFrame(CALLED)} />)
    wait(TOAST_MS)
    rerender(<Toast error={errorFrame(CALLED)} />)
    wait(TOAST_MS - 1)
    expect(screen.queryByRole("status")).not.toBeNull()
    wait(1)
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("a refusal while one is showing starts the time over", () => {
    const { rerender } = render(<Toast error={errorFrame(CALLED)} />)
    wait(TOAST_MS - 1)
    rerender(<Toast error={errorFrame("not_your_turn")} />)
    wait(TOAST_MS - 1)
    expect(screen.getByRole("status").textContent).toBe(errorText("not_your_turn"))
  })

  it("drawing the screen again does not start the time over", () => {
    const error = errorFrame(CALLED)
    const { rerender } = render(<Toast error={error} />)
    wait(TOAST_MS - 1)
    rerender(<Toast error={error} />)
    wait(1)
    expect(screen.queryByRole("status")).toBeNull()
  })
})

describe("D301 where a message shows", () => {
  function renderRoom(model: Partial<RoomModel>) {
    const shown = { ...INITIAL_MODEL, status: "open" as const, ...model }
    render(<RoomScreen roomId="room-1" model={shown} me={ME_A} send={() => undefined} />)
  }

  it("on the table it sits over the last-move line", () => {
    renderRoom({
      room: roomFrame({ phase: "playing" }),
      state: stateFrame(1),
      error: errorFrame(CALLED),
    })
    const spots = screen.getAllByTestId("toast").map((toast) => toast.closest(".last-move-spot"))
    expect(spots).toHaveLength(1)
    expect(spots[0]?.querySelector(".last-move")).not.toBeNull()
  })

  it("in the lobby, which has no such line, it still shows once", () => {
    renderRoom({ room: roomFrame(), error: errorFrame("not_host") })
    expect(screen.getAllByTestId("toast")).toHaveLength(1)
  })

  it("a game already open with no room to link to shows as a message", () => {
    renderRoom({ room: roomFrame(), error: errorFrame("game_already_open") })
    expect(screen.getByTestId("toast").textContent).toBe(errorText("game_already_open"))
  })
})

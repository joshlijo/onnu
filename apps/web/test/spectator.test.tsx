import { act, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SCENE_WAIT_MS } from "../src/places/use-scene-ready"
import { TableScreen } from "../src/table/table-screen"
import {
  ME_A,
  PLAYER_A,
  PLAYER_B,
  roomFrame,
  spectatorFrame,
  spectatorView,
  stateFrame,
} from "./frames"
import { alreadyDealt, ROOM_ID } from "./dealt"

beforeEach(() => {
  alreadyDealt()
})

const WATCHER = { id: "w", name: "Player W", avatar: "owl", here: false }
const SIX = ["a", "b", "c", "d", "e", "f"].map((id) => ({
  id,
  name: `Player ${id}`,
  avatar: "cat",
  here: false,
}))

describe("D39 spectators", () => {
  it("a spectator sees the table, the pill and no hand", () => {
    const room = roomFrame({ phase: "playing", waiting: [WATCHER] })
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={room}
        state={spectatorFrame(3)}
        me={{ ...WATCHER, pair: null }}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.queryByTestId("table")).not.toBeNull()
    expect(screen.queryByTestId("hand")).toBeNull()
    expect(screen.queryByTestId("own-character")).toBeNull()
    expect(screen.queryByTestId("draw")).toBeNull()
    expect(screen.getByTestId("spectator-pill").textContent).toBe(
      "Watching. You're in the next game"
    )
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
  })

  it("the pill says the table is full when six are seated", () => {
    const room = roomFrame({ phase: "playing", seats: SIX, waiting: [WATCHER] })
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={room}
        state={spectatorFrame(3)}
        me={{ ...WATCHER, pair: null }}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.getByTestId("spectator-pill").textContent).toBe("Watching. The table is full")
  })

  it("a seat sees its hand and no spectator pill", () => {
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase: "playing", seats: [PLAYER_A, PLAYER_B] })}
        state={stateFrame(3)}
        me={ME_A}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.queryByTestId("spectator-pill")).toBeNull()
    expect(screen.queryByTestId("hand")).not.toBeNull()
  })

  it("a spectator sees the marker", () => {
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase: "playing", waiting: [WATCHER] })}
        state={spectatorFrame(3, spectatorView({ turn: "b" }))}
        me={{ ...WATCHER, pair: null }}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.getByTestId("turn-marker").getAttribute("data-at")).toBe("seat:b")
  })
})

describe("D113 spectators see the deal", () => {
  it("a spectator is dealt to the seats only", () => {
    window.localStorage.clear()
    vi.useFakeTimers()
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase: "playing", waiting: [WATCHER] })}
        state={spectatorFrame(3)}
        me={{ ...WATCHER, pair: null }}
        send={() => undefined}
        pending={false}
      />
    )
    act(() => {
      vi.advanceTimersByTime(SCENE_WAIT_MS)
    })
    vi.useRealTimers()
    expect(screen.getByTestId("table").getAttribute("data-dealing")).toBe("true")
    expect(screen.getByTestId("deal-layer")).not.toBeNull()
    expect(screen.queryByTestId("hand")).toBeNull()
  })
})

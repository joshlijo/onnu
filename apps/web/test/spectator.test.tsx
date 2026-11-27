import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { TableScreen } from "../src/table/table-screen"
import { PLAYER_A, PLAYER_B, roomFrame, spectatorFrame, stateFrame } from "./frames"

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
        room={room}
        state={spectatorFrame(3)}
        me={WATCHER}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.queryByTestId("table")).not.toBeNull()
    expect(screen.queryByTestId("hand")).toBeNull()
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
        room={room}
        state={spectatorFrame(3)}
        me={WATCHER}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.getByTestId("spectator-pill").textContent).toBe("Watching. The table is full")
  })

  it("a seat sees its hand and no spectator pill", () => {
    render(
      <TableScreen
        room={roomFrame({ phase: "playing", seats: [PLAYER_A, PLAYER_B] })}
        state={stateFrame(3)}
        me={PLAYER_A}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.queryByTestId("spectator-pill")).toBeNull()
    expect(screen.queryByTestId("hand")).not.toBeNull()
  })
})

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { INITIAL_MODEL, type RoomModel } from "../src/room/room-model"
import { errorText } from "../src/room/error-text"
import { roomPath } from "../src/route"
import { RoomScreen } from "../src/screens/room-screen"
import { ME_A, errorFrame, roomFrame, stateFrame } from "./frames"

const OTHER_ROOM = "zyxwvutsrqponmlkjihgfe"

function renderModel(model: Partial<RoomModel>) {
  render(
    <RoomScreen
      roomId="room-1"
      model={{ ...INITIAL_MODEL, ...model }}
      me={ME_A}
      send={() => undefined}
    />
  )
}

describe("D49 room screen", () => {
  it("shows Room not found for status room-not-found", () => {
    renderModel({ status: "room-not-found" })
    expect(screen.queryByTestId("room-not-found")).not.toBeNull()
    expect(screen.getByRole("link").getAttribute("href")).toBe("/")
  })

  it("shows connecting until the room frame arrives", () => {
    renderModel({ status: "connecting" })
    expect(screen.queryByTestId("room-connecting")).not.toBeNull()
  })

  it("shows reconnecting over the room while the socket is down", () => {
    renderModel({ status: "reconnecting", room: roomFrame() })
    expect(screen.queryByTestId("reconnecting")).not.toBeNull()
    expect(screen.queryByTestId("lobby")).not.toBeNull()
  })

  it("game_already_open shows a link to that room", () => {
    const clash = { ...errorFrame("game_already_open"), roomId: OTHER_ROOM }
    renderModel({ status: "open", room: roomFrame(), error: clash })
    const banner = screen.getByTestId("already-open")
    expect(banner.querySelector("a")?.getAttribute("href")).toBe(roomPath(OTHER_ROOM))
    expect(screen.queryByTestId("toast")).toBeNull()
  })

  it("any other error shows its line in a toast", () => {
    renderModel({ status: "open", room: roomFrame(), error: errorFrame("not_host") })
    expect(screen.getByRole("status").textContent).toBe(errorText("not_host"))
  })

  it("phase playing waits for its state rather than showing the lobby", () => {
    renderModel({ status: "open", room: roomFrame({ phase: "playing" }) })
    expect(screen.queryByTestId("room-connecting")).not.toBeNull()
    expect(screen.queryByTestId("lobby")).toBeNull()
  })

  it("while reconnecting, the lobby's Start is locked", () => {
    renderModel({ status: "reconnecting", room: roomFrame() })
    const start = screen.getByTestId("start")
    expect(start instanceof HTMLButtonElement && start.disabled).toBe(true)
  })

  it("while reconnecting, the table's controls are locked", () => {
    renderModel({
      status: "reconnecting",
      room: roomFrame({ phase: "playing" }),
      state: stateFrame(1),
    })
    const draw = screen.getByTestId("draw")
    expect(draw instanceof HTMLButtonElement && draw.disabled).toBe(true)
  })

  it("phase playing shows the table", () => {
    renderModel({ status: "open", room: roomFrame({ phase: "playing" }), state: stateFrame(1) })
    expect(screen.queryByTestId("table")).not.toBeNull()
    expect(screen.queryByTestId("lobby")).toBeNull()
  })
})

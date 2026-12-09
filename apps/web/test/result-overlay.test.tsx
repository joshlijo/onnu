import { fireEvent, render, screen } from "@testing-library/react"
import type { ClientFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { ResultOverlay } from "../src/table/result-overlay"
import { TableScreen } from "../src/table/table-screen"
import { PLAYER_A, playerView, roomFrame, spectatorView, stateFrame } from "./frames"
import { alreadyDealt, ROOM_ID } from "./dealt"

beforeEach(() => {
  alreadyDealt()
})

const FINISHED_ROOM = roomFrame({ phase: "finished" })
const WON = playerView({
  status: "finished",
  winner: "b",
  endReason: "won",
  players: [
    { id: "a", cardCount: 3 },
    { id: "b", cardCount: 0 },
  ],
})

describe("D60 result", () => {
  it("names the winner", () => {
    render(
      <ResultOverlay
        view={WON}
        room={FINISHED_ROOM}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    expect(screen.getByTestId("winner").textContent).toBe(`Player B ${WORDS.wins}`)
  })

  it("tells the winner they won", () => {
    render(
      <ResultOverlay
        view={WON}
        room={FINISHED_ROOM}
        viewer="b"
        canRematch
        onRematch={() => undefined}
      />
    )
    expect(screen.getByTestId("winner").textContent).toBe(WORDS.youWin)
  })

  it("lays a flat wash over the finished table", () => {
    const { container } = render(
      <ResultOverlay
        view={WON}
        room={FINISHED_ROOM}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    expect(screen.queryByTestId("result-wash")).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/blur|gradient/i)
  })

  it("lists the wins per seat, not the cards left", () => {
    render(
      <ResultOverlay
        view={WON}
        room={{ ...FINISHED_ROOM, wins: { a: 2, b: 1 } }}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    const rows = screen.getAllByTestId("wins").map((row) => row.textContent)
    expect(rows).toEqual(["Player A2", "Player B1"])
    expect(screen.queryByTestId("cards-left")).toBeNull()
  })

  it("a seat missing from wins shows 0", () => {
    render(
      <ResultOverlay
        view={WON}
        room={{ ...FINISHED_ROOM, wins: { a: 1 } }}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    const rows = screen.getAllByTestId("wins").map((row) => row.textContent)
    expect(rows).toEqual(["Player A1", "Player B0"])
  })

  it("a spectator sees the tally and the winner by name", () => {
    render(
      <ResultOverlay
        view={spectatorView({ status: "finished", winner: "b", endReason: "won" })}
        room={{ ...FINISHED_ROOM, wins: { a: 0, b: 1 } }}
        viewer={null}
        canRematch={false}
        onRematch={() => undefined}
      />
    )
    expect(screen.getByTestId("winner").textContent).toBe(`Player B ${WORDS.wins}`)
    expect(screen.getAllByTestId("wins").map((row) => row.textContent)).toEqual([
      "Player A0",
      "Player B1",
    ])
  })

  it("a dead game with a tie shows No winner", () => {
    const dead = spectatorView({ status: "finished", winner: null, endReason: "dead" })
    render(
      <ResultOverlay
        view={dead}
        room={FINISHED_ROOM}
        viewer={null}
        canRematch={false}
        onRematch={() => undefined}
      />
    )
    const result = screen.getByTestId("result")
    expect(result.textContent).toContain("No winner")
    expect(result.textContent).toContain("Out of cards")
    expect(screen.queryByTestId("winner")).toBeNull()
  })

  it("only seats get the rematch button, and it sends {type: rematch}", () => {
    const sent: ClientFrame[] = []
    const { unmount } = render(
      <TableScreen
        roomId={ROOM_ID}
        room={FINISHED_ROOM}
        state={stateFrame(9, WON)}
        me={PLAYER_A}
        send={(frame) => sent.push(frame)}
        pending={false}
      />
    )
    fireEvent.click(screen.getByTestId("rematch"))
    expect(sent).toEqual([{ type: "rematch" }])
    unmount()
    render(
      <ResultOverlay
        view={WON}
        room={FINISHED_ROOM}
        viewer="a"
        canRematch={false}
        onRematch={() => undefined}
      />
    )
    expect(screen.queryByTestId("rematch")).toBeNull()
  })

  it("no result shows while the game is playing", () => {
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase: "playing" })}
        state={stateFrame(2)}
        me={PLAYER_A}
        send={() => undefined}
        pending={false}
      />
    )
    expect(screen.queryByTestId("result")).toBeNull()
  })
})

describe("D66 expiry", () => {
  it("an expired game shows the expired line and Play again", () => {
    const expired = playerView({ status: "finished", winner: null, endReason: "expired" })
    render(
      <ResultOverlay
        view={expired}
        room={FINISHED_ROOM}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    expect(screen.getByTestId("end-reason").textContent).toBe(WORDS.expired)
    expect(screen.getByTestId("rematch").textContent).toBe(WORDS.rematch)
  })
})

describe("D87 ended", () => {
  it("an ended game shows the ended line and Play again", () => {
    const ended = playerView({ status: "finished", winner: null, endReason: "ended" })
    render(
      <ResultOverlay
        view={ended}
        room={FINISHED_ROOM}
        viewer="a"
        canRematch
        onRematch={() => undefined}
      />
    )
    expect(screen.getByTestId("end-reason").textContent).toBe(WORDS.ended)
    expect(screen.getByTestId("rematch").textContent).toBe(WORDS.rematch)
  })
})

describe("D126 the result over the place", () => {
  it("shows the result card over a place scene", () => {
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={FINISHED_ROOM}
        state={stateFrame(9, WON)}
        me={PLAYER_A}
        send={() => undefined}
        pending={false}
        now={() => new Date(2026, 11, 10, 18, 0)}
      />
    )
    const scene = screen.getByTestId("place-scene")
    expect(scene.dataset["place"]).toBe("filter-coffee")
    expect(screen.getByTestId("result")).toBeTruthy()
  })
})

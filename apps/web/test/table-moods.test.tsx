import { render, screen, within } from "@testing-library/react"
import type { PlayerView } from "@onnu/rules"
import type { MemberSummary, StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { TableScreen } from "../src/table/table-screen"
import { alreadyDealt, ROOM_ID } from "./dealt"
import { ME_A, PLAYER_A, PLAYER_B, playerView, roomFrame, stateFrame } from "./frames"
import { PLAYER_C } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

const HERE_B = { ...PLAYER_B, here: true }
const HERE_C = { ...PLAYER_C, here: true }

const PLAYERS = [
  { id: "a", cardCount: 2 },
  { id: "b", cardCount: 3 },
  { id: "c", cardCount: 4 },
]

function tableOf(state: StateFrame, seats: MemberSummary[] = [PLAYER_A, HERE_B, HERE_C]) {
  return (
    <TableScreen
      roomId={ROOM_ID}
      room={roomFrame({ phase: "playing", seats })}
      state={state}
      me={ME_A}
      send={() => undefined}
      pending={false}
    />
  )
}

function table(state: StateFrame, seats?: MemberSummary[]) {
  return render(tableOf(state, seats))
}

const turnOf = (turn: string): StateFrame => stateFrame(1, playerView({ players: PLAYERS, turn }))

function moodOf(name: string): string | null {
  const box = within(screen.getByTestId("opponents")).getByText(name).closest("li")
  return box?.querySelector("svg.avatar")?.getAttribute("data-mood") ?? null
}

describe("D232 moods at the table", () => {
  it("puts the present player on turn on their toes and leaves the other resting", () => {
    table(turnOf("b"))
    expect(moodOf("Player B")).toBe("eager")
    expect(moodOf("Player C")).toBe("waiting")
  })

  it("lets an away player sleep, even on their turn", () => {
    table(turnOf("b"), [PLAYER_A, PLAYER_B, HERE_C])
    expect(moodOf("Player B")).toBe("asleep")
  })

  it("cries for the player who took a stack of four", () => {
    table({ ...turnOf("c"), event: { kind: "took-stack", by: "b", count: 4 } })
    expect(moodOf("Player B")).toBe("crying")
  })

  it("parties for the winner, on their box and the result card, and nobody is eager", () => {
    const view = playerView({
      players: PLAYERS,
      turn: "c",
      status: "finished",
      winner: "b",
      endReason: "won",
    })
    table(stateFrame(1, view))
    expect(moodOf("Player B")).toBe("party")
    expect(moodOf("Player C")).toBe("waiting")
    const card = screen.getByTestId("result").querySelector("svg.avatar")
    expect(card?.getAttribute("data-mood")).toBe("party")
  })
})

describe("D233 your own character", () => {
  const own = () => screen.getByTestId("own-character").querySelector("svg.avatar")
  const mine = (over: Partial<PlayerView> = {}) =>
    stateFrame(1, playerView({ players: PLAYERS, turn: "b", ...over }))

  it("is eager on your turn and resting otherwise, and never asleep", () => {
    const first = table(mine({ turn: "a" }))
    expect(own()?.getAttribute("data-mood")).toBe("eager")
    first.unmount()
    table(mine())
    expect(PLAYER_A.here).toBe(false)
    expect(own()?.getAttribute("data-mood")).toBe("waiting")
  })

  it("changes with you when a room frame brings your new avatar", () => {
    const view = table(mine())
    expect(own()?.getAttribute("data-avatar")).toBe("cat")
    view.rerender(tableOf(mine(), [{ ...PLAYER_A, avatar: "frog" }, HERE_B, HERE_C]))
    expect(own()?.getAttribute("data-avatar")).toBe("frog")
  })

  it("parties when you won", () => {
    table(mine({ status: "finished", winner: "a", endReason: "won" }))
    expect(own()?.getAttribute("data-mood")).toBe("party")
  })

  it("cries after your own forced four", () => {
    table({ ...mine(), event: { kind: "took-stack", by: "a", count: 4 } })
    expect(own()?.getAttribute("data-mood")).toBe("crying")
  })
})

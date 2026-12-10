import { act, render, screen } from "@testing-library/react"
import type { GameSummary, Pair } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { PROFILE } from "../src/content/profile"
import { readToken, saveToken } from "../src/device-token"
import { renameGames, renameRoom } from "../src/pet-names"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { scoreOf } from "./score-fixtures"
import { PLAYER_A, PLAYER_B, roomFrame } from "./frames"

const PAIR: Pair = {
  partnerId: "b",
  partnerName: "Player B",
  youCall: "Pet B",
  theyCall: "Pet A",
  hasNote: false,
}
const PLAYER_C = { id: "c", name: "Player C", avatar: "fox", here: false }

const game: GameSummary = {
  roomId: "room-1",
  members: [
    { id: "b", name: "Player B", avatar: "cat" },
    { id: "c", name: "Player C", avatar: "fox" },
  ],
  status: "their-turn",
  turnId: "b",
  turnName: "Player B",
}

describe("D195 the swap on screen", () => {
  it("renames the partner in the seats, and nobody else", () => {
    const room = renameRoom(roomFrame({ seats: [PLAYER_A, PLAYER_B], waiting: [PLAYER_C] }), PAIR)
    expect(room.seats.map((seat) => seat.name)).toEqual(["Player A", "Pet B"])
    expect(room.waiting.map((member) => member.name)).toEqual(["Player C"])
  })

  it("renames a partner who is waiting for a seat", () => {
    const room = renameRoom(roomFrame({ seats: [PLAYER_A], waiting: [PLAYER_B] }), PAIR)
    expect(room.waiting.map((member) => member.name)).toEqual(["Pet B"])
  })

  it("renames the partner's row and turn line in Your games", () => {
    const [renamed] = renameGames([game], PAIR)
    expect(renamed?.members.map((member) => member.name)).toEqual(["Pet B", "Player C"])
    expect(renamed?.turnName).toBe("Pet B")
  })

  it("leaves another player's turn line alone", () => {
    const [renamed] = renameGames([{ ...game, turnId: "c", turnName: "Player C" }], PAIR)
    expect(renamed?.turnName).toBe("Player C")
  })

  it("changes nothing outside a pair", () => {
    const room = roomFrame()
    expect(renameRoom(room, null)).toBe(room)
    expect(renameGames([game], null)).toEqual([game])
  })
})

const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }

async function comeBack(): Promise<void> {
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"))
    await Promise.resolve()
  })
}

describe("D175 an app already open", () => {
  it("learns it is in a pair when the page comes back into view", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    // The profile's second request is the score.
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, scoreOf()),
      jsonResponse(200, { ...ME, pair: PAIR })
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    await screen.findByTestId("profile")
    expect(screen.queryByText(PROFILE.petLine("Pet B", "Pet A"))).toBeNull()
    await comeBack()
    expect(await screen.findByText(PROFILE.petLine("Pet B", "Pet A"))).not.toBeNull()
  })

  it("stays signed in as before when that read fails", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, scoreOf()),
      new TypeError("offline")
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    await screen.findByTestId("profile")
    await comeBack()
    expect(screen.queryByTestId("profile")).not.toBeNull()
    expect(readToken(window.localStorage)).toBe("good-token")
  })
})

import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { stateWith } from "../../../packages/rules/test/state-with"
import { RoomStore } from "../src/room-store"
import {
  breakDirectory,
  createPlayer,
  createRoom,
  field,
  joinRoom,
  openSocket,
  roomStub,
} from "./socket"

async function twoSeats() {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  const seats = [await joinRoom(roomId, a.token), await joinRoom(roomId, b.token)]
  return { roomId, a, b, seats }
}

describe("D41 a Directory that fails", () => {
  it("a hello gets try_again and the socket stays open", async () => {
    const { token } = await createPlayer("Player A")
    const roomId = await createRoom(token)
    await breakDirectory(roomId, true)
    const socket = await openSocket(roomId)
    socket.send({ type: "hello", token })
    expect(field(await socket.next("error"), "code")).toBe("try_again")
    await breakDirectory(roomId, false)
    socket.send({ type: "hello", token })
    expect(field(await socket.next("room"), "phase")).toBe("lobby")
  })

  it("a start gets try_again and the room can start later", async () => {
    const { roomId, seats } = await twoSeats()
    await breakDirectory(roomId, true)
    seats[0]?.send({ type: "start" })
    expect(field(await seats[0]?.next("error"), "code")).toBe("try_again")
    await breakDirectory(roomId, false)
    seats[0]?.send({ type: "start" })
    expect(field(await seats[0]?.next("state"), "event", "kind")).toBe("dealt")
  })

  it("a finish still lands when releasing the claim fails", async () => {
    const { roomId, a, b, seats } = await twoSeats()
    seats[0]?.send({ type: "start" })
    await Promise.all(seats.map((socket) => socket.next("state")))
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: { [a.playerId]: ["red-1-1"], [b.playerId]: ["green-1-1"] },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    await breakDirectory(roomId, true)
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    expect(field(await seats[1]?.next("state"), "view", "winner")).toBe(a.playerId)
    await breakDirectory(roomId, false)
    seats[1]?.send({ type: "rematch" })
    expect(field(await seats[1]?.next("state"), "event", "kind")).toBe("dealt")
  })
})

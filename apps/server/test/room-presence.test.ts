import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { CLOSE_UNAUTHENTICATED } from "../src/constants"
import { createPlayer, createRoom, field, joinRoom, list, openSocket, roomStub } from "./socket"

function hereOf(roomFrame: unknown, playerId: string): unknown {
  const seat = list(field(roomFrame, "seats")).find((member) => field(member, "id") === playerId)
  return field(seat, "here")
}

async function twoPlayerRoom() {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  const socketA = await joinRoom(roomId, a.token)
  const socketB = await joinRoom(roomId, b.token)
  // A hears B join; take that frame so the next one is the presence change.
  await socketA.next("room")
  return { roomId, a, b, socketA, socketB }
}

describe("D63 presence", () => {
  it("a member is away until their page says visible", async () => {
    const { a, socketA } = await twoPlayerRoom()
    expect(hereOf(socketA.joinedRoom, a.playerId)).toBe(false)
  })

  it("a presence frame re-sends room with here true to everyone", async () => {
    const { a, socketA, socketB } = await twoPlayerRoom()
    socketA.send({ type: "presence", visible: true })
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(true)
    expect(hereOf(await socketA.next("room"), a.playerId)).toBe(true)
  })

  it("a player is here while any of their sockets is visible", async () => {
    const { roomId, a, socketA, socketB } = await twoPlayerRoom()
    const laptop = await joinRoom(roomId, a.token)
    await socketB.next("room")
    socketA.send({ type: "presence", visible: true })
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(true)
    laptop.send({ type: "presence", visible: false })
    socketA.send({ type: "presence", visible: true })
    laptop.send({ type: "presence", visible: true })
    laptop.send({ type: "presence", visible: false })
    // None of those changed whether A is here, so B hears nothing until A's last page hides.
    socketA.send({ type: "presence", visible: false })
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(false)
    expect(socketB.log.filter((frame) => frame.type === "room")).toHaveLength(4)
  })

  it("a socket that closes makes its player away", async () => {
    const { a, socketA, socketB } = await twoPlayerRoom()
    socketA.send({ type: "presence", visible: true })
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(true)
    socketA.close()
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(false)
  })

  it("a presence frame before hello closes the socket", async () => {
    const { token } = await createPlayer("Player A")
    const socket = await openSocket(await createRoom(token))
    socket.send({ type: "presence", visible: true })
    expect(await socket.closed).toBe(CLOSE_UNAUTHENTICATED)
  })

  it("presence changes no game state", async () => {
    const { roomId, a, socketA, socketB } = await twoPlayerRoom()
    const seqOf = () =>
      runInDurableObject(
        roomStub(roomId),
        (_room, state) => state.storage.sql.exec<{ seq: number }>("SELECT seq FROM room").one().seq
      )
    const before = await seqOf()
    socketA.send({ type: "presence", visible: true })
    expect(hereOf(await socketB.next("room"), a.playerId)).toBe(true)
    expect(await seqOf()).toBe(before)
  })
})

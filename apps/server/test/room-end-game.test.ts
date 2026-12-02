import { env } from "cloudflare:workers"
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { RoomStore } from "../src/room-store"
import { finishWithoutWinner } from "../src/room-timers"
import { createPlayer, createRoom, field, joinRoom, roomStub, seedRoom } from "./socket"

// D87: a two-seat game dealt by host a, with b seated.
async function dealtGame() {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  await seedRoom(roomId, 7)
  const hostSocket = await joinRoom(roomId, a.token)
  const otherSocket = await joinRoom(roomId, b.token)
  hostSocket.send({ type: "start" })
  await Promise.all([hostSocket.next("state"), otherSocket.next("state")])
  await Promise.all([hostSocket.next("room"), otherSocket.next("room")])
  return { roomId, a, b, hostSocket, otherSocket }
}

function endReasons(roomId: string): Promise<unknown[]> {
  return runInDurableObject(roomStub(roomId), (_room, state) =>
    state.storage.sql.exec("SELECT end_reason FROM results").toArray()
  )
}

function roomPhase(roomId: string): Promise<unknown> {
  return runInDurableObject(roomStub(roomId), (_room, state) => {
    const [row] = state.storage.sql.exec("SELECT phase FROM room").toArray()
    return field(row, "phase")
  })
}

describe("D87 the host ends a game", () => {
  it("the host ends the game: both seats get a finished state with reason ended", async () => {
    const { hostSocket, otherSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    for (const socket of [hostSocket, otherSocket]) {
      const view = field(await socket.next("state"), "view")
      expect([field(view, "status"), field(view, "winner"), field(view, "endReason")]).toEqual([
        "finished",
        null,
        "ended",
      ])
      // The Room sends room before state, so the newest room frame is the one after the end.
      const rooms = socket.log.filter((frame) => frame.type === "room")
      expect(field(rooms.at(-1), "phase")).toBe("finished")
    }
  })

  it("it records one results row with reason ended", async () => {
    const { roomId, hostSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    await hostSocket.next("state")
    expect(await endReasons(roomId)).toEqual([{ end_reason: "ended" }])
  })

  it("it stops the timers", async () => {
    const { roomId, hostSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    await hostSocket.next("state")
    const alarm = await runInDurableObject(roomStub(roomId), (_room, state) =>
      state.storage.getAlarm()
    )
    expect(alarm).toBeNull()
  })

  it("a non-host gets not_host and the game goes on", async () => {
    const { roomId, otherSocket } = await dealtGame()
    otherSocket.send({ type: "end-game" })
    expect(field(await otherSocket.next("error"), "code")).toBe("not_host")
    expect(await roomPhase(roomId)).toBe("playing")
  })

  it("in the lobby it is wrong_phase", async () => {
    const a = await createPlayer("Player A")
    const roomId = await createRoom(a.token)
    const hostSocket = await joinRoom(roomId, a.token)
    hostSocket.send({ type: "end-game" })
    expect(field(await hostSocket.next("error"), "code")).toBe("wrong_phase")
  })

  it("a second end-game is wrong_phase and records nothing", async () => {
    const { roomId, hostSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    hostSocket.send({ type: "end-game" })
    expect(field(await hostSocket.next("error"), "code")).toBe("wrong_phase")
    expect(await endReasons(roomId)).toEqual([{ end_reason: "ended" }])
  })

  it("an alarm after end-game does nothing", async () => {
    const { roomId, hostSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    await hostSocket.next("state")
    const statesBefore = hostSocket.log.filter((frame) => frame.type === "state").length
    // End game deleted the alarm, so set one again: an alarm already due when the host ended
    // the game still runs once the end has landed.
    await runInDurableObject(roomStub(roomId), (_room, state) => state.storage.setAlarm(Date.now()))
    expect(await runDurableObjectAlarm(roomStub(roomId))).toBe(true)
    expect(await endReasons(roomId)).toEqual([{ end_reason: "ended" }])
    expect(hostSocket.log.filter((frame) => frame.type === "state").length).toBe(statesBefore)
  })

  it("a player who rejoins sees the ended game", async () => {
    const { roomId, b, hostSocket, otherSocket } = await dealtGame()
    otherSocket.close()
    await hostSocket.next("room")
    hostSocket.send({ type: "end-game" })
    await hostSocket.next("state")
    const rejoined = await joinRoom(roomId, b.token)
    expect(field(await rejoined.next("state"), "view", "endReason")).toBe("ended")
  })

  it("rematch after end-game deals a new game", async () => {
    const { hostSocket, otherSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    await otherSocket.next("state")
    otherSocket.send({ type: "rematch" })
    expect(field(await otherSocket.next("state"), "view", "status")).toBe("playing")
  })

  it("finishing a game that is already finished records nothing more", async () => {
    const { roomId, hostSocket } = await dealtGame()
    hostSocket.send({ type: "end-game" })
    await hostSocket.next("state")
    await runInDurableObject(roomStub(roomId), async (room, state) => {
      const deps = {
        ctx: state,
        directory: room.directory(env),
        store: new RoomStore(state.storage),
        rng: room.rng,
        now: room.now,
      }
      await finishWithoutWinner(deps, "expired")
    })
    expect(await endReasons(roomId)).toEqual([{ end_reason: "ended" }])
  })
})

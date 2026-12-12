import { exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it, vi } from "vitest"
import { Room } from "../src/room"
import { RoomStore } from "../src/room-store"
import { TEST_ORIGIN, theDirectory } from "./push"
import { createPlayer, createRoom, field, joinRoom, list, roomStub } from "./socket"

function putMe(token: string | undefined, body: unknown): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  return exports.default.fetch(`${TEST_ORIGIN}/api/me`, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  })
}

async function get(path: string, token: string): Promise<unknown> {
  const response = await exports.default.fetch(`${TEST_ORIGIN}${path}`, {
    headers: { authorization: `Bearer ${token}` },
  })
  return response.json()
}

const EDIT = { name: "New A", avatar: "fox" }

async function sharedRoom() {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  const aSocket = await joinRoom(roomId, a.token)
  const bSocket = await joinRoom(roomId, b.token)
  return { a, b, roomId, aSocket, bSocket }
}

// The member as the room has stored them.
function storedMember(roomId: string, playerId: string) {
  return runInDurableObject(roomStub(roomId), (_room, state) =>
    new RoomStore(state.storage).members().find((member) => member.id === playerId)
  )
}

function seatNamed(frame: unknown, playerId: string): unknown {
  return list(field(frame, "seats")).find((seat) => field(seat, "id") === playerId)
}

describe("D174 editing yourself", () => {
  it("changes what GET /api/me answers", async () => {
    const a = await createPlayer("Player A")
    const response = await putMe(a.token, EDIT)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ id: a.playerId, ...EDIT })
    expect(await get("/api/me", a.token)).toMatchObject(EDIT)
  })

  it("trims the name", async () => {
    const a = await createPlayer("Player A")
    await putMe(a.token, { ...EDIT, name: "  New A  " })
    expect(field(await get("/api/me", a.token), "name")).toBe("New A")
  })

  it("re-sends the room frame to everyone in a game in progress", async () => {
    const { a, aSocket, bSocket } = await sharedRoom()
    aSocket.send({ type: "start" })
    await bSocket.next("state")
    // The deal's own room frame is already waiting; take it first.
    await bSocket.next("room")
    await putMe(a.token, EDIT)
    expect(seatNamed(await bSocket.next("room"), a.playerId)).toMatchObject(EDIT)
  })

  it("reaches a finished room too", async () => {
    const { a, roomId, aSocket, bSocket } = await sharedRoom()
    aSocket.send({ type: "start" })
    await bSocket.next("state")
    aSocket.send({ type: "end-game" })
    await bSocket.next("state")
    await putMe(a.token, EDIT)
    expect(await storedMember(roomId, a.playerId)).toMatchObject(EDIT)
  })

  it("shows the new name in the other player's Your games", async () => {
    const { a, b } = await sharedRoom()
    await putMe(a.token, EDIT)
    const [game] = list(field(await get("/api/games", b.token), "games"))
    expect(list(field(game, "members"))).toMatchObject([EDIT])
  })

  it("saves even when one room fails to answer, and updates the others", async () => {
    const a = await createPlayer("Player A")
    const broken = await createRoom(a.token)
    const working = await createRoom(a.token)
    await joinRoom(broken, a.token)
    await joinRoom(working, a.token)
    await runInDurableObject(roomStub(broken), (_room, state) => {
      state.storage.sql.exec("DROP TABLE members")
    })
    expect((await putMe(a.token, EDIT)).status).toBe(200)
    expect(await storedMember(working, a.playerId)).toMatchObject(EDIT)
  })

  it("D239 saves without waiting for a room that hangs, and updates the others", async () => {
    const a = await createPlayer("Player A")
    const first = await createRoom(a.token)
    const second = await createRoom(a.token)
    await joinRoom(first, a.token)
    await joinRoom(second, a.token)
    // updateMember is typed void; the RPC still waits for whatever it returns.
    const forever = (): unknown => new Promise(() => undefined)
    const hung = vi.spyOn(Room.prototype, "updateMember").mockImplementationOnce(forever)
    expect((await putMe(a.token, EDIT)).status).toBe(200)
    expect(hung).toHaveBeenCalledTimes(2)
    const names = [first, second].map((roomId) => storedMember(roomId, a.playerId))
    expect(await Promise.all(names)).toContainEqual(expect.objectContaining(EDIT))
    hung.mockRestore()
  })

  it("a room that missed the edit takes it at that player's next hello", async () => {
    const { a, roomId } = await sharedRoom()
    await theDirectory().editPlayer(a.playerId, EDIT.name, EDIT.avatar)
    expect(await storedMember(roomId, a.playerId)).toMatchObject({ name: "Player A" })
    const again = await joinRoom(roomId, a.token)
    expect(seatNamed(again.joinedRoom, a.playerId)).toMatchObject(EDIT)
  })

  it.each([
    ["a 21 character name", { ...EDIT, name: "x".repeat(21) }, "invalid_name"],
    ["a blank name", { ...EDIT, name: "   " }, "invalid_name"],
    ["a bad avatar", { ...EDIT, avatar: "Not An Avatar" }, "invalid_avatar"],
    ["an extra key", { ...EDIT, id: "b" }, "bad_message"],
  ])("refuses %s and changes nothing", async (_label, body, code) => {
    const a = await createPlayer("Player A")
    const response = await putMe(a.token, body)
    expect(response.status).toBe(400)
    expect(field(await response.json(), "code")).toBe(code)
    expect(field(await get("/api/me", a.token), "name")).toBe("Player A")
  })

  it("refuses a caller with no token", async () => {
    expect((await putMe(undefined, EDIT)).status).toBe(401)
  })
})

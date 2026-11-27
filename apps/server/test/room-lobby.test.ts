import { DEFAULT_ROOM_RULES, HAND_SIZE } from "@onnu/rules"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { CLOSE_ROOM_NOT_FOUND, CLOSE_UNAUTHENTICATED } from "../src/constants"
import {
  createPlayer,
  createRoom,
  field,
  joinRoom,
  moveFrom,
  openSocket,
  roomStub,
  seedRoom,
  type JoinedSocket,
} from "./socket"

const NAMES = ["Player A", "Player B", "Player C", "Player D", "Player E", "Player F"]
const UNCREATED_ROOM = "AAAAAAAAAAAAAAAAAAAAAA"

async function lobbyOf(count: number) {
  const players = await Promise.all(NAMES.slice(0, count).map((name) => createPlayer(name)))
  const [host] = players
  if (host === undefined) throw new Error("no host")
  const roomId = await createRoom(host.token)
  const sockets: JoinedSocket[] = []
  for (const player of players) sockets.push(await joinRoom(roomId, player.token))
  return { roomId, players, sockets }
}

function idsOf(members: unknown): unknown[] {
  return Array.isArray(members) ? members.map((member) => field(member, "id")) : []
}

describe("D35 hello", () => {
  it("closes a socket whose first frame is not hello", async () => {
    const { token } = await createPlayer("Player A")
    const socket = await openSocket(await createRoom(token))
    socket.send({ type: "start" })
    expect(await socket.closed).toBe(CLOSE_UNAUTHENTICATED)
  })

  it("closes a socket with an unknown token", async () => {
    const { token } = await createPlayer("Player A")
    const socket = await openSocket(await createRoom(token))
    socket.send({ type: "hello", token: "not-a-token" })
    expect(field(await socket.next("error"), "code")).toBe("unknown_token")
    expect(await socket.closed).toBe(CLOSE_UNAUTHENTICATED)
  })

  it("refuses a room that was never created", async () => {
    const socket = await openSocket(UNCREATED_ROOM)
    expect(await socket.closed).toBe(CLOSE_ROOM_NOT_FOUND)
  })

  it("a guessed room link stores nothing", async () => {
    const guessed = "BBBBBBBBBBBBBBBBBBBBBB"
    const socket = await openSocket(guessed)
    expect(await socket.closed).toBe(CLOSE_ROOM_NOT_FOUND)
    const tables = await runInDurableObject(roomStub(guessed), (_room, state) =>
      state.storage.sql
        .exec(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_%' ESCAPE '\\'"
        )
        .toArray()
    )
    expect(tables).toEqual([])
  })

  it("keeps a socket open after a malformed frame", async () => {
    const { sockets } = await lobbyOf(1)
    sockets[0]?.sendRaw("{")
    expect(field(await sockets[0]?.next("error"), "code")).toBe("bad_message")
    sockets[0]?.send({ type: "set-rules", rules: DEFAULT_ROOM_RULES })
    expect(field(await sockets[0]?.next("room"), "phase")).toBe("lobby")
  })

  it("a second hello from the same player joins once and gets the current state", async () => {
    const { roomId, players, sockets } = await lobbyOf(2)
    await seedRoom(roomId, 3)
    sockets[0]?.send({ type: "start" })
    const dealt = await sockets[0]?.next("state")
    const second = await openSocket(roomId)
    second.send({ type: "hello", token: players[0]?.token })
    const room = await second.next("room")
    expect(idsOf(field(room, "seats"))).toEqual(players.map((player) => player.playerId))
    const state = await second.next("state")
    expect(field(state, "seq")).toBe(field(dealt, "seq"))
    expect(field(state, "role")).toBe("seat")
    expect(field(state, "event")).toBeNull()

    // Both tabs of the same player hear the next move.
    const turn = field(state, "view", "turn")
    const mover = turn === players[0]?.playerId ? second : sockets[1]
    const moverState = turn === players[0]?.playerId ? state : await sockets[1]?.next("state")
    mover?.send({ type: "move", move: moveFrom(field(moverState, "view")) })
    const [oldTab, newTab] = await Promise.all([sockets[0]?.next("state"), second.next("state")])
    expect(field(oldTab, "seq")).toBe(Number(field(dealt, "seq")) + 1)
    expect(field(newTab, "seq")).toBe(field(oldTab, "seq"))
  })

  it("a repeated hello on the same socket re-sends the room", async () => {
    const { players, sockets } = await lobbyOf(1)
    sockets[0]?.send({ type: "hello", token: players[0]?.token })
    expect(field(await sockets[0]?.next("room"), "phase")).toBe("lobby")
  })
})

describe("D43 lobby", () => {
  it("seats players in join order", async () => {
    const { players, sockets } = await lobbyOf(3)
    const room = sockets[2]?.joinedRoom
    expect(field(room, "hostId")).toBe(players[0]?.playerId)
    expect(idsOf(field(room, "seats"))).toEqual(players.map((player) => player.playerId))
    expect(field(room, "waiting")).toEqual([])
  })

  it("a seventh joiner waits", async () => {
    const { roomId } = await lobbyOf(6)
    const seventh = await createPlayer("Player G")
    const socket = await openSocket(roomId)
    socket.send({ type: "hello", token: seventh.token })
    const room = await socket.next("room")
    expect(idsOf(field(room, "seats"))).toHaveLength(6)
    expect(idsOf(field(room, "waiting"))).toEqual([seventh.playerId])
  })

  it("keeps a seat for the host when six others join first", async () => {
    const host = await createPlayer("Player A")
    const roomId = await createRoom(host.token)
    const others = await Promise.all(NAMES.map((name) => createPlayer(name)))
    for (const other of others) await joinRoom(roomId, other.token)
    const hostSocket = await joinRoom(roomId, host.token)
    const seats = idsOf(field(hostSocket.joinedRoom, "seats"))
    expect(seats).toHaveLength(6)
    expect(seats).toContain(host.playerId)
    expect(idsOf(field(hostSocket.joinedRoom, "waiting"))).toEqual([others[5]?.playerId])
  })

  it("the host changes the rules", async () => {
    const { sockets } = await lobbyOf(2)
    const rules = { ...DEFAULT_ROOM_RULES, catchPenalty: 2 }
    sockets[0]?.send({ type: "set-rules", rules })
    expect(field(await sockets[1]?.next("room"), "rules")).toEqual(rules)
  })

  it("only the host changes the rules", async () => {
    const { sockets } = await lobbyOf(2)
    sockets[1]?.send({ type: "set-rules", rules: DEFAULT_ROOM_RULES })
    expect(field(await sockets[1]?.next("error"), "code")).toBe("not_host")
  })

  it("rejects rules after the start", async () => {
    const { sockets } = await lobbyOf(2)
    sockets[0]?.send({ type: "start" })
    await sockets[0]?.next("state")
    sockets[0]?.send({ type: "set-rules", rules: DEFAULT_ROOM_RULES })
    expect(field(await sockets[0]?.next("error"), "code")).toBe("wrong_phase")
  })

  it("rejects invalid rules", async () => {
    const { sockets } = await lobbyOf(2)
    sockets[0]?.send({ type: "set-rules", rules: { ...DEFAULT_ROOM_RULES, catchPenalty: 3 } })
    expect(field(await sockets[0]?.next("error"), "code")).toBe("bad_message")
  })

  it("start needs two seats", async () => {
    const { sockets } = await lobbyOf(1)
    sockets[0]?.send({ type: "start" })
    expect(field(await sockets[0]?.next("error"), "code")).toBe("not_enough_players")
  })

  it("only the host starts", async () => {
    const { sockets } = await lobbyOf(2)
    sockets[1]?.send({ type: "start" })
    expect(field(await sockets[1]?.next("error"), "code")).toBe("not_host")
  })
})

describe("D36 start", () => {
  it("deals each seat its own hand with the dealt event", async () => {
    const { roomId, players, sockets } = await lobbyOf(2)
    await seedRoom(roomId, 5)
    sockets[0]?.send({ type: "start" })
    for (const [index, socket] of sockets.entries()) {
      const state = await socket.next("state")
      expect(field(state, "role")).toBe("seat")
      expect(field(state, "view", "me")).toBe(players[index]?.playerId)
      expect(field(state, "view", "hand")).toHaveLength(HAND_SIZE)
      expect(field(state, "event", "kind")).toBe("dealt")
      expect(field(state, "seq")).toBe(1)
    }
    expect(field(await sockets[1]?.next("room"), "phase")).toBe("playing")
  })

  it("a second start gets wrong_phase", async () => {
    const { sockets } = await lobbyOf(2)
    sockets[0]?.send({ type: "start" })
    sockets[0]?.send({ type: "start" })
    await sockets[0]?.next("state")
    expect(field(await sockets[0]?.next("error"), "code")).toBe("wrong_phase")
  })

  it("start reports the room already open for these seats", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    const firstRoom = await createRoom(a.token)
    const secondRoom = await createRoom(a.token)
    const first = [await joinRoom(firstRoom, a.token), await joinRoom(firstRoom, b.token)]
    first[0]?.send({ type: "start" })
    await first[0]?.next("state")
    const second = [await joinRoom(secondRoom, a.token), await joinRoom(secondRoom, b.token)]
    second[0]?.send({ type: "start" })
    const error = await second[0]?.next("error")
    expect(field(error, "code")).toBe("game_already_open")
    expect(field(error, "roomId")).toBe(firstRoom)
  })
})

import { runInDurableObject } from "cloudflare:test"
import type { CardId } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { stateWith } from "@onnu/rules/testing"
import { RoomStore } from "../src/room-store"
import {
  createPlayer,
  createRoom,
  field,
  joinRoom,
  list,
  roomStub,
  seedRoom,
  type JoinedSocket,
} from "./socket"

const NAMES = ["Player A", "Player B", "Player C", "Player D", "Player E", "Player F"]
const WINNING_CARD = "red-1-1"
// Cards left for each seat after the first seat plays WINNING_CARD.
const LEFT_BY_SEAT: CardId[][] = [
  ["green-1-1", "green-2-1"],
  ["green-3-1", "green-4-1", "green-5-1", "green-6-1", "green-7-1"],
  ["blue-1-1"],
  ["blue-2-1"],
  ["blue-3-1"],
  ["blue-4-1"],
]

// `seatCount` seats play a game, a watcher joins mid-game, and the first seat wins.
async function finishedTable(seatCount: number) {
  const players = await Promise.all(NAMES.slice(0, seatCount).map(createPlayer))
  const watcherPlayer = await createPlayer("Player W")
  const host = players[0]
  if (host === undefined) throw new Error("no host")
  const roomId = await createRoom(host.token)
  await seedRoom(roomId, 21)
  const seats: JoinedSocket[] = []
  for (const player of players) seats.push(await joinRoom(roomId, player.token))
  seats[0]?.send({ type: "start" })
  await Promise.all(seats.map((socket) => socket.next("state")))
  const watcher = await joinRoom(roomId, watcherPlayer.token)
  const watching = await watcher.next("state")

  const hands = Object.fromEntries(
    players.map((player, index) => [
      player.playerId,
      index === 0 ? [WINNING_CARD] : (LEFT_BY_SEAT[index - 1] ?? []),
    ])
  )
  await runInDurableObject(roomStub(roomId), (_room, state) => {
    new RoomStore(state.storage).commit({
      game: stateWith({ hands, top: "red-7-1", turn: host.playerId }),
    })
  })
  seats[0]?.send({ type: "move", move: { type: "play", cardId: WINNING_CARD } })
  await Promise.all([...seats, watcher].map((socket) => socket.next("state")))
  return { roomId, players, seats, watcher, watcherPlayer, watching }
}

async function dealtAgain(sockets: JoinedSocket[]) {
  return Promise.all(sockets.map((socket) => socket.next("state")))
}

function gameNumber(roomId: string): Promise<unknown> {
  return runInDurableObject(roomStub(roomId), (_room, state) =>
    state.storage.sql.exec("SELECT game_number FROM room").one()
  )
}

describe("D15 rematch", () => {
  it("the player with the most cards goes first", async () => {
    const { seats, players } = await finishedTable(3)
    seats[1]?.send({ type: "rematch" })
    const [state] = await dealtAgain(seats)
    expect(field(state, "event", "kind")).toBe("dealt")
    expect(field(state, "event", "firstPlayerId")).toBe(players[2]?.playerId)
  })

  it("the state frame carries the game number", async () => {
    const { seats, players } = await finishedTable(2)
    const [first] = seats[0]?.log.filter((frame) => field(frame, "type") === "state") ?? []
    expect(field(first, "game")).toBe(1)
    seats[0]?.send({ type: "rematch" })
    const [second] = await dealtAgain(seats)
    expect(field(second, "event", "kind")).toBe("dealt")
    expect(field(second, "game")).toBe(2)
    seats[1]?.send({ type: "hello", token: players[1]?.token ?? "" })
    const resync = await seats[1]?.next("state")
    expect(field(resync, "game")).toBe(2)
  })

  it("deals one game when two players tap rematch at once", async () => {
    const { roomId, seats } = await finishedTable(2)
    seats[0]?.send({ type: "rematch" })
    seats[1]?.send({ type: "rematch" })
    await dealtAgain(seats)
    const refused = await Promise.race(seats.map((socket) => socket.next("error")))
    expect(field(refused, "code")).toBe("wrong_phase")
    expect(await gameNumber(roomId)).toEqual({ game_number: 2 })
    for (const socket of seats) {
      const dealt = socket.log.filter((frame) => field(frame, "event", "kind") === "dealt")
      expect(dealt).toHaveLength(2)
    }
  })

  it("a rematch before the game finishes gets wrong_phase", async () => {
    const { token } = await createPlayer("Player A")
    const other = await createPlayer("Player B")
    const roomId = await createRoom(token)
    const seats = [await joinRoom(roomId, token), await joinRoom(roomId, other.token)]
    seats[0]?.send({ type: "start" })
    await seats[0]?.next("state")
    seats[1]?.send({ type: "rematch" })
    expect(field(await seats[1]?.next("error"), "code")).toBe("wrong_phase")
  })
})

describe("D162 win tally", () => {
  it("the room frame after a game carries the winner's win, and a rematch keeps it", async () => {
    const { seats, players, watcherPlayer } = await finishedTable(2)
    const [winner, other] = players
    const tally = { [winner?.playerId ?? ""]: 1, [other?.playerId ?? ""]: 0 }
    const newestWins = () =>
      field(
        seats[1]?.log.findLast((frame) => frame.type === "room"),
        "wins"
      )
    expect(newestWins()).toEqual(tally)
    seats[0]?.send({ type: "rematch" })
    await dealtAgain(seats)
    // The watcher is dealt in at the rematch (D39) and starts at 0.
    expect(newestWins()).toEqual({ ...tally, [watcherPlayer.playerId]: 0 })
  })
})

describe("D39 spectators", () => {
  it("a waiting member watches, then is dealt in at the rematch", async () => {
    const { seats, watcher, watcherPlayer, watching } = await finishedTable(2)
    expect(field(watching, "role")).toBe("spectator")
    expect(field(watching, "view", "hand")).toBeUndefined()
    watcher.send({ type: "rematch" })
    expect(field(await watcher.next("error"), "code")).toBe("not_seated")
    seats[0]?.send({ type: "rematch" })
    const [, , mine] = await dealtAgain([...seats, watcher])
    expect(field(mine, "role")).toBe("seat")
    expect(field(mine, "view", "me")).toBe(watcherPlayer.playerId)
    const room = watcher.log.findLast((frame) => frame.type === "room")
    expect(list(field(room, "seats")).map((seat) => field(seat, "id"))).toContain(
      watcherPlayer.playerId
    )
  })

  it("with six seats a waiting member stays waiting", async () => {
    const { seats, watcher, watcherPlayer } = await finishedTable(6)
    seats[0]?.send({ type: "rematch" })
    const [, mine] = await dealtAgain([seats[0] ?? watcher, watcher])
    expect(field(mine, "role")).toBe("spectator")
    const room = watcher.log.findLast((frame) => frame.type === "room")
    expect(list(field(room, "waiting")).map((member) => field(member, "id"))).toEqual([
      watcherPlayer.playerId,
    ])
  })
})

import { runInDurableObject } from "cloudflare:test"
import { DEFAULT_ROOM_RULES, buildDeck } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { stateWith } from "@onnu/rules/testing"
import { RoomStore } from "../src/room-store"
import {
  createPlayer,
  createRoom,
  field,
  joinRoom,
  list,
  moveFrom,
  roomStub,
  seedRoom,
  type JoinedSocket,
} from "./socket"

const DECK_IDS = new Set(buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id))
const SCRIPTED_MOVES = 40

// Two seats dealt by a seeded rng, plus a third player who joins after the start and watches.
async function dealtTable(seed: number) {
  const players = await Promise.all(["Player A", "Player B", "Player C"].map(createPlayer))
  const [a, b, c] = players
  if (a === undefined || b === undefined || c === undefined) throw new Error("no players")
  const roomId = await createRoom(a.token)
  await seedRoom(roomId, seed)
  const seats = [await joinRoom(roomId, a.token), await joinRoom(roomId, b.token)]
  seats[0]?.send({ type: "start" })
  const states = await Promise.all(seats.map((socket) => socket.next("state")))
  const watcher = await joinRoom(roomId, c.token)
  await watcher.next("state")
  return { roomId, players, seats, watcher, states }
}

function idsIn(frame: unknown): string[] {
  const found: string[] = []
  JSON.stringify(frame, (_key, value: unknown) => {
    if (typeof value === "string" && DECK_IDS.has(value)) found.push(value)
    return value
  })
  return found
}

function cardIds(cards: unknown): string[] {
  return list(cards).map((card) => String(field(card, "id")))
}

describe("D29 moves on the server", () => {
  it("a play reaches everyone with the next seq and a played event", async () => {
    const { seats, watcher, states, players } = await dealtTable(11)
    const turn = field(states[0], "view", "turn")
    const index = players.findIndex((player) => player.playerId === turn)
    const mover = seats[index]
    const move = moveFrom(field(states[index], "view"))
    mover?.send({ type: "move", move })
    for (const socket of [...seats, watcher]) {
      const state = await socket.next("state")
      expect(field(state, "seq")).toBe(Number(field(states[0], "seq")) + 1)
      expect(field(state, "event", "by")).toBe(turn)
    }
  })

  it("an illegal move goes only to the sender as an error", async () => {
    const { seats, states, players } = await dealtTable(12)
    const turn = field(states[0], "view", "turn")
    const index = players.findIndex((player) => player.playerId === turn)
    const other = seats[1 - index]
    seats[index]?.send({ type: "move", move: { type: "play", cardId: "not-a-card" } })
    expect(field(await seats[index]?.next("error"), "code")).toBe("card_not_in_hand")
    other?.send({ type: "move", move: { type: "draw" } })
    expect(field(await other?.next("error"), "code")).toBe("not_your_turn")
    seats[index]?.send({ type: "move", move: moveFrom(field(states[index], "view")) })
    const next = await other?.next("state")
    expect(field(next, "seq")).toBe(Number(field(states[0], "seq")) + 1)
  })

  it("a spectator cannot move", async () => {
    const { watcher } = await dealtTable(13)
    watcher.send({ type: "move", move: { type: "draw" } })
    expect(field(await watcher.next("error"), "code")).toBe("not_seated")
  })

  it("a move before the start gets wrong_phase", async () => {
    const { token } = await createPlayer("Player A")
    const socket = await joinRoom(await createRoom(token), token)
    socket.send({ type: "move", move: { type: "draw" } })
    expect(field(await socket.next("error"), "code")).toBe("wrong_phase")
  })

  it("no frame leaks a card id the receiver may not see", async () => {
    const { seats, watcher, states, players } = await dealtTable(14)
    const views = new Map<JoinedSocket, unknown>(
      seats.map((socket, index) => [socket, field(states[index], "view")])
    )
    for (let step = 0; step < SCRIPTED_MOVES; step += 1) {
      const turn = field(views.get(seats[0] ?? watcher), "turn")
      const mover = seats[players.findIndex((player) => player.playerId === turn)]
      if (mover === undefined || field(views.get(mover), "status") === "finished") break
      mover.send({ type: "move", move: moveFrom(views.get(mover)) })
      for (const socket of [...seats, watcher]) {
        const state = await socket.next("state")
        views.set(socket, field(state, "view"))
      }
    }
    const owners = new Map<JoinedSocket, string | undefined>([
      ...seats.map((socket, index): [JoinedSocket, string | undefined] => [
        socket,
        players[index]?.playerId,
      ]),
      [watcher, undefined],
    ])
    for (const socket of [...seats, watcher]) {
      for (const frame of socket.log.filter((logged) => logged.type === "state")) {
        // Each view is the receiver's own, or a spectator view for the watcher.
        const owner = owners.get(socket)
        expect(field(frame, "role")).toBe(owner === undefined ? "spectator" : "seat")
        expect(field(frame, "view", "me")).toBe(owner)
      }
      for (const frame of socket.log) {
        const view = field(frame, "view")
        const visible = new Set([
          ...cardIds(field(view, "hand")),
          String(field(view, "topCard", "id")),
        ])
        expect(idsIn(frame).filter((id) => !visible.has(id))).toEqual([])
      }
      expect(socket.log.length).toBeGreaterThan(SCRIPTED_MOVES / 2)
    }
  })
})

describe("D118 call with the play", () => {
  it("a call-play shows a called window to everyone and cannot be caught", async () => {
    const { roomId, seats, watcher, players } = await dealtTable(16)
    const [a, b] = players
    if (a === undefined || b === undefined) throw new Error("no players")
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: { [a.playerId]: ["red-1-1", "red-2-1"], [b.playerId]: ["green-1-1", "green-2-1"] },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1", call: true } })
    for (const socket of [...seats, watcher]) {
      const state = await socket.next("state")
      expect(field(state, "view", "onnu", "called")).toBe(true)
      expect(field(state, "event", "called")).toBe(true)
    }
    seats[1]?.send({ type: "move", move: { type: "catch" } })
    expect(field(await seats[1]?.next("error"), "code")).toBe("onnu_already_called")
  })
})

describe("D118 a refused call-play", () => {
  it("answers the sender with call_needs_one_card and changes nothing", async () => {
    const { roomId, seats, players } = await dealtTable(17)
    const [a, b] = players
    if (a === undefined || b === undefined) throw new Error("no players")
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: {
          [a.playerId]: ["red-1-1", "red-2-1", "red-3-1"],
          [b.playerId]: ["green-1-1", "green-2-1"],
        },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1", call: true } })
    expect(field(await seats[0]?.next("error"), "code")).toBe("call_needs_one_card")
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    const state = await seats[1]?.next("state")
    expect(field(state, "event", "called")).toBe(false)
  })
})

describe("D155 Unmaiya? through the room", () => {
  async function seeded(seed: number, aHand: string[]) {
    const table = await dealtTable(seed)
    const [a, b] = table.players
    if (a === undefined || b === undefined) throw new Error("no players")
    await runInDurableObject(roomStub(table.roomId), (_room, state) => {
      const game = stateWith({
        hands: { [a.playerId]: aHand, [b.playerId]: ["unmaiya-1", "green-1-1", "green-2-1"] },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    return { ...table, a, b }
  }

  it("reaches every seat and the watcher as one event, with no flag in any view", async () => {
    const { seats, watcher, a, b } = await seeded(18, ["neraiya-1", "red-2-1", "blue-9-1"])
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "neraiya-1", colour: "blue" } })
    for (const socket of [...seats, watcher]) await socket.next("state")
    seats[1]?.send({ type: "move", move: { type: "play", cardId: "unmaiya-1", colour: "green" } })
    for (const socket of [...seats, watcher]) {
      const state = await socket.next("state")
      expect(field(state, "event", "kind")).toBe("challenged")
      expect(field(state, "event", "by")).toBe(b.playerId)
      expect(field(state, "event", "target")).toBe(a.playerId)
      expect(field(state, "event", "bluff")).toBe(true)
    }
    for (const socket of [...seats, watcher]) {
      expect(JSON.stringify(socket.log)).not.toContain("neraiyaBluff")
    }
  })

  it("answers a play at the wrong time with unmaiya_not_now", async () => {
    const { seats } = await seeded(19, ["unmaiya-2", "red-2-1", "blue-9-1"])
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "unmaiya-2", colour: "red" } })
    expect(field(await seats[0]?.next("error"), "code")).toBe("unmaiya_not_now")
  })
})

describe("D37 results", () => {
  it("a finished game is recorded and frees its set", async () => {
    const { roomId, seats, players } = await dealtTable(15)
    const [a, b] = players
    if (a === undefined || b === undefined) throw new Error("no players")
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: { [a.playerId]: ["red-1-1"], [b.playerId]: ["green-1-1", "green-2-1"] },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    const finished = await seats[1]?.next("state")
    expect(field(finished, "view", "winner")).toBe(a.playerId)
    // The finish sends room before state, so the latest room frame is already here.
    const room = seats[1]?.log.findLast((frame) => frame.type === "room")
    expect(field(room, "phase")).toBe("finished")

    const rows = await runInDurableObject(roomStub(roomId), (_room, state) =>
      state.storage.sql.exec("SELECT * FROM results").toArray()
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ game_number: 1, winner: a.playerId, end_reason: "won" })
    const cardsLeft = rows[0]?.cards_left_json
    expect(typeof cardsLeft === "string" ? JSON.parse(cardsLeft) : null).toEqual({
      [a.playerId]: 0,
      [b.playerId]: 2,
    })

    const again = await createRoom(a.token)
    const rejoin = [await joinRoom(again, a.token), await joinRoom(again, b.token)]
    rejoin[0]?.send({ type: "start" })
    expect(field(await rejoin[0]?.next("state"), "event", "kind")).toBe("dealt")
  })
})

describe("D198 an OK on the server", () => {
  it("answers only the reader, so the others keep the line under their piles", async () => {
    const { roomId, seats, watcher, players } = await dealtTable(21)
    const [a, b] = players
    if (a === undefined || b === undefined) throw new Error("no players")
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: { [a.playerId]: ["red-1-1", "red-2-1"], [b.playerId]: ["green-1-1", "green-2-1"] },
        top: "red-7-1",
      })
      const notices = [{ playerId: b.playerId, reason: "caught" as const, count: 4 }]
      new RoomStore(state.storage).commit({ game: { ...game, notices } })
    })
    seats[1]?.send({ type: "move", move: { type: "ok" } })
    expect(field(await seats[1]?.next("state"), "view", "notices")).toEqual([])
    // The next frame everyone else gets is the play that follows, not one for the OK.
    seats[0]?.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    for (const socket of [seats[0], watcher]) {
      expect(field(await socket?.next("state"), "event", "kind")).toBe("played")
    }
  })
})

describe("D261 D262 a swap at the table", () => {
  it("shows the two players their new hands and everyone else only counts", async () => {
    const names = ["Player A", "Player B", "Player C", "Player D"]
    const [a, b, c, d] = await Promise.all(names.map(createPlayer))
    if (a === undefined || b === undefined || c === undefined || d === undefined) {
      throw new Error("no players")
    }
    const roomId = await createRoom(a.token)
    const seats: JoinedSocket[] = []
    for (const player of [a, b, c]) seats.push(await joinRoom(roomId, player.token))
    seats[0]?.send({ type: "start" })
    for (const seat of seats) await seat.next("state")
    const watcher = await joinRoom(roomId, d.token)
    await watcher.next("state")
    const aHand = ["red-1-1", "red-2-1"]
    const bHand = ["blue-5-1"]
    const cHand = ["green-3-1", "green-4-1", "green-6-1"]
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const hands = {
        [a.playerId]: ["swap-1", ...aHand],
        [b.playerId]: bHand,
        [c.playerId]: cHand,
      }
      new RoomStore(state.storage).commit({ game: stateWith({ hands, top: "red-9-1" }) })
    })

    const move = { type: "play", cardId: "swap-1", colour: "green", swapWith: c.playerId }
    seats[0]?.send({ type: "move", move })

    const expected = [cHand, bHand, aHand]
    for (const [index, socket] of [...seats, watcher].entries()) {
      const state = await socket.next("state")
      const own = expected[index] ?? []
      expect(field(state, "event", "kind")).toBe("swapped")
      expect(idsIn(state).filter((id) => id !== "swap-1" && !own.includes(id))).toEqual([])
      if (index < seats.length) expect(cardIds(field(state, "view", "hand"))).toEqual(own)
      else expect(field(state, "view", "hand")).toBeUndefined()
      const counts = list(field(state, "view", "players")).map((player) =>
        field(player, "cardCount")
      )
      expect(counts).toEqual([3, 1, 2])
    }
  })
})

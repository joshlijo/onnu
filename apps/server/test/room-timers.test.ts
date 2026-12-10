import { env } from "cloudflare:workers"
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { stateWith } from "@onnu/rules/testing"
import { directoryCalls } from "../src/directory-calls"
import { migrateRoom } from "../src/room-schema"
import { RoomStore } from "../src/room-store"
import { HOUR_MS, OWED_RECHECK_MS } from "../src/schedule/timer-facts"
import { ist } from "./ist"
import {
  createPlayer,
  createRoom,
  field,
  joinRoom,
  moveFrom,
  roomStub,
  seedRoom,
  type JoinedSocket,
} from "./socket"

const DEAL = ist("2027-11-27 10:00")

type SentPing = { playerId: string; payload: PingPayload }

// The real Directory, except that pings are recorded instead of sent (or throw).
async function recordPings(roomId: string, throws = false): Promise<SentPing[]> {
  const sent: SentPing[] = []
  await runInDurableObject(roomStub(roomId), (room) => {
    room.directory = (roomEnv) => ({
      ...directoryCalls(roomEnv),
      ping: (playerId, payload) => {
        sent.push({ playerId, payload })
        if (throws) throw new Error("push failed")
        return Promise.resolve()
      },
    })
  })
  return sent
}

// Room frames queue up from joins and presence; this reads them until one has `phase`.
async function phaseReaches(socket: JoinedSocket, phase: string): Promise<boolean> {
  for (;;) {
    if (field(await socket.next("room"), "phase") === phase) return true
  }
}

async function setClock(roomId: string, now: number): Promise<void> {
  await runInDurableObject(roomStub(roomId), (room) => {
    room.now = () => now
  })
}

function alarmAt(roomId: string): Promise<number | null> {
  return runInDurableObject(roomStub(roomId), (_room, state) => state.storage.getAlarm())
}

// A and B dealt at DEAL. `here` sockets report a visible page before the deal.
async function dealtGame(here: ("a" | "b")[], throws = false) {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  await seedRoom(roomId, 7)
  await setClock(roomId, DEAL)
  const sent = await recordPings(roomId, throws)
  const seats = { a: await joinRoom(roomId, a.token), b: await joinRoom(roomId, b.token) }
  for (const who of here) {
    seats[who].send({ type: "presence", visible: true })
    await seats.a.next("room")
    await seats.b.next("room")
  }
  seats.a.send({ type: "start" })
  const states = { a: await seats.a.next("state"), b: await seats.b.next("state") }
  const turn = field(states.a, "view", "turn") === a.playerId ? "a" : "b"
  const ids = { a: a.playerId, b: b.playerId }
  return { roomId, seats, states, sent, turn, other: turn === "a" ? "b" : "a", ids } as const
}

describe("D65 D67 timers on the Room", () => {
  it("D65 a deal sets an alarm for the reminder", async () => {
    const { roomId } = await dealtGame(["a", "b"])
    expect(await alarmAt(roomId)).toBe(DEAL + 4 * HOUR_MS)
  })

  it("D67 a move that passes the turn pings the away player once", async () => {
    const game = await dealtGame(["a", "b"])
    const { seats, sent, turn, other, ids } = game
    await runInDurableObject(roomStub(game.roomId), (_room, state) => {
      const hands = { [ids[turn]]: ["red-1-1", "red-2-1"], [ids[other]]: ["green-1-1", "blue-2-1"] }
      new RoomStore(state.storage).commit({
        game: stateWith({ hands, top: "red-7-1", turn: ids[turn] }),
      })
    })
    seats[other].send({ type: "presence", visible: false })
    await seats[turn].next("room")
    await setClock(game.roomId, DEAL + HOUR_MS)
    seats[turn].send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    expect(field(await seats[other].next("state"), "view", "turn")).toBe(ids[other])
    const actorName = turn === "a" ? "Player A" : "Player B"
    expect(sent).toEqual([
      {
        playerId: ids[other],
        payload: { kind: "turn", roomId: game.roomId, actorName, expiresAt: null, take: null },
      },
    ])
  })

  it("D201 a turn ping says what hit the player and how many", async () => {
    const game = await dealtGame(["a", "b"])
    const { seats, sent, turn, other, ids } = game
    await runInDurableObject(roomStub(game.roomId), (_room, state) => {
      const hands = {
        [ids[turn]]: ["kovam-1", "red-2-1", "red-3-1"],
        [ids[other]]: ["green-1-1", "blue-2-1"],
      }
      new RoomStore(state.storage).commit({
        game: stateWith({ hands, top: "red-7-1", turn: ids[turn] }),
      })
    })
    seats[other].send({ type: "presence", visible: false })
    await seats[turn].next("room")
    const move = { type: "play", cardId: "kovam-1", colour: "red", throwId: "red-2-1" }
    seats[turn].send({ type: "move", move })
    await seats[turn].next("state")
    expect(sent.map((ping) => ping.payload.take)).toEqual([{ reason: "kovam", count: 1 }])
    expect(JSON.stringify(sent)).not.toContain("red-2-1")
  })

  it("D63 a socket that closes makes its player away, and the next turn pings them", async () => {
    const game = await dealtGame(["a", "b"])
    const { seats, sent, turn, other, ids } = game
    await runInDurableObject(roomStub(game.roomId), (_room, state) => {
      const hands = { [ids[turn]]: ["red-1-1", "red-2-1"], [ids[other]]: ["green-1-1", "blue-2-1"] }
      new RoomStore(state.storage).commit({
        game: stateWith({ hands, top: "red-7-1", turn: ids[turn] }),
      })
    })
    seats[other].close()
    await seats[turn].next("room")
    seats[turn].send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    await seats[turn].next("state")
    expect(sent.map((ping) => [ping.playerId, ping.payload.kind])).toEqual([[ids[other], "turn"]])
  })

  it("nobody is pinged while both are here", async () => {
    const { seats, states, sent, turn } = await dealtGame(["a", "b"])
    seats[turn].send({ type: "move", move: moveFrom(field(states[turn], "view")) })
    await seats[turn].next("state")
    expect(sent).toEqual([])
  })

  it("a reminder alarm pings the away player", async () => {
    const { roomId, sent, turn, ids } = await dealtGame([])
    sent.length = 0
    await setClock(roomId, DEAL + 4 * HOUR_MS)
    expect(await runDurableObjectAlarm(roomStub(roomId))).toBe(true)
    expect(sent).toEqual([
      {
        playerId: ids[turn],
        payload: { kind: "reminder", roomId, actorName: null, expiresAt: null, take: null },
      },
    ])
  })

  it("going away with a reminder owed sends it", async () => {
    const { roomId, seats, sent, turn, ids } = await dealtGame(["a", "b"])
    // A15: a heartbeat a second before the reminder keeps the player here.
    await setClock(roomId, DEAL + 4 * HOUR_MS - 1000)
    seats[turn].send({ type: "presence", visible: true })
    await seats[turn].next("room")
    await setClock(roomId, DEAL + 4 * HOUR_MS)
    await runDurableObjectAlarm(roomStub(roomId))
    expect(sent).toEqual([])
    await setClock(roomId, DEAL + 4 * HOUR_MS + 30_000)
    seats[turn].send({ type: "presence", visible: false })
    await seats[turn].next("room")
    // The owed ping goes inside blockConcurrencyWhile, which this call waits behind.
    await alarmAt(roomId)
    expect(sent).toEqual([
      {
        playerId: ids[turn],
        payload: { kind: "reminder", roomId, actorName: null, expiresAt: null, take: null },
      },
    ])
  })

  it("A15 an owed reminder goes once the page falls silent", async () => {
    const { roomId, seats, sent, turn, ids } = await dealtGame(["a", "b"])
    await setClock(roomId, DEAL + 4 * HOUR_MS - 1000)
    seats[turn].send({ type: "presence", visible: true })
    await seats[turn].next("room")
    await setClock(roomId, DEAL + 4 * HOUR_MS)
    await runDurableObjectAlarm(roomStub(roomId))
    expect(sent).toEqual([])
    expect(await alarmAt(roomId)).toBe(DEAL + 4 * HOUR_MS + OWED_RECHECK_MS)
    await setClock(roomId, DEAL + 4 * HOUR_MS + OWED_RECHECK_MS)
    await runDurableObjectAlarm(roomStub(roomId))
    expect(sent).toEqual([
      {
        playerId: ids[turn],
        payload: { kind: "reminder", roomId, actorName: null, expiresAt: null, take: null },
      },
    ])
  })

  it("D68 a 02:00 alarm holds the ping and sets the next alarm for 08:00", async () => {
    const { roomId, sent } = await dealtGame([])
    sent.length = 0
    // The reminder falls due at 14:00; the alarm runs late, in quiet hours.
    await setClock(roomId, ist("2027-11-28 02:00"))
    await runDurableObjectAlarm(roomStub(roomId))
    expect(sent).toEqual([])
    expect(await alarmAt(roomId)).toBe(ist("2027-11-28 08:00"))
  })

  it("D66 72 hours after the last move the game expires for everyone, with a results row and the claim released", async () => {
    const { roomId, seats } = await dealtGame(["a", "b"])
    await setClock(roomId, DEAL + 72 * HOUR_MS)
    await runInDurableObject(roomStub(roomId), (_room, state) =>
      state.storage.setAlarm(DEAL + 72 * HOUR_MS)
    )
    await runDurableObjectAlarm(roomStub(roomId))
    for (const socket of [seats.a, seats.b]) {
      expect(await phaseReaches(socket, "finished")).toBe(true)
      const state = await socket.next("state")
      expect(field(state, "view", "endReason")).toBe("expired")
      expect(field(state, "event")).toBeNull()
    }
    const rows = await runInDurableObject(roomStub(roomId), (_room, state) =>
      state.storage.sql.exec("SELECT end_reason, finished_at FROM results").toArray()
    )
    expect(rows).toEqual([{ end_reason: "expired", finished_at: DEAL + 72 * HOUR_MS }])
    expect(await alarmAt(roomId)).toBeNull()
    const claims = await runInDurableObject(
      env.DIRECTORY.get(env.DIRECTORY.idFromName("directory")),
      (_directory, state) =>
        state.storage.sql.exec("SELECT room_id FROM open_games WHERE room_id = ?", roomId).toArray()
    )
    expect(claims).toEqual([])
  })

  it("a ping that throws does not fail the move", async () => {
    const { seats, states, turn, other, sent } = await dealtGame([], true)
    seats[turn].send({ type: "move", move: moveFrom(field(states[turn], "view")) })
    expect(field(await seats[other].next("state"), "event")).not.toBeNull()
    expect(sent.length).toBeGreaterThan(0)
  })

  it("an alarm after the game finished does nothing", async () => {
    const { roomId, sent } = await dealtGame([])
    sent.length = 0
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      state.storage.sql.exec("UPDATE room SET phase = 'finished'")
    })
    await setClock(roomId, DEAL + 4 * HOUR_MS)
    await runDurableObjectAlarm(roomStub(roomId))
    expect(sent).toEqual([])
    expect(await alarmAt(roomId)).toBeNull()
  })

  it("a rematch starts fresh timers", async () => {
    const { roomId, seats, ids } = await dealtGame(["a", "b"])
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      const game = stateWith({
        hands: { [ids.a]: ["red-1-1"], [ids.b]: ["green-1-1"] },
        top: "red-7-1",
      })
      new RoomStore(state.storage).commit({ game })
    })
    seats.a.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
    await seats.b.next("state")
    expect(await alarmAt(roomId)).toBeNull()
    const rematchAt = DEAL + 10 * HOUR_MS
    await setClock(roomId, rematchAt)
    seats.b.send({ type: "rematch" })
    expect(field(await seats.b.next("state"), "event", "kind")).toBe("dealt")
    expect(await alarmAt(roomId)).toBe(rematchAt + 4 * HOUR_MS)
  })

  it("the room schema migrates a v1 room, adding the timers", async () => {
    const { roomId } = await dealtGame(["a", "b"])
    const result = await runInDurableObject(roomStub(roomId), (_room, state) => {
      const sql = state.storage.sql
      // Version 1 had neither the timers table nor the tally column.
      sql.exec("DROP TABLE timers")
      sql.exec("ALTER TABLE results DROP COLUMN tallies_json")
      sql.exec("UPDATE schema_meta SET version = 1")
      migrateRoom(sql)
      return {
        version: sql.exec<{ version: number }>("SELECT version FROM schema_meta").one().version,
        timers: sql.exec("SELECT name FROM sqlite_master WHERE name = 'timers'").toArray().length,
      }
    })
    expect(result).toEqual({ version: 3, timers: 1 })
  })

  // A rollback to the version 2 build writes 2 back and leaves the tally column in place.
  it("starts a room again after a rollback lowered its version", async () => {
    const { roomId } = await dealtGame(["a", "b"])
    const version = await runInDurableObject(roomStub(roomId), (_room, state) => {
      const sql = state.storage.sql
      sql.exec("UPDATE schema_meta SET version = 2")
      migrateRoom(sql)
      return sql.exec<{ version: number }>("SELECT version FROM schema_meta").one().version
    })
    expect(version).toBe(3)
  })
})

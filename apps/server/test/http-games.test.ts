import { env, exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import type { GameSummary } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { DIRECTORY_NAME } from "../src/constants"
import type { RoomSummary } from "../src/room-summary"
import { toGames } from "../src/http-games"
import { createPlayer, createRoom, field, joinRoom, list, roomStub, setRoomClock } from "./socket"

const ORIGIN = "https://onnu.test"
// D38: the first game's first player is the seat the rng picks; an rng of 0 picks the
// host's seat. Deterministic, like a seeded rng.
const HOST_FIRST = 0

function getGames(token?: string): Promise<Response> {
  const headers: Record<string, string> = {}
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  return exports.default.fetch(`${ORIGIN}/api/games`, { headers })
}

async function gamesOf(token: string): Promise<unknown[]> {
  const response = await getGames(token)
  expect(response.status).toBe(200)
  return list(field(await response.json(), "games"))
}

// A room hosted by `host` (seat 1) with `guest` seated, dealt or left in the lobby.
async function roomWith(
  host: { token: string },
  guest: { token: string },
  options: { at: number; deal?: number }
): Promise<string> {
  const roomId = await createRoom(host.token)
  await setRoomClock(roomId, options.at)
  const hostSocket = await joinRoom(roomId, host.token)
  await joinRoom(roomId, guest.token)
  if (options.deal !== undefined) {
    const pick = options.deal
    await runInDurableObject(roomStub(roomId), (room) => {
      room.rng = () => pick
    })
    hostSocket.send({ type: "start" })
    await hostSocket.next("state")
  }
  return roomId
}

function summary(overrides: Partial<RoomSummary>): RoomSummary {
  return {
    roomId: "room",
    phase: "playing",
    members: [{ name: "Player B", avatar: "cat" }],
    turnPlayerId: "b",
    turnName: "Player B",
    role: "seat",
    changedAt: 0,
    ...overrides,
  }
}

describe("D91 GET /api/games", () => {
  it("no token is unknown_token, 401", async () => {
    const response = await getGames()
    expect(response.status).toBe(401)
    expect(field(await response.json(), "code")).toBe("unknown_token")
  })

  it("your turn first, then the newest change", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    const c = await createPlayer("Player C")
    // D36: one open game per set, so the two dealt rooms seat different pairs.
    const theirTurn = await roomWith(b, a, { at: 3000, deal: HOST_FIRST })
    const lobby = await roomWith(a, b, { at: 2000 })
    const yourTurn = await roomWith(a, c, { at: 1000, deal: HOST_FIRST })
    const games = await gamesOf(a.token)
    expect(games.map((game) => field(game, "roomId"))).toEqual([yourTurn, theirTurn, lobby])
    expect(games.map((game) => field(game, "status"))).toEqual(["your-turn", "their-turn", "lobby"])
    expect(games.map((game) => field(game, "turnName"))).toEqual(["Player A", "Player B", null])
    expect(field(games[0], "members")).toEqual([{ name: "Player C", avatar: "cat" }])
  })

  it("a room that reports finished is left out", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    const roomId = await roomWith(a, b, { at: 1000, deal: HOST_FIRST })
    // The Directory still says playing, as after a release that failed (best effort).
    await runInDurableObject(roomStub(roomId), (_room, state) => {
      state.storage.sql.exec("UPDATE room SET phase = 'finished'")
    })
    expect(await gamesOf(a.token)).toEqual([])
  })

  it("a failing room is left out, the rest list", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    const broken = await roomWith(a, b, { at: 1000 })
    const working = await roomWith(a, b, { at: 2000 })
    await runInDurableObject(roomStub(broken), (room) => {
      room.summaryFor = () => {
        throw new Error("room unreachable")
      }
    })
    const games = await gamesOf(a.token)
    expect(games.map((game) => field(game, "roomId"))).toEqual([working])
  })

  it("a Directory failure is try_again, 503", async () => {
    const a = await createPlayer("Player A")
    const directory = env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
    await runInDurableObject(directory, (instance) => {
      instance.listedRooms = () => {
        throw new Error("directory unreachable")
      }
    })
    const response = await getGames(a.token)
    // The shared Directory goes back to its class's method for the tests after this one.
    await runInDurableObject(directory, (instance) => {
      Reflect.deleteProperty(instance, "listedRooms")
    })
    expect(response.status).toBe(503)
    expect(field(await response.json(), "code")).toBe("try_again")
  })

  it("a watching player sees watching", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    const c = await createPlayer("Player C")
    const roomId = await roomWith(a, b, { at: 1000, deal: HOST_FIRST })
    await joinRoom(roomId, c.token)
    const games = await gamesOf(c.token)
    expect(games.map((game) => field(game, "status"))).toEqual(["watching"])
    expect(field(games[0], "turnName")).toBe("Player A")
  })
})

describe("D91 toGames", () => {
  it("maps role and phase to a status", () => {
    const games: GameSummary[] = toGames("a", [
      summary({ roomId: "r1", turnPlayerId: "a", turnName: "Player A" }),
      summary({ roomId: "r2" }),
      summary({ roomId: "r3", phase: "lobby", turnPlayerId: null, turnName: null }),
      summary({ roomId: "r4", role: "waiting" }),
    ])
    expect(games.map((game) => [game.roomId, game.status])).toEqual([
      ["r1", "your-turn"],
      ["r2", "their-turn"],
      ["r3", "lobby"],
      ["r4", "watching"],
    ])
  })

  it("drops finished rooms", () => {
    expect(toGames("a", [summary({ phase: "finished" })])).toEqual([])
  })

  it("sorts the caller's turn first, then by changedAt, newest first", () => {
    const games = toGames("a", [
      summary({ roomId: "old-theirs", changedAt: 1 }),
      summary({ roomId: "new-theirs", changedAt: 9 }),
      summary({ roomId: "old-mine", changedAt: 2, turnPlayerId: "a" }),
      summary({ roomId: "new-mine", changedAt: 8, turnPlayerId: "a" }),
    ])
    expect(games.map((game) => game.roomId)).toEqual([
      "new-mine",
      "old-mine",
      "new-theirs",
      "old-theirs",
    ])
  })

  it("a watcher is never on your turn, even if the ids match", () => {
    const [game] = toGames("a", [summary({ role: "waiting", turnPlayerId: "a" })])
    expect(game?.status).toBe("watching")
  })

  it("keeps at most 20, cut after the sort, so the caller's turn is never cut", () => {
    const theirs = Array.from({ length: 24 }, (_, index) =>
      summary({ roomId: `theirs-${String(index)}`, changedAt: 100 + index })
    )
    const games = toGames("a", [...theirs, summary({ roomId: "mine", turnPlayerId: "a" })])
    expect(games).toHaveLength(20)
    expect(games[0]?.roomId).toBe("mine")
  })

  it("keeps only the fields a client may see", () => {
    const [game] = toGames("a", [summary({ roomId: "r1" })])
    expect(game).toEqual({
      roomId: "r1",
      members: [{ name: "Player B", avatar: "cat" }],
      status: "their-turn",
      turnName: "Player B",
    })
  })
})

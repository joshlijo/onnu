import { exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import type { PlayerId } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { insertResult, type ResultRow } from "../src/room-results"
import { TEST_ORIGIN, theDirectory } from "./push"
import { createPlayer, createRoom, field, joinRoom, list, roomStub } from "./socket"
import { acceptedGuest, newLink } from "./welcome"

// The Directory is shared by every test here, so rows are dated well after any pair a test makes.
const LATER = 4_000_000_000_000
const NONE = { biggestStack: 0, mostDrawn: 0, timesCaught: 0 }
const EMPTY = { cards: [], stats: NONE, partnerAvatar: null }

type Seat = { playerId: string; token: string }

function getScore(token?: string): Promise<Response> {
  const headers: Record<string, string> =
    token === undefined ? {} : { authorization: `Bearer ${token}` }
  return exports.default.fetch(`${TEST_ORIGIN}/api/score`, { headers })
}

async function scoreOf(token: string): Promise<unknown> {
  return (await getScore(token)).json()
}

// A room these two have been dealt in (and the host ended), so the Directory knows it.
async function dealtRoom(a: Seat, b: Seat): Promise<string> {
  const roomId = await createRoom(a.token)
  const aSocket = await joinRoom(roomId, a.token)
  const bSocket = await joinRoom(roomId, b.token)
  aSocket.send({ type: "start" })
  await bSocket.next("state")
  aSocket.send({ type: "end-game" })
  await bSocket.next("state")
  return roomId
}

// Writes finished games straight into the room, each with the next game number.
async function record(
  roomId: string,
  seatIds: PlayerId[],
  games: { winner: PlayerId | null; finishedAt: number }[]
): Promise<void> {
  await runInDurableObject(roomStub(roomId), (_room, state) => {
    for (const { winner, finishedAt } of games) {
      const row: ResultRow = {
        setKey: [...seatIds].sort().join(","),
        seatIds,
        winner,
        cardsLeft: {},
        endReason: winner === null ? "expired" : "won",
        finishedAt,
        tallies: Object.fromEntries(seatIds.map((id) => [id, { ...NONE, mostDrawn: 3 }])),
      }
      state.storage.sql.exec("UPDATE room SET game_number = game_number + 1")
      insertResult(state.storage.sql, row)
    }
  })
}

async function twoPlayers() {
  return { a: await createPlayer("Player A"), b: await createPlayer("Player B") }
}

const winsOf = (body: unknown): unknown[] =>
  list(field(body, "cards")).map((card) =>
    list(field(card, "players")).map((player) => field(player, "wins"))
  )

describe("D180 GET /api/score", () => {
  it("adds up the games with a winner, with names and avatars", async () => {
    const { a, b } = await twoPlayers()
    const roomId = await dealtRoom(a, b)
    const seats = [a.playerId, b.playerId]
    await record(roomId, seats, [
      { winner: a.playerId, finishedAt: LATER + 1 },
      { winner: b.playerId, finishedAt: LATER + 2 },
      { winner: null, finishedAt: LATER + 3 },
      { winner: a.playerId, finishedAt: LATER + 4 },
    ])
    const response = await getScore(a.token)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      cards: [
        {
          players: [
            { id: a.playerId, name: "Player A", avatar: "cat", wins: 2 },
            { id: b.playerId, name: "Player B", avatar: "cat", wins: 1 },
          ],
          streak: 1,
          since: LATER + 1,
        },
      ],
      stats: { ...NONE, mostDrawn: 3 },
      partnerAvatar: null,
    })
  })

  it("is empty for someone who has finished nothing", async () => {
    const a = await createPlayer("Player A")
    expect(await scoreOf(a.token)).toEqual(EMPTY)
  })

  it("counts an ended game for nobody", async () => {
    const { a, b } = await twoPlayers()
    await dealtRoom(a, b)
    expect(await scoreOf(a.token)).toEqual(EMPTY)
  })

  it("refuses a caller with no token", async () => {
    const response = await getScore()
    expect(response.status).toBe(401)
    expect(field(await response.json(), "code")).toBe("unknown_token")
  })

  it("sends no cards, hands or set keys", async () => {
    const { a, b } = await twoPlayers()
    const roomId = await dealtRoom(a, b)
    await record(roomId, [a.playerId, b.playerId], [{ winner: a.playerId, finishedAt: LATER }])
    const text = await (await getScore(a.token)).text()
    for (const secret of ['"hand"', '"cardsLeft"', '"setKey"']) expect(text).not.toContain(secret)
  })
})

describe("D212 which rooms are asked", () => {
  it("fails whole when one dealt room cannot answer", async () => {
    const { a, b } = await twoPlayers()
    const working = await dealtRoom(a, b)
    const broken = await dealtRoom(a, b)
    await record(working, [a.playerId, b.playerId], [{ winner: a.playerId, finishedAt: LATER }])
    await runInDurableObject(roomStub(broken), (_room, state) => {
      state.storage.sql.exec("DROP TABLE results")
    })
    const response = await getScore(a.token)
    expect(response.status).toBe(503)
    expect(field(await response.json(), "code")).toBe("try_again")
  })

  it("never asks a room that was not dealt", async () => {
    const a = await createPlayer("Player A")
    const lobby = await createRoom(a.token)
    await joinRoom(lobby, a.token)
    await runInDurableObject(roomStub(lobby), (_room, state) => {
      state.storage.sql.exec("DROP TABLE members")
    })
    expect((await getScore(a.token)).status).toBe(200)
  })
})

describe("D180 counting from the welcome link", () => {
  it("drops every game finished up to the moment the link was used", async () => {
    const usedAt = 1_800_000_000_000
    const link = await newLink()
    await runInDurableObject(theDirectory(), (directory) => {
      directory.now = () => usedAt
    })
    const guest = await acceptedGuest(link.token)
    const a = link.sender
    const roomId = await dealtRoom(a, guest)
    await record(
      roomId,
      [a.playerId, guest.playerId],
      [
        { winner: a.playerId, finishedAt: usedAt - 1 },
        { winner: a.playerId, finishedAt: usedAt },
        { winner: guest.playerId, finishedAt: usedAt + 1 },
      ]
    )
    const body = await scoreOf(a.token)
    expect(winsOf(body)).toEqual([[0, 1]])
    expect(field(body, "partnerAvatar")).toBe("fox")
  })
})

import { describe, expect, it } from "vitest"
import { createPlayer, createRoom, joinRoom, roomStub, seedRoom, setRoomClock } from "./socket"

const SUMMARY_KEYS = ["changedAt", "members", "phase", "role", "roomId", "turnName", "turnPlayerId"]

async function lobbyOf(names: string[]) {
  const players = await Promise.all(names.map((name) => createPlayer(name)))
  const [host] = players
  if (host === undefined) throw new Error("no host")
  const roomId = await createRoom(host.token)
  const sockets = []
  for (const [index, player] of players.entries()) {
    await setRoomClock(roomId, 1000 + index)
    sockets.push(await joinRoom(roomId, player.token))
  }
  return { roomId, players, sockets }
}

describe("D90 a room summary for one player", () => {
  it("summaryFor a non-member is null", async () => {
    const { roomId } = await lobbyOf(["Player A"])
    const stranger = await createPlayer("Player C")
    expect(await roomStub(roomId).summaryFor(stranger.playerId)).toBeNull()
  })

  it("the lobby: other members in seat order, no turn, changedAt the latest join", async () => {
    const { roomId, players } = await lobbyOf(["Player A", "Player B", "Player C"])
    const [a] = players
    if (a === undefined) throw new Error("no player")
    expect(await roomStub(roomId).summaryFor(a.playerId)).toEqual({
      roomId,
      phase: "lobby",
      members: [
        { id: players[1]?.playerId, name: "Player B", avatar: "cat" },
        { id: players[2]?.playerId, name: "Player C", avatar: "cat" },
      ],
      turnPlayerId: null,
      turnName: null,
      role: "seat",
      changedAt: 1002,
    })
  })

  it("playing: turnPlayerId and turnName are the current player's, changedAt is lastMoveAt", async () => {
    const { roomId, players, sockets } = await lobbyOf(["Player A", "Player B"])
    const [a, b] = players
    const [hostSocket] = sockets
    if (a === undefined || b === undefined || hostSocket === undefined) throw new Error("setup")
    await seedRoom(roomId, 1)
    await setRoomClock(roomId, 5000)
    hostSocket.send({ type: "start" })
    await hostSocket.next("state")
    const summary = await roomStub(roomId).summaryFor(a.playerId)
    const turnPlayerId = summary?.turnPlayerId
    expect([a.playerId, b.playerId]).toContain(turnPlayerId)
    expect(summary?.turnName).toBe(turnPlayerId === a.playerId ? "Player A" : "Player B")
    expect(summary?.phase).toBe("playing")
    expect(summary?.changedAt).toBe(5000)
  })

  it("a waiting member's role is waiting", async () => {
    const { roomId, sockets } = await lobbyOf(["Player A", "Player B"])
    const [hostSocket] = sockets
    if (hostSocket === undefined) throw new Error("setup")
    hostSocket.send({ type: "start" })
    await hostSocket.next("state")
    const late = await createPlayer("Player C")
    await joinRoom(roomId, late.token)
    const summary = await roomStub(roomId).summaryFor(late.playerId)
    expect(summary?.role).toBe("waiting")
    expect(summary?.members.map((member) => member.name)).toEqual(["Player A", "Player B"])
  })

  it("nothing about cards is in the summary", async () => {
    const { roomId, players, sockets } = await lobbyOf(["Player A", "Player B"])
    const [a] = players
    const [hostSocket] = sockets
    if (a === undefined || hostSocket === undefined) throw new Error("setup")
    hostSocket.send({ type: "start" })
    await hostSocket.next("state")
    const summary = await roomStub(roomId).summaryFor(a.playerId)
    expect(Object.keys(summary ?? {}).sort()).toEqual(SUMMARY_KEYS)
    for (const member of summary?.members ?? []) {
      expect(Object.keys(member).sort()).toEqual(["avatar", "id", "name"])
    }
  })
})

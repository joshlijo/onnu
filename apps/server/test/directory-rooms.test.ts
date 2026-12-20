import { env } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { sha256Hex } from "../src/crypto"

const DAY_MS = 24 * 60 * 60 * 1000

// Its own object per test, so one test's rooms never list in another's.
function scratchDirectory(name: string) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(name))
}

async function playerIn(name: string) {
  const directory = scratchDirectory(name)
  const { playerId, token } = await directory.createPlayer("Player A", "cat")
  return { directory, playerId, tokenHash: await sha256Hex(token) }
}

async function setClock(name: string, now: number): Promise<void> {
  await runInDurableObject(scratchDirectory(name), (instance) => {
    instance.now = () => now
  })
}

// A real game has two players, so a room that plays is not the same people as a solo lobby.
async function addPartner(directory: ReturnType<typeof scratchDirectory>, roomId: string) {
  const { token } = await directory.createPlayer("Player B", "cat")
  await directory.enterRoom(await sha256Hex(token), roomId, "lobby")
}

describe("D89 the room index", () => {
  it("enterRoom returns the player and lists the room", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-1")
    expect(await directory.enterRoom(tokenHash, "room-1", "lobby")).toEqual({
      id: playerId,
      name: "Player A",
      avatar: "cat",
    })
    expect(await directory.listedRooms(playerId)).toEqual(["room-1"])
  })

  it("an unknown token records nothing", async () => {
    const directory = scratchDirectory("rooms-2")
    expect(await directory.enterRoom("no-such-hash", "room-2", "lobby")).toBeNull()
    const rows = await runInDurableObject(directory, (_instance, state) => [
      ...state.storage.sql.exec("SELECT * FROM rooms WHERE room_id = 'room-2'").toArray(),
      ...state.storage.sql.exec("SELECT * FROM room_members").toArray(),
    ])
    expect(rows).toEqual([])
  })

  it("a second enterRoom keeps one membership", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-3")
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    expect(await directory.listedRooms(playerId)).toEqual(["room-1"])
  })

  it("claimSet lists the room as playing and releaseSet drops it", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-4")
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await directory.claimSet("set-1", "room-1")
    const phase = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql.exec<{ phase: string }>("SELECT phase FROM rooms").one()
    )
    expect(phase).toEqual({ phase: "playing" })
    await directory.releaseSet("set-1", "room-1")
    expect(await directory.listedRooms(playerId)).toEqual([])
  })

  it("a failed claim leaves the room's phase alone", async () => {
    const { directory, tokenHash } = await playerIn("rooms-5")
    await directory.enterRoom(tokenHash, "room-2", "lobby")
    await directory.claimSet("set-1", "room-1")
    expect(await directory.claimSet("set-1", "room-2")).toEqual({ ok: false, roomId: "room-1" })
    const phase = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql
        .exec<{ phase: string }>("SELECT phase FROM rooms WHERE room_id = 'room-2'")
        .one()
    )
    expect(phase).toEqual({ phase: "lobby" })
  })

  it("a rematch claim lists the room again", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-6")
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await directory.claimSet("set-1", "room-1")
    await directory.releaseSet("set-1", "room-1")
    await directory.claimSet("set-1", "room-1")
    expect(await directory.listedRooms(playerId)).toEqual(["room-1"])
  })

  it("a hello in the same phase keeps the room's place; a new phase moves it", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-10")
    await setClock("rooms-10", 1)
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await setClock("rooms-10", 2)
    await directory.enterRoom(tokenHash, "room-2", "lobby")
    await addPartner(directory, "room-2")
    await setClock("rooms-10", 3)
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await addPartner(directory, "room-1")
    expect(await directory.listedRooms(playerId)).toEqual(["room-2", "room-1"])
    await directory.enterRoom(tokenHash, "room-1", "playing")
    expect(await directory.listedRooms(playerId)).toEqual(["room-1", "room-2"])
  })

  it("newest change first, at most twice the list (the Worker cuts it after the Rooms answer)", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-7")
    for (let index = 0; index < 41; index += 1) {
      await setClock("rooms-7", index + 1)
      await directory.enterRoom(tokenHash, `room-${String(index)}`, "lobby")
    }
    const listed = await directory.listedRooms(playerId)
    expect(listed).toHaveLength(40)
    expect(listed[0]).toBe("room-40")
    expect(listed).not.toContain("room-0")
  })
})

describe("D95 lobbies listed for 7 days", () => {
  it("a lobby drops off after 7 days, a playing room does not", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-8")
    await setClock("rooms-8", 0)
    await directory.enterRoom(tokenHash, "room-lobby", "lobby")
    await addPartner(directory, "room-lobby")
    await directory.enterRoom(tokenHash, "room-playing", "lobby")
    await addPartner(directory, "room-playing")
    await setClock("rooms-8", 1)
    await directory.claimSet("set-1", "room-playing")
    await setClock("rooms-8", 7 * DAY_MS - 1)
    expect(await directory.listedRooms(playerId)).toEqual(["room-playing", "room-lobby"])
    await setClock("rooms-8", 7 * DAY_MS)
    expect(await directory.listedRooms(playerId)).toEqual(["room-playing"])
  })

  it("entering an old lobby again does not list it again", async () => {
    const { directory, playerId, tokenHash } = await playerIn("rooms-9")
    await setClock("rooms-9", 0)
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    await setClock("rooms-9", 8 * DAY_MS)
    await directory.enterRoom(tokenHash, "room-1", "lobby")
    expect(await directory.listedRooms(playerId)).toEqual([])
  })
})

// D248: two players in their own Directory, each entering rooms by token hash.
async function pairIn(name: string) {
  const directory = scratchDirectory(name)
  const make = async (label: string) => {
    const { playerId, token } = await directory.createPlayer(label, "cat")
    return { playerId, tokenHash: await sha256Hex(token) }
  }
  return { directory, one: await make("Player A"), two: await make("Player B") }
}

describe("D248 a lobby hides while the same people have an open game", () => {
  it("the unstarted room of a pair is left off while their other room plays", async () => {
    const { directory, one, two } = await pairIn("hide-1")
    for (const member of [one, two]) {
      await directory.enterRoom(member.tokenHash, "welcome-room", "lobby")
      await directory.enterRoom(member.tokenHash, "game-room", "lobby")
    }
    await directory.claimSet("pair", "game-room")
    expect(await directory.listedRooms(one.playerId)).toEqual(["game-room"])
    expect(await directory.listedRooms(two.playerId)).toEqual(["game-room"])
  })

  it("lists the lobby again once the other game finishes", async () => {
    const { directory, one, two } = await pairIn("hide-2")
    for (const member of [one, two]) {
      await directory.enterRoom(member.tokenHash, "welcome-room", "lobby")
      await directory.enterRoom(member.tokenHash, "game-room", "lobby")
    }
    await directory.claimSet("pair", "game-room")
    await directory.releaseSet("pair", "game-room")
    expect(await directory.listedRooms(one.playerId)).toEqual(["welcome-room"])
  })

  it("a lobby with a third player is still listed", async () => {
    const { directory, one, two } = await pairIn("hide-3")
    const { token } = await directory.createPlayer("Player C", "cat")
    const third = await sha256Hex(token)
    for (const hash of [one.tokenHash, two.tokenHash]) {
      await directory.enterRoom(hash, "game-room", "lobby")
    }
    for (const hash of [one.tokenHash, two.tokenHash, third]) {
      await directory.enterRoom(hash, "trio-room", "lobby")
    }
    await directory.claimSet("pair", "game-room")
    expect(await directory.listedRooms(one.playerId)).toEqual(["game-room", "trio-room"])
  })
})

describe("D249 a lobby only you are in hides while you have an open game", () => {
  it("is left off while a game plays, and listed again when it finishes", async () => {
    const { directory, one, two } = await pairIn("solo-1")
    for (const member of [one, two]) {
      await directory.enterRoom(member.tokenHash, "game-room", "lobby")
    }
    await directory.enterRoom(one.tokenHash, "solo-room", "lobby")
    await directory.claimSet("pair", "game-room")
    expect(await directory.listedRooms(one.playerId)).toEqual(["game-room"])
    await directory.releaseSet("pair", "game-room")
    expect(await directory.listedRooms(one.playerId)).toEqual(["solo-room"])
  })

  it("is listed when you have no open game", async () => {
    const { directory, one } = await pairIn("solo-2")
    await directory.enterRoom(one.tokenHash, "solo-room", "lobby")
    expect(await directory.listedRooms(one.playerId)).toEqual(["solo-room"])
  })

  it("is hidden only for the player in it; the partner's own game does not count", async () => {
    const { directory, one, two } = await pairIn("solo-3")
    const { token } = await directory.createPlayer("Player C", "cat")
    const third = await sha256Hex(token)
    for (const hash of [two.tokenHash, third]) {
      await directory.enterRoom(hash, "game-room", "lobby")
    }
    await directory.claimSet("pair", "game-room")
    await directory.enterRoom(one.tokenHash, "solo-room", "lobby")
    expect(await directory.listedRooms(one.playerId)).toEqual(["solo-room"])
  })
})

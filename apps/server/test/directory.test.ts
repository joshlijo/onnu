import { env } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { DIRECTORY_NAME } from "../src/constants"
import { sha256Hex } from "../src/crypto"

function directory() {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

describe("D42 Directory schema", () => {
  it("records schema version 6", async () => {
    await directory().findPlayer("warm-up")
    const version = await runInDurableObject(directory(), (_instance, state) =>
      state.storage.sql.exec<{ version: number }>("SELECT version FROM schema_meta").one()
    )
    expect(version).toEqual({ version: 6 })
  })
})

describe("D35 device token", () => {
  it("stores only the token's hash", async () => {
    const { token } = await directory().createPlayer("Player A", "cat")
    // D77: the hash moved from players to devices; neither table may hold the token.
    const rows = await runInDurableObject(directory(), (_instance, state) => [
      ...state.storage.sql.exec("SELECT * FROM players").toArray(),
      ...state.storage.sql.exec("SELECT * FROM devices").toArray(),
    ])
    expect(rows.length).toBeGreaterThan(0)
    const values = rows.flatMap((row) => Object.values(row))
    expect(values).not.toContain(token)
    expect(values).toContain(await sha256Hex(token))
  })

  it("finds a player by the hash of their token", async () => {
    const { playerId, token } = await directory().createPlayer("Player B", "dog")
    expect(await directory().findPlayer(await sha256Hex(token))).toEqual({
      id: playerId,
      name: "Player B",
      avatar: "dog",
    })
  })

  it("finds nobody for an unknown hash", async () => {
    expect(await directory().findPlayer(await sha256Hex("not-a-token"))).toBeNull()
  })
})

describe("D36 one open game per set", () => {
  it("claims a free set", async () => {
    expect(await directory().claimSet("set-1", "room-1")).toEqual({ ok: true })
  })

  it("refuses a set held by another room and names it", async () => {
    await directory().claimSet("set-2", "room-1")
    expect(await directory().claimSet("set-2", "room-2")).toEqual({ ok: false, roomId: "room-1" })
  })

  it("lets the holding room claim again", async () => {
    await directory().claimSet("set-3", "room-1")
    expect(await directory().claimSet("set-3", "room-1")).toEqual({ ok: true })
  })

  it("frees the set when the holding room releases it", async () => {
    await directory().claimSet("set-4", "room-1")
    await directory().releaseSet("set-4", "room-1")
    expect(await directory().claimSet("set-4", "room-2")).toEqual({ ok: true })
  })

  it("releasing a claim that is gone does nothing", async () => {
    await expect(directory().releaseSet("set-5", "room-1")).resolves.toBeUndefined()
    expect(await directory().claimSet("set-5", "room-2")).toEqual({ ok: true })
  })

  it("does not release another room's claim", async () => {
    await directory().claimSet("set-6", "room-1")
    await directory().releaseSet("set-6", "room-2")
    expect(await directory().claimSet("set-6", "room-2")).toEqual({ ok: false, roomId: "room-1" })
  })
})

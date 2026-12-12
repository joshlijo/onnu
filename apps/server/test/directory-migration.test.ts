import { env } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { sha256Hex } from "../src/crypto"
import { migrateDirectory } from "../src/directory-schema"

// Its own object, so rebuilding its tables touches no other test's Directory.
function scratchDirectory(name: string) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(name))
}

const V1_PLAYERS = `CREATE TABLE players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
)`

// A Directory exactly as Plan 2 left it: schema version 1, a token hash on each player.
async function seedVersionOne(name: string, tokenHash: string): Promise<void> {
  await runInDurableObject(scratchDirectory(name), (_instance, state) => {
    const sql = state.storage.sql
    for (const table of [
      "players",
      "devices",
      "push_subscriptions",
      "link_codes",
      "room_members",
      "rooms",
      "welcome_links",
      "pair",
    ]) {
      sql.exec(`DROP TABLE IF EXISTS ${table}`)
    }
    sql.exec(V1_PLAYERS)
    sql.exec(
      "INSERT INTO players (id, name, avatar, token_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      "a",
      "Player A",
      "cat",
      tokenHash,
      1
    )
    sql.exec("UPDATE schema_meta SET version = 1")
  })
}

function columnsOf(sql: SqlStorage, table: string): string[] {
  return sql
    .exec<{ name: string }>(`SELECT name FROM pragma_table_info('${table}')`)
    .toArray()
    .map((column) => column.name)
}

describe("D77 devices", () => {
  it("a v1 Directory migrates to v2 and the old token still finds its player", async () => {
    const tokenHash = await sha256Hex("old-token")
    await seedVersionOne("migrate-1", tokenHash)
    await runInDurableObject(scratchDirectory("migrate-1"), (_instance, state) => {
      migrateDirectory(state.storage)
    })
    expect(await scratchDirectory("migrate-1").findPlayer(tokenHash)).toEqual({
      id: "a",
      name: "Player A",
      avatar: "cat",
    })
  })

  it("the migration runs once", async () => {
    await seedVersionOne("migrate-2", await sha256Hex("old-token"))
    const devices = await runInDurableObject(scratchDirectory("migrate-2"), (_instance, state) => {
      migrateDirectory(state.storage)
      migrateDirectory(state.storage)
      const sql = state.storage.sql
      return {
        version: sql.exec<{ version: number }>("SELECT version FROM schema_meta").one().version,
        rows: sql.exec("SELECT * FROM devices").toArray().length,
        players: sql.exec("SELECT * FROM players").toArray().length,
      }
    })
    expect(devices).toEqual({ version: 6, rows: 1, players: 1 })
  })

  it("players has no token_hash after the migration", async () => {
    await seedVersionOne("migrate-3", await sha256Hex("old-token"))
    const columns = await runInDurableObject(scratchDirectory("migrate-3"), (_instance, state) => {
      migrateDirectory(state.storage)
      return columnsOf(state.storage.sql, "players")
    })
    expect(columns).toEqual(["id", "name", "avatar", "created_at"])
  })

  it("a second device token finds the same player", async () => {
    const directory = scratchDirectory("devices-1")
    const { playerId } = await directory.createPlayer("Player A", "cat")
    const secondHash = await sha256Hex("second-device-token")
    await runInDurableObject(directory, (_instance, state) => {
      state.storage.sql.exec(
        "INSERT INTO devices (token_hash, player_id, created_at) VALUES (?, ?, ?)",
        secondHash,
        playerId,
        1
      )
    })
    expect(await directory.findPlayer(secondHash)).toEqual({
      id: playerId,
      name: "Player A",
      avatar: "cat",
    })
  })

  it("a new player gets one device", async () => {
    const directory = scratchDirectory("devices-2")
    const { playerId, token } = await directory.createPlayer("Player B", "dog")
    const rows = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql.exec("SELECT token_hash, player_id FROM devices").toArray()
    )
    expect(rows).toEqual([{ token_hash: await sha256Hex(token), player_id: playerId }])
  })

  it("a new player is stamped with the Directory's clock", async () => {
    const directory = scratchDirectory("devices-3")
    await runInDurableObject(directory, (instance) => {
      instance.now = () => 42
    })
    await directory.createPlayer("Player C", "fox")
    const stamps = await runInDurableObject(directory, (_instance, state) => [
      ...state.storage.sql.exec("SELECT created_at FROM players").toArray(),
      ...state.storage.sql.exec("SELECT created_at FROM devices").toArray(),
    ])
    expect(stamps).toEqual([{ created_at: 42 }, { created_at: 42 }])
  })
})

describe("D89 room index tables", () => {
  it("version 3 upgrades with empty room tables", async () => {
    // A fresh Directory is already on the latest version; rewind it to version 3.
    const found = await runInDurableObject(scratchDirectory("migrate-4"), (_instance, state) => {
      const sql = state.storage.sql
      sql.exec("DROP TABLE IF EXISTS room_members")
      sql.exec("DROP TABLE IF EXISTS rooms")
      sql.exec("DROP TABLE IF EXISTS welcome_links")
      sql.exec("DROP TABLE IF EXISTS pair")
      sql.exec("UPDATE schema_meta SET version = 3")
      migrateDirectory(state.storage)
      return {
        version: sql.exec<{ version: number }>("SELECT version FROM schema_meta").one().version,
        members: columnsOf(sql, "room_members"),
        rooms: columnsOf(sql, "rooms"),
        rows: [
          ...sql.exec("SELECT * FROM room_members").toArray(),
          ...sql.exec("SELECT * FROM rooms").toArray(),
        ],
      }
    })
    expect(found).toEqual({
      version: 6,
      members: ["room_id", "player_id", "joined_at"],
      rooms: ["room_id", "phase", "registered_at", "changed_at"],
      rows: [],
    })
  })

  it("version 4 upgrades to 5 and keeps its players and rooms", async () => {
    const found = await runInDurableObject(scratchDirectory("migrate-5"), (_instance, state) => {
      const sql = state.storage.sql
      sql.exec("INSERT INTO players (id, name, avatar, created_at) VALUES ('a', 'A', 'cat', 1)")
      sql.exec("INSERT INTO room_members (room_id, player_id, joined_at) VALUES ('r', 'a', 1)")
      sql.exec("DROP TABLE welcome_links")
      sql.exec("DROP TABLE pair")
      sql.exec("UPDATE schema_meta SET version = 4")
      migrateDirectory(state.storage)
      return {
        version: sql.exec<{ version: number }>("SELECT version FROM schema_meta").one().version,
        players: sql.exec("SELECT * FROM players").toArray().length,
        rooms: sql.exec("SELECT * FROM room_members").toArray().length,
        pair: columnsOf(sql, "pair"),
      }
    })
    expect(found).toEqual({
      version: 6,
      players: 1,
      rooms: 1,
      pair: ["id", "sender_id", "guest_id", "paired_at"],
    })
  })
  it("D221: version 5 drops the pet names and keeps the pair", async () => {
    const found = await runInDurableObject(scratchDirectory("migrate-6"), (_instance, state) => {
      const sql = state.storage.sql
      sql.exec("DROP TABLE pair")
      sql.exec(`CREATE TABLE pair (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        sender_id TEXT NOT NULL,
        guest_id TEXT NOT NULL,
        sender_calls TEXT NOT NULL,
        guest_calls TEXT NOT NULL,
        paired_at INTEGER NOT NULL
      )`)
      sql.exec("INSERT INTO pair VALUES (1, 'a', 'b', 'Pet B', 'Pet A', 7)")
      sql.exec("UPDATE schema_meta SET version = 5")
      migrateDirectory(state.storage)
      migrateDirectory(state.storage)
      return sql.exec("SELECT * FROM pair").toArray()
    })
    expect(found).toEqual([{ id: 1, sender_id: "a", guest_id: "b", paired_at: 7 }])
  })
})

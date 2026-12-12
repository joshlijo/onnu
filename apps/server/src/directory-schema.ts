import { readSchemaVersion, recordSchemaVersion } from "./schema-meta"

const SCHEMA_VERSION = 6

// D42: version 1, as Plan 2 made it. A fresh Directory still starts here, so every
// Directory takes the same path to the current version.
function createVersionOne(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL
  )`)
  sql.exec(`CREATE TABLE IF NOT EXISTS open_games (
    set_key TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    claimed_at INTEGER NOT NULL
  )`)
}

// D77: one token per device. SQLite cannot drop a UNIQUE column in place, so players is
// rebuilt without token_hash: create, copy, drop, rename.
function upgradeToVersionTwo(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE devices (
    token_hash TEXT PRIMARY KEY,
    player_id TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`)
  sql.exec(`INSERT INTO devices (token_hash, player_id, created_at)
    SELECT token_hash, id, created_at FROM players`)
  sql.exec(`CREATE TABLE players_v2 (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`)
  sql.exec(`INSERT INTO players_v2 (id, name, avatar, created_at)
    SELECT id, name, avatar, created_at FROM players`)
  sql.exec("DROP TABLE players")
  sql.exec("ALTER TABLE players_v2 RENAME TO players")
  // D70: one subscription per device.
  sql.exec(`CREATE TABLE push_subscriptions (
    token_hash TEXT PRIMARY KEY,
    endpoint TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`)
}

// D76: one-time link codes, stored only as their SHA-256.
function upgradeToVersionThree(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE link_codes (
    code_hash TEXT PRIMARY KEY,
    player_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`)
}

// D89: who is in which room, and each room's phase, for "Your games".
function upgradeToVersionFour(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE room_members (
    room_id TEXT NOT NULL,
    player_id TEXT NOT NULL,
    joined_at INTEGER NOT NULL,
    PRIMARY KEY (room_id, player_id)
  )`)
  sql.exec(`CREATE TABLE rooms (
    room_id TEXT PRIMARY KEY,
    phase TEXT NOT NULL,
    registered_at INTEGER NOT NULL,
    changed_at INTEGER NOT NULL
  )`)
}

// D176: welcome links, kept only as hashes. D194: the one pair they make.
function upgradeToVersionFive(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE welcome_links (
    token_hash TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    claim_hash TEXT,
    guest_id TEXT,
    room_id TEXT,
    used_at INTEGER
  )`)
  sql.exec(`CREATE TABLE pair (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    sender_id TEXT NOT NULL,
    guest_id TEXT NOT NULL,
    sender_calls TEXT NOT NULL,
    guest_calls TEXT NOT NULL,
    paired_at INTEGER NOT NULL
  )`)
}

// D221: pet names are gone. A column is dropped only if it is there.
function upgradeToVersionSix(sql: SqlStorage): void {
  for (const column of ["sender_calls", "guest_calls"]) {
    const found = sql.exec("SELECT 1 FROM pragma_table_info('pair') WHERE name = ?", column)
    if (found.toArray().length > 0) sql.exec(`ALTER TABLE pair DROP COLUMN ${column}`)
  }
}

// D42: runs on every start of the object. Each step runs once, in one transaction with
// its version, so a failure leaves the Directory on the version before it.
export function migrateDirectory(storage: DurableObjectStorage): void {
  const sql = storage.sql
  storage.transactionSync(() => {
    if (readSchemaVersion(sql) < 1) {
      createVersionOne(sql)
      recordSchemaVersion(sql, 1)
    }
    if (readSchemaVersion(sql) < 2) {
      upgradeToVersionTwo(sql)
      recordSchemaVersion(sql, 2)
    }
    if (readSchemaVersion(sql) < 3) {
      upgradeToVersionThree(sql)
      recordSchemaVersion(sql, 3)
    }
    if (readSchemaVersion(sql) < 4) {
      upgradeToVersionFour(sql)
      recordSchemaVersion(sql, 4)
    }
    if (readSchemaVersion(sql) < 5) {
      upgradeToVersionFive(sql)
      recordSchemaVersion(sql, 5)
    }
    if (readSchemaVersion(sql) < SCHEMA_VERSION) {
      upgradeToVersionSix(sql)
      recordSchemaVersion(sql, SCHEMA_VERSION)
    }
  })
}

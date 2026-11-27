import { recordSchemaVersion } from "./schema-meta"

const SCHEMA_VERSION = 1

// D42: the Directory's tables. Idempotent, so it runs on every start of the object.
export function migrateDirectory(sql: SqlStorage): void {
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
  recordSchemaVersion(sql, SCHEMA_VERSION)
}

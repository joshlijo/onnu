import { recordSchemaVersion } from "./schema-meta"

const SCHEMA_VERSION = 1

// D42: the Room's tables. Idempotent, so it runs on every start of the object.
export function migrateRoom(sql: SqlStorage): void {
  sql.exec(`CREATE TABLE IF NOT EXISTS room (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    room_id TEXT NOT NULL,
    host_id TEXT NOT NULL,
    rules_json TEXT NOT NULL,
    phase TEXT NOT NULL,
    seq INTEGER NOT NULL,
    game_number INTEGER NOT NULL
  )`)
  sql.exec(`CREATE TABLE IF NOT EXISTS members (
    player_id TEXT PRIMARY KEY,
    role TEXT NOT NULL,
    seat_index INTEGER,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    joined_at INTEGER NOT NULL
  )`)
  sql.exec(`CREATE TABLE IF NOT EXISTS game (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    state_json TEXT NOT NULL
  )`)
  sql.exec(`CREATE TABLE IF NOT EXISTS results (
    game_number INTEGER PRIMARY KEY,
    set_key TEXT NOT NULL,
    seat_ids_json TEXT NOT NULL,
    winner TEXT,
    cards_left_json TEXT NOT NULL,
    end_reason TEXT NOT NULL,
    finished_at INTEGER NOT NULL
  )`)
  recordSchemaVersion(sql, SCHEMA_VERSION)
}

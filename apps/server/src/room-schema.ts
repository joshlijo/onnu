import { recordSchemaVersion } from "./schema-meta"

const SCHEMA_VERSION = 3

// Asked of the table itself: a rollback to an older build lowers the recorded version and
// leaves the column, and adding it twice would stop the Room from ever starting again.
function hasColumn(sql: SqlStorage, table: string, column: string): boolean {
  const found = sql.exec("SELECT 1 FROM pragma_table_info(?) WHERE name = ?", table, column)
  return found.toArray().length > 0
}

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
  // Version 2, D65: one row of timer facts for the open game. Additive, so the same
  // idempotent create upgrades a version 1 room.
  sql.exec(`CREATE TABLE IF NOT EXISTS timers (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    facts_json TEXT NOT NULL
  )`)
  // Version 3, D214: each result keeps the game's tallies. Empty for the rows before it.
  if (!hasColumn(sql, "results", "tallies_json")) {
    sql.exec("ALTER TABLE results ADD COLUMN tallies_json TEXT")
  }
  recordSchemaVersion(sql, SCHEMA_VERSION)
}

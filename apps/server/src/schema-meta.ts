// D42, A7: Durable Object SQLite refuses PRAGMA user_version (SQLITE_AUTH), so each object
// keeps its schema version in a one-row table instead.
export function recordSchemaVersion(sql: SqlStorage, version: number): void {
  sql.exec(`CREATE TABLE IF NOT EXISTS schema_meta (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    version INTEGER NOT NULL
  )`)
  sql.exec(
    "INSERT INTO schema_meta (id, version) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET version = excluded.version",
    version
  )
}

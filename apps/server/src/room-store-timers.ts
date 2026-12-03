import { parseTimerFacts, serialiseTimerFacts, type TimerFacts } from "./schedule/timer-facts"

// D65: the one timers row of an open game, apart from the game state.
export function readTimerRow(sql: SqlStorage): TimerFacts | null {
  const [row] = sql
    .exec<{ facts_json: string }>("SELECT facts_json FROM timers WHERE id = 1")
    .toArray()
  return row === undefined ? null : parseTimerFacts(row.facts_json)
}

export function saveTimerRow(sql: SqlStorage, facts: TimerFacts | null): void {
  if (facts === null) {
    sql.exec("DELETE FROM timers")
    return
  }
  sql.exec(
    `INSERT INTO timers (id, facts_json) VALUES (1, ?)
     ON CONFLICT (id) DO UPDATE SET facts_json = excluded.facts_json`,
    serialiseTimerFacts(facts)
  )
}

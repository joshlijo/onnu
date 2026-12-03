import { setRoomPhase } from "./directory-rooms"

export type ClaimResult = { ok: true } | { ok: false; roomId: string }

// D36: succeeds when the set is free or already held by this room, so a retry is harmless.
// No await between the read and the write, so two claims cannot interleave. A claim marks
// the room playing in D89's index; a refused one leaves it alone.
export function claimSet(
  sql: SqlStorage,
  setKey: string,
  roomId: string,
  now: number
): ClaimResult {
  const [held] = sql
    .exec<{ room_id: string }>("SELECT room_id FROM open_games WHERE set_key = ?", setKey)
    .toArray()
  if (held !== undefined && held.room_id !== roomId) return { ok: false, roomId: held.room_id }
  if (held === undefined) {
    sql.exec(
      "INSERT INTO open_games (set_key, room_id, claimed_at) VALUES (?, ?, ?)",
      setKey,
      roomId,
      now
    )
  }
  setRoomPhase(sql, roomId, "playing", now)
  return { ok: true }
}

// Deletes only this room's claim; a claim that is gone is a no-op. D89: the room is finished.
export function releaseSet(sql: SqlStorage, setKey: string, roomId: string, now: number): void {
  sql.exec("DELETE FROM open_games WHERE set_key = ? AND room_id = ?", setKey, roomId)
  setRoomPhase(sql, roomId, "finished", now)
}

import type { Phase } from "@onnu/protocol"
import { DAY_MS, GAMES_LIST_LIMIT, LOBBY_LISTED_DAYS } from "./constants"

const INDEX_ROWS_PER_GAME = 2

// D89: a membership is kept once recorded (D43: nobody leaves). The room row keeps the time
// it was first registered, which D95 counts from, and takes the phase the caller sends.
export function recordMembership(
  sql: SqlStorage,
  roomId: string,
  playerId: string,
  phase: Phase,
  now: number
): void {
  sql.exec(
    "INSERT OR IGNORE INTO room_members (room_id, player_id, joined_at) VALUES (?, ?, ?)",
    roomId,
    playerId,
    now
  )
  setRoomPhase(sql, roomId, phase, now)
}

// D36, D89: inserts the room, or updates its phase. A claim marks it playing and a release
// finished; a room made before A21 is registered by whichever comes first. changed_at moves
// only with the phase, so a hello (every reconnect) does not reorder the list.
export function setRoomPhase(sql: SqlStorage, roomId: string, phase: Phase, now: number): void {
  sql.exec(
    `INSERT INTO rooms (room_id, phase, registered_at, changed_at) VALUES (?, ?, ?, ?)
      ON CONFLICT (room_id) DO UPDATE SET phase = excluded.phase,
        changed_at = CASE WHEN phase = excluded.phase THEN changed_at ELSE excluded.changed_at END`,
    roomId,
    phase,
    now,
    now
  )
}

// D248: true for a room whose members are exactly the members of a room that is playing, so a
// pair's unstarted room (the welcome room, D177) is not listed beside their game.
const SAME_PEOPLE_PLAYING = `EXISTS (
  SELECT 1 FROM rooms AS open WHERE open.phase = 'playing' AND open.room_id <> rooms.room_id
    AND NOT EXISTS (
      SELECT 1 FROM room_members AS mine WHERE mine.room_id = rooms.room_id
        AND mine.player_id NOT IN (SELECT player_id FROM room_members WHERE room_id = open.room_id))
    AND NOT EXISTS (
      SELECT 1 FROM room_members AS theirs WHERE theirs.room_id = open.room_id
        AND theirs.player_id NOT IN (SELECT player_id FROM room_members WHERE room_id = rooms.room_id)))`

// D249: a lobby with one recorded member (the caller) while the caller has a game playing.
const ONLY_YOU_WHILE_PLAYING = `(
  (SELECT COUNT(*) FROM room_members WHERE room_id = rooms.room_id) = 1
  AND EXISTS (
    SELECT 1 FROM room_members AS mine JOIN rooms AS open ON open.room_id = mine.room_id
      WHERE mine.player_id = ? AND open.phase = 'playing'))`

// D91, D95: open rooms only, a lobby only while it is under 7 days old, newest change first.
// Twice the list's length, because the Worker drops rows whose Room says otherwise and only
// then cuts to GAMES_LIST_LIMIT, so a stale row never pushes an open game off.
export function listedRoomIds(sql: SqlStorage, playerId: string, now: number): string[] {
  return sql
    .exec<{ room_id: string }>(
      `SELECT rooms.room_id FROM room_members JOIN rooms ON rooms.room_id = room_members.room_id
        WHERE room_members.player_id = ?
          AND (rooms.phase = 'playing' OR (rooms.phase = 'lobby' AND rooms.registered_at > ?
            AND NOT ${SAME_PEOPLE_PLAYING} AND NOT ${ONLY_YOU_WHILE_PLAYING}))
        ORDER BY rooms.changed_at DESC LIMIT ?`,
      playerId,
      now - LOBBY_LISTED_DAYS * DAY_MS,
      playerId,
      GAMES_LIST_LIMIT * INDEX_ROWS_PER_GAME
    )
    .toArray()
    .map((row) => row.room_id)
}

// D212: every room of theirs that has been dealt, so may hold a result. No limit: the
// score is all time.
export function dealtRoomsOf(sql: SqlStorage, playerId: string): string[] {
  return sql
    .exec<{ room_id: string }>(
      `SELECT rooms.room_id FROM room_members JOIN rooms ON rooms.room_id = room_members.room_id
        WHERE room_members.player_id = ? AND rooms.phase <> 'lobby'`,
      playerId
    )
    .toArray()
    .map((row) => row.room_id)
}

// D174: every room the player is in, whatever its phase, newest change first.
export function roomsOf(sql: SqlStorage, playerId: string, limit: number): string[] {
  return sql
    .exec<{ room_id: string }>(
      `SELECT rooms.room_id FROM room_members JOIN rooms ON rooms.room_id = room_members.room_id
        WHERE room_members.player_id = ? ORDER BY rooms.changed_at DESC LIMIT ?`,
      playerId,
      limit
    )
    .toArray()
    .map((row) => row.room_id)
}

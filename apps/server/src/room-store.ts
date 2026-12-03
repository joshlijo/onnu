import {
  DEFAULT_ROOM_RULES,
  parseGameState,
  parseRoomRules,
  type GameState,
  type PlayerId,
  type RoomRules,
} from "@onnu/rules"
import type { Player } from "./directory"
import type { LastResult } from "./first-player"
import { insertResult, readLastResult, type ResultRow } from "./room-results"
import type { Phase } from "@onnu/protocol"
import { parseTimerFacts, serialiseTimerFacts, type TimerFacts } from "./schedule/timer-facts"

type RoomRow = {
  roomId: string
  hostId: PlayerId
  rules: RoomRules
  phase: Phase
  seq: number
  gameNumber: number
}

type Role = "seat" | "waiting"

type MemberRow = { id: PlayerId; name: string; avatar: string; role: Role }

type RoomChange = {
  game?: GameState
  phase?: Phase
  rules?: RoomRules
  result?: ResultRow
  promote?: PlayerId[]
}

type StoredRoom = {
  room_id: string
  host_id: string
  rules_json: string
  phase: string
  seq: number
  game_number: number
}

function parsePhase(value: string): Phase | null {
  return value === "lobby" || value === "playing" || value === "finished" ? value : null
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

// D42: the Room's SQL. Every stored JSON value is parsed on read, never cast.
export class RoomStore {
  constructor(private readonly storage: DurableObjectStorage) {}

  private get sql(): SqlStorage {
    return this.storage.sql
  }

  // False when the room already exists, so a second create changes nothing.
  createRoom(roomId: string, hostId: PlayerId): boolean {
    if (this.readRoom() !== null) return false
    this.sql.exec(
      `INSERT INTO room (id, room_id, host_id, rules_json, phase, seq, game_number)
       VALUES (1, ?, ?, ?, 'lobby', 0, 0)`,
      roomId,
      hostId,
      JSON.stringify(DEFAULT_ROOM_RULES)
    )
    return true
  }

  // Read-only, so asking about a room that was never created writes nothing.
  isCreated(): boolean {
    return (
      this.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'room'")
        .toArray().length > 0
    )
  }

  readRoom(): RoomRow | null {
    if (!this.isCreated()) return null
    const [row] = this.sql.exec<StoredRoom>("SELECT * FROM room WHERE id = 1").toArray()
    if (row === undefined) return null
    const rules = parseRoomRules(parseJson(row.rules_json))
    const phase = parsePhase(row.phase)
    if (rules === null || phase === null) return null
    return {
      roomId: row.room_id,
      hostId: row.host_id,
      rules,
      phase,
      seq: row.seq,
      gameNumber: row.game_number,
    }
  }

  // Seats in seat order, then waiting members in join order (rowid, since the clock does
  // not move within one request).
  members(): MemberRow[] {
    return this.sql
      .exec<{ player_id: string; name: string; avatar: string; role: string }>(
        `SELECT player_id, name, avatar, role FROM members
         ORDER BY role = 'waiting', seat_index, rowid`
      )
      .toArray()
      .map((row) => ({
        id: row.player_id,
        name: row.name,
        avatar: row.avatar,
        role: row.role === "seat" ? "seat" : "waiting",
      }))
  }

  addMember(player: Player, role: Role, joinedAt: number): void {
    const seatIndex = role === "seat" ? this.seatCount() : null
    this.sql.exec(
      `INSERT INTO members (player_id, role, seat_index, name, avatar, joined_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      player.id,
      role,
      seatIndex,
      player.name,
      player.avatar,
      joinedAt
    )
  }

  // D90: the time the newest member joined, or null with no members.
  latestJoinAt(): number | null {
    return this.sql.exec<{ at: number | null }>("SELECT MAX(joined_at) AS at FROM members").one().at
  }

  lastResult(): LastResult | null {
    return readLastResult(this.sql)
  }

  readGame(): GameState | null {
    const [row] = this.sql
      .exec<{ state_json: string }>("SELECT state_json FROM game WHERE id = 1")
      .toArray()
    return row === undefined ? null : parseGameState(parseJson(row.state_json))
  }

  // D65: the open game's timer facts, or null when there are none (or the row is bad).
  readTimers(): TimerFacts | null {
    const [row] = this.sql
      .exec<{ facts_json: string }>("SELECT facts_json FROM timers WHERE id = 1")
      .toArray()
    return row === undefined ? null : parseTimerFacts(row.facts_json)
  }

  // Timers are not game state, so saving them does not move seq. Null deletes the row.
  saveTimers(facts: TimerFacts | null): void {
    if (facts === null) {
      this.sql.exec("DELETE FROM timers")
      return
    }
    this.sql.exec(
      `INSERT INTO timers (id, facts_json) VALUES (1, ?)
       ON CONFLICT (id) DO UPDATE SET facts_json = excluded.facts_json`,
      serialiseTimerFacts(facts)
    )
  }

  // D42: every change and its seq land in one transaction. Moving into "playing" is a new
  // deal, so it also counts the game. Returns the new seq.
  commit(change: RoomChange): number {
    return this.storage.transactionSync(() => {
      const sql = this.sql
      for (const playerId of change.promote ?? []) {
        sql.exec(
          "UPDATE members SET role = 'seat', seat_index = ? WHERE player_id = ?",
          this.seatCount(),
          playerId
        )
      }
      if (change.game !== undefined) {
        sql.exec(
          `INSERT INTO game (id, state_json) VALUES (1, ?)
           ON CONFLICT (id) DO UPDATE SET state_json = excluded.state_json`,
          JSON.stringify(change.game)
        )
      }
      if (change.rules !== undefined) {
        sql.exec("UPDATE room SET rules_json = ? WHERE id = 1", JSON.stringify(change.rules))
      }
      if (change.phase === "playing") sql.exec("UPDATE room SET game_number = game_number + 1")
      if (change.phase !== undefined) sql.exec("UPDATE room SET phase = ?", change.phase)
      if (change.result !== undefined) insertResult(sql, change.result)
      return sql
        .exec<{ seq: number }>("UPDATE room SET seq = seq + 1 WHERE id = 1 RETURNING seq")
        .one().seq
    })
  }

  private seatCount(): number {
    return this.sql
      .exec<{ n: number }>("SELECT COUNT(*) AS n FROM members WHERE role = 'seat'")
      .one().n
  }
}

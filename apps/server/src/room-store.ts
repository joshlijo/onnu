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
import { insertResult, readLastResult, readWins, type ResultRow } from "./room-results"
import type { Phase } from "@onnu/protocol"
import type { TimerFacts } from "./schedule/timer-facts"
import {
  insertMember,
  latestJoinAt,
  readMembers,
  seatCount,
  updateMemberRow,
  type MemberRow,
  type Role,
} from "./room-store-members"
import { readTimerRow, saveTimerRow } from "./room-store-timers"

type RoomRow = {
  roomId: string
  hostId: PlayerId
  rules: RoomRules
  phase: Phase
  seq: number
  gameNumber: number
}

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

  members(): MemberRow[] {
    return readMembers(this.sql)
  }

  addMember(player: Player, role: Role, joinedAt: number): void {
    insertMember(this.sql, player, role, joinedAt)
  }

  updateMember(player: Player): boolean {
    return updateMemberRow(this.sql, player)
  }

  // D90: the time the newest member joined, or null with no members.
  latestJoinAt(): number | null {
    return latestJoinAt(this.sql)
  }

  lastResult(): LastResult | null {
    return readLastResult(this.sql)
  }

  // D162: wins per seated player for the result card.
  wins(seatIds: PlayerId[]): Record<PlayerId, number> {
    return readWins(this.sql, seatIds)
  }

  readGame(): GameState | null {
    const [row] = this.sql
      .exec<{ state_json: string }>("SELECT state_json FROM game WHERE id = 1")
      .toArray()
    return row === undefined ? null : parseGameState(parseJson(row.state_json))
  }

  // D65: the open game's timer facts, or null when there are none (or the row is bad).
  readTimers(): TimerFacts | null {
    return readTimerRow(this.sql)
  }

  // Timers are not game state, so saving them does not move seq. Null deletes the row.
  saveTimers(facts: TimerFacts | null): void {
    saveTimerRow(this.sql, facts)
  }

  // D42: every change and its seq land in one transaction. Moving into "playing" is a new
  // deal, so it also counts the game. Returns the new seq.
  commit(change: RoomChange): number {
    return this.storage.transactionSync(() => {
      const sql = this.sql
      for (const playerId of change.promote ?? []) {
        sql.exec(
          "UPDATE members SET role = 'seat', seat_index = ? WHERE player_id = ?",
          seatCount(sql),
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
}

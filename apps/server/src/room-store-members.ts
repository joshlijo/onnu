import type { PlayerId } from "@onnu/rules"
import type { Player } from "./directory"

export type Role = "seat" | "waiting"

export type MemberRow = { id: PlayerId; name: string; avatar: string; role: Role }

export function seatCount(sql: SqlStorage): number {
  return sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM members WHERE role = 'seat'").one().n
}

// Seats in seat order, then waiting members in join order (rowid, since the clock does
// not move within one request).
export function readMembers(sql: SqlStorage): MemberRow[] {
  return sql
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

export function insertMember(sql: SqlStorage, player: Player, role: Role, joinedAt: number): void {
  const seatIndex = role === "seat" ? seatCount(sql) : null
  sql.exec(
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
export function latestJoinAt(sql: SqlStorage): number | null {
  return sql.exec<{ at: number | null }>("SELECT MAX(joined_at) AS at FROM members").one().at
}

// D174: true only when the stored name or avatar differed.
export function updateMemberRow(sql: SqlStorage, player: Player): boolean {
  const changed = sql
    .exec(
      `UPDATE members SET name = ?, avatar = ?
        WHERE player_id = ? AND (name <> ? OR avatar <> ?) RETURNING player_id`,
      player.name,
      player.avatar,
      player.id,
      player.name,
      player.avatar
    )
    .toArray()
  return changed.length > 0
}

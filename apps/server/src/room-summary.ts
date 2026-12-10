import type { Phase } from "@onnu/protocol"
import type { RoomStore } from "./room-store"

// D90: what "Your games" needs from one Room, for one player. Ids, names and avatars only:
// no card, hand or card count leaves the Room (D29).
export type RoomSummary = {
  roomId: string
  phase: Phase
  members: { id: string; name: string; avatar: string }[]
  turnPlayerId: string | null
  turnName: string | null
  role: "seat" | "waiting"
  changedAt: number
}

// Null for a player who is not a member, so a stale or forged index row learns nothing.
export function roomSummary(store: RoomStore, playerId: string): RoomSummary | null {
  const room = store.readRoom()
  const members = store.members()
  const caller = members.find((member) => member.id === playerId)
  if (room === null || caller === undefined) return null
  const game = room.phase === "playing" ? store.readGame() : null
  const turnPlayerId = game?.turn ?? null
  const turnName = members.find((member) => member.id === turnPlayerId)?.name ?? null
  return {
    roomId: room.roomId,
    phase: room.phase,
    members: members
      .filter((member) => member.id !== playerId)
      .map(({ id, name, avatar }) => ({ id, name, avatar })),
    turnPlayerId,
    turnName,
    role: caller.role,
    changedAt: (game === null ? null : store.readTimers()?.lastMoveAt) ?? store.latestJoinAt() ?? 0,
  }
}

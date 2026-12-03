import { MAX_PLAYERS, type PlayerId } from "@onnu/rules"
import type { Phase } from "@onnu/protocol"
import type { Player } from "./directory"
import type { RoomStore } from "./room-store"

// D43: a player joins a room once. They take a seat in the lobby while one is free, else
// they wait (D39). A8: one seat stays free for the host until they join.
export function joinOnce(
  store: RoomStore,
  hostId: PlayerId,
  phase: Phase,
  player: Player,
  now: number
): void {
  const members = store.members()
  if (members.some((member) => member.id === player.id)) return
  const seats = members.filter((member) => member.role === "seat").length
  const hostAway = player.id !== hostId && !members.some((member) => member.id === hostId)
  const free = MAX_PLAYERS - seats - (hostAway ? 1 : 0)
  const seated = phase === "lobby" && free > 0
  store.addMember(player, seated ? "seat" : "waiting", now)
}

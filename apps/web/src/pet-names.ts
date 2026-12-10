import type { GameSummary, Pair, RoomFrame } from "@onnu/protocol"

// D175, D195: on screen your partner goes by the name you call them. The server sends real
// names; the swap is by player id.
function shown(pair: Pair, id: string | null, name: string): string {
  return id === pair.partnerId ? pair.youCall : name
}

export function renameRoom(room: RoomFrame, pair: Pair | null): RoomFrame {
  if (pair === null) return room
  const rename = (members: RoomFrame["seats"]): RoomFrame["seats"] =>
    members.map((member) => ({ ...member, name: shown(pair, member.id, member.name) }))
  return { ...room, seats: rename(room.seats), waiting: rename(room.waiting) }
}

export function renameGames(games: GameSummary[], pair: Pair | null): GameSummary[] {
  if (pair === null) return games
  return games.map((game) => ({
    ...game,
    members: game.members.map((member) => ({
      ...member,
      name: shown(pair, member.id, member.name),
    })),
    turnName: game.turnName === null ? null : shown(pair, game.turnId, game.turnName),
  }))
}

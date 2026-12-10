import type { GameStatus, GameSummary } from "@onnu/protocol"
import { GAMES_LIST_LIMIT } from "./constants"
import type { Player } from "./directory"
import { directory } from "./directory-calls"
import type { RoomSummary } from "./room-summary"

function statusOf(callerId: string, summary: RoomSummary): GameStatus {
  if (summary.role === "waiting") return "watching"
  if (summary.phase === "lobby") return "lobby"
  return summary.turnPlayerId === callerId ? "your-turn" : "their-turn"
}

// D91: the Room's phase wins over the Directory's, so a room that has finished is dropped
// even when its release never reached the index. The caller's turn first, then newest, and
// the cut to GAMES_LIST_LIMIT comes last.
export function toGames(callerId: string, summaries: RoomSummary[]): GameSummary[] {
  return summaries
    .filter((summary) => summary.phase !== "finished")
    .map((summary) => ({ summary, status: statusOf(callerId, summary) }))
    .sort(
      (one, other) =>
        Number(other.status === "your-turn") - Number(one.status === "your-turn") ||
        other.summary.changedAt - one.summary.changedAt
    )
    .map(({ summary, status }) => ({
      roomId: summary.roomId,
      members: summary.members,
      status,
      turnId: summary.turnPlayerId,
      turnName: summary.turnName,
    }))
    .slice(0, GAMES_LIST_LIMIT)
}

// D91: the Directory lists the rooms, then every Room is asked at once. A Room that fails
// or answers null is left out; a Directory failure is the caller's to handle (A8).
export async function gamesFor(player: Player, env: Env): Promise<GameSummary[]> {
  const roomIds = await directory(env).listedRooms(player.id)
  const answers = await Promise.allSettled(
    roomIds.map((roomId) => env.ROOM.get(env.ROOM.idFromName(roomId)).summaryFor(player.id))
  )
  const summaries = answers.flatMap((answer) =>
    answer.status === "fulfilled" && answer.value !== null ? [answer.value] : []
  )
  return toGames(player.id, summaries)
}

import type { GameStatus, GameSummary, GamesList } from "@onnu/protocol"
import { shaped } from "./shaped"

const GAME_STATUSES: readonly GameStatus[] = ["your-turn", "their-turn", "lobby", "watching"]

function readGameMember(value: unknown): GameSummary["members"][number] | null {
  const body = shaped(value, ["id", "name", "avatar"])
  if (body === null) return null
  const { id, name, avatar } = body
  const valid = typeof id === "string" && typeof name === "string" && typeof avatar === "string"
  return valid ? { id, name, avatar } : null
}

// Every item read, or null if any one is not the right shape.
function readAll<T>(values: unknown[], read: (value: unknown) => T | null): T[] | null {
  const known = values.flatMap((value) => {
    const item = read(value)
    return item === null ? [] : [item]
  })
  return known.length === values.length ? known : null
}

function readGameSummary(value: unknown): GameSummary | null {
  const body = shaped(value, ["roomId", "members", "status", "turnId", "turnName"])
  if (body === null || !Array.isArray(body.members)) return null
  const { roomId, turnId, turnName } = body
  const members = readAll(body.members, readGameMember)
  const status = GAME_STATUSES.find((known) => known === body.status)
  // D92: "<name>'s turn" needs a name.
  const named = typeof turnName === "string" || (turnName === null && status !== "their-turn")
  const identified = typeof turnId === "string" || turnId === null
  const valid = typeof roomId === "string" && named && identified
  return valid && members !== null && status !== undefined
    ? { roomId, members, status, turnId, turnName }
    : null
}

// D91: one bad game spoils the body, as with every other shape here.
export function readGamesBody(value: unknown): GamesList | null {
  const games = shaped(value, ["games"])?.games
  const read = Array.isArray(games) ? readAll(games, readGameSummary) : null
  return read === null ? null : { games: read }
}

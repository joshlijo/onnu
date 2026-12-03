import type { GameStatus, GameSummary, GamesList } from "@onnu/protocol"
import { shaped } from "./shaped"

const GAME_STATUSES: readonly GameStatus[] = ["your-turn", "their-turn", "lobby", "watching"]

function readGameMember(value: unknown): { name: string; avatar: string } | null {
  const body = shaped(value, ["name", "avatar"])
  if (body === null) return null
  const { name, avatar } = body
  return typeof name === "string" && typeof avatar === "string" ? { name, avatar } : null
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
  const body = shaped(value, ["roomId", "members", "status", "turnName"])
  if (body === null || !Array.isArray(body.members)) return null
  const { roomId, turnName } = body
  const members = readAll(body.members, readGameMember)
  const status = GAME_STATUSES.find((known) => known === body.status)
  // D92: "<name>'s turn" needs a name.
  const named = typeof turnName === "string" || (turnName === null && status !== "their-turn")
  const valid = typeof roomId === "string" && named
  return valid && members !== null && status !== undefined
    ? { roomId, members, status, turnName }
    : null
}

// D91: one bad game spoils the body, as with every other shape here.
export function readGamesBody(value: unknown): GamesList | null {
  const games = shaped(value, ["games"])?.games
  const read = Array.isArray(games) ? readAll(games, readGameSummary) : null
  return read === null ? null : { games: read }
}

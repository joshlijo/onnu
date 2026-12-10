import type { FunStats, Score, ScoreCard, ScorePlayer } from "@onnu/protocol"
import { shaped } from "../shaped"

// Your own card has you and at least one other.
const FEWEST_PLAYERS = 2

// Every item read, or null if any one is not the right shape.
function readAll<T>(values: unknown, read: (value: unknown) => T | null): T[] | null {
  if (!Array.isArray(values)) return null
  const known = values.flatMap((value) => {
    const item = read(value)
    return item === null ? [] : [item]
  })
  return known.length === values.length ? known : null
}

function readPlayer(value: unknown): ScorePlayer | null {
  const body = shaped(value, ["id", "name", "avatar", "wins"])
  if (body === null) return null
  const { id, name, avatar, wins } = body
  const named = typeof id === "string" && typeof name === "string" && typeof avatar === "string"
  return named && typeof wins === "number" ? { id, name, avatar, wins } : null
}

function readCard(value: unknown): ScoreCard | null {
  const body = shaped(value, ["players", "streak", "since"])
  if (body === null) return null
  const { streak, since } = body
  const players = readAll(body.players, readPlayer)
  if (players === null || players.length < FEWEST_PLAYERS) return null
  return typeof streak === "number" && typeof since === "number" ? { players, streak, since } : null
}

function readStats(value: unknown): FunStats | null {
  const body = shaped(value, ["biggestStack", "mostDrawn", "timesCaught"])
  if (body === null) return null
  const { biggestStack, mostDrawn, timesCaught } = body
  return typeof biggestStack === "number" &&
    typeof mostDrawn === "number" &&
    typeof timesCaught === "number"
    ? { biggestStack, mostDrawn, timesCaught }
    : null
}

// GET /api/score.
export function readScoreBody(value: unknown): Score | null {
  const body = shaped(value, ["cards", "stats", "partnerAvatar"])
  if (body === null) return null
  const { partnerAvatar } = body
  const cards = readAll(body.cards, readCard)
  const stats = readStats(body.stats)
  if (cards === null || stats === null) return null
  return typeof partnerAvatar === "string" || partnerAvatar === null
    ? { cards, stats, partnerAvatar }
    : null
}

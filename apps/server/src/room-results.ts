import { isRecord, type EndReason, type GameState, type PlayerId, type Tally } from "@onnu/rules"
import type { LastResult } from "./first-player"
import { setKeyFor } from "./set-key"

// D37: one row per finished game.
export type ResultRow = {
  setKey: string
  seatIds: PlayerId[]
  winner: PlayerId | null
  cardsLeft: Record<PlayerId, number>
  endReason: EndReason
  finishedAt: number
  tallies: Record<PlayerId, Tally>
}

// The game number comes from the room row, so it is the game that just finished.
export function insertResult(sql: SqlStorage, result: ResultRow): void {
  sql.exec(
    `INSERT INTO results (game_number, set_key, seat_ids_json, winner, cards_left_json,
       end_reason, finished_at, tallies_json)
     SELECT game_number, ?, ?, ?, ?, ?, ?, ? FROM room WHERE id = 1`,
    result.setKey,
    JSON.stringify(result.seatIds),
    result.winner,
    JSON.stringify(result.cardsLeft),
    result.endReason,
    result.finishedAt,
    JSON.stringify(result.tallies)
  )
}

function parseCardsLeft(text: string): Record<PlayerId, number> | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(value)) return null
  const counts: Record<PlayerId, number> = {}
  for (const [id, cards] of Object.entries(value)) {
    if (typeof cards !== "number" || !Number.isInteger(cards) || cards < 0) return null
    counts[id] = cards
  }
  return counts
}

// D38: the hands at the end of the latest game. A bad row reads as no result.
export function readLastResult(sql: SqlStorage): LastResult | null {
  const [row] = sql
    .exec<{
      cards_left_json: string
    }>("SELECT cards_left_json FROM results ORDER BY game_number DESC LIMIT 1")
    .toArray()
  const cardsLeft = row === undefined ? null : parseCardsLeft(row.cards_left_json)
  return cardsLeft === null ? null : { cardsLeft }
}

// D162: wins per seated player across the room's games. A game with no winner counts for
// nobody, and a winner who has left the room is not listed.
export function readWins(sql: SqlStorage, seatIds: PlayerId[]): Record<PlayerId, number> {
  const rows = sql
    .exec<{
      winner: string
      n: number
    }>("SELECT winner, COUNT(*) AS n FROM results WHERE winner IS NOT NULL GROUP BY winner")
    .toArray()
  const counted = new Map(rows.map((row) => [row.winner, row.n]))
  return Object.fromEntries(seatIds.map((id) => [id, counted.get(id) ?? 0]))
}

// D37: the results row for a game that just finished, however it ended.
export async function resultOf(game: GameState, finishedAt: number): Promise<ResultRow> {
  const seatIds = game.players.map((player) => player.id)
  return {
    setKey: await setKeyFor(seatIds),
    seatIds,
    winner: game.winner,
    cardsLeft: Object.fromEntries(game.players.map((player) => [player.id, player.hand.length])),
    endReason: game.endReason ?? "won",
    finishedAt,
    tallies: game.tallies,
  }
}

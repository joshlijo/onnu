import { isRecord, parseTally, type PlayerId, type Tally } from "@onnu/rules"
import type { RoomStore } from "./room-store"

// One finished game with a winner, as the asking player took part in it. `tally` is theirs,
// and null for a game saved before the tally existed.
export type ScoredGame = {
  setKey: string
  seatIds: PlayerId[]
  winner: PlayerId
  finishedAt: number
  tally: Tally | null
}

export type RoomScore = {
  games: ScoredGame[]
  members: { id: string; name: string; avatar: string }[]
}

type Row = {
  set_key: string
  seat_ids_json: string
  winner: string
  finished_at: number
  tallies_json: string | null
}

// A bad row throws rather than being skipped: a wrong score is worse than none (D180).
function parseSeatIds(text: string): PlayerId[] {
  const value: unknown = JSON.parse(text)
  if (!Array.isArray(value) || !value.every((id) => typeof id === "string")) {
    throw new Error("bad seat ids in a result")
  }
  return value
}

function parseOwnTally(text: string, playerId: PlayerId): Tally {
  const value: unknown = JSON.parse(text)
  const tally = isRecord(value) ? parseTally(value[playerId]) : null
  if (tally === null) throw new Error("bad tally in a result")
  return tally
}

// D180: this room's games for one player, those with a winner that finished after `since`.
export function roomScore(
  store: RoomStore,
  sql: SqlStorage,
  playerId: PlayerId,
  since: number
): RoomScore {
  if (!store.isCreated()) return { games: [], members: [] }
  const games = sql
    .exec<Row>(
      `SELECT set_key, seat_ids_json, winner, finished_at, tallies_json FROM results
        WHERE winner IS NOT NULL AND finished_at > ?`,
      since
    )
    .toArray()
    .flatMap((row) => {
      const seatIds = parseSeatIds(row.seat_ids_json)
      if (!seatIds.includes(playerId)) return []
      return [
        {
          setKey: row.set_key,
          seatIds,
          winner: row.winner,
          finishedAt: row.finished_at,
          tally: row.tallies_json === null ? null : parseOwnTally(row.tallies_json, playerId),
        },
      ]
    })
  const members = store.members().map(({ id, name, avatar }) => ({ id, name, avatar }))
  return { games, members }
}

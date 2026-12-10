import type { Pair } from "@onnu/protocol"

export type NewPair = {
  senderId: string
  guestId: string
  // What the sender sees for the guest, and the other way round.
  senderCalls: string
  guestCalls: string
}

// D194: there is one pair, and the newest used link decides it.
export function replacePair(sql: SqlStorage, pair: NewPair, now: number): void {
  sql.exec(
    `INSERT INTO pair (id, sender_id, guest_id, sender_calls, guest_calls, paired_at)
      VALUES (1, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET sender_id = excluded.sender_id,
        guest_id = excluded.guest_id, sender_calls = excluded.sender_calls,
        guest_calls = excluded.guest_calls, paired_at = excluded.paired_at`,
    pair.senderId,
    pair.guestId,
    pair.senderCalls,
    pair.guestCalls,
    now
  )
}

type PairRow = {
  sender_id: string
  guest_id: string
  sender_calls: string
  guest_calls: string
}

function pairRow(sql: SqlStorage): PairRow | null {
  const [row] = sql
    .exec<PairRow>("SELECT sender_id, guest_id, sender_calls, guest_calls FROM pair WHERE id = 1")
    .toArray()
  return row ?? null
}

// The pair from one player's side, or null for anyone outside it.
function sideOf(sql: SqlStorage, playerId: string) {
  const row = pairRow(sql)
  if (row === null) return null
  if (playerId === row.sender_id) {
    return { partnerId: row.guest_id, youCall: row.sender_calls, theyCall: row.guest_calls }
  }
  if (playerId !== row.guest_id) return null
  return { partnerId: row.sender_id, youCall: row.guest_calls, theyCall: row.sender_calls }
}

// D175: what GET /api/me says about the pair. D178: only the guest has the note.
export function pairFor(sql: SqlStorage, playerId: string): Pair | null {
  const side = sideOf(sql, playerId)
  if (side === null) return null
  const [partner] = sql
    .exec<{ name: string }>("SELECT name FROM players WHERE id = ?", side.partnerId)
    .toArray()
  if (partner === undefined) return null
  return { ...side, partnerName: partner.name, hasNote: pairRow(sql)?.guest_id === playerId }
}

// D175: changes only what this player sees. Outside the pair there is nothing to change.
export function setPetName(sql: SqlStorage, playerId: string, petName: string): void {
  sql.exec("UPDATE pair SET sender_calls = ? WHERE sender_id = ?", petName, playerId)
  sql.exec("UPDATE pair SET guest_calls = ? WHERE guest_id = ?", petName, playerId)
}

// D195: the mover's name as the recipient of a ping knows them.
export function pingName(
  sql: SqlStorage,
  recipientId: string,
  actorId: string | null,
  actorName: string | null
): string | null {
  const side = sideOf(sql, recipientId)
  return side !== null && side.partnerId === actorId ? side.youCall : actorName
}

// D180, D194: the moment the pair was made, which scores count from. 0 with no pair.
export function pairedAt(sql: SqlStorage): number {
  const [row] = sql.exec<{ paired_at: number }>("SELECT paired_at FROM pair WHERE id = 1").toArray()
  return row?.paired_at ?? 0
}

// D216: who your partner is and how they look, or null outside the pair.
export function partnerOf(
  sql: SqlStorage,
  playerId: string
): { id: string; avatar: string } | null {
  const side = sideOf(sql, playerId)
  if (side === null) return null
  const [partner] = sql
    .exec<{ id: string; avatar: string }>(
      "SELECT id, avatar FROM players WHERE id = ?",
      side.partnerId
    )
    .toArray()
  return partner ?? null
}

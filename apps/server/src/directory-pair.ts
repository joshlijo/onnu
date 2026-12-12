import type { SentPair } from "@onnu/protocol"

export type NewPair = { senderId: string; guestId: string }

// D194: there is one pair, and the newest used link decides it.
export function replacePair(sql: SqlStorage, pair: NewPair, now: number): void {
  sql.exec(
    `INSERT INTO pair (id, sender_id, guest_id, paired_at) VALUES (1, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET sender_id = excluded.sender_id,
        guest_id = excluded.guest_id, paired_at = excluded.paired_at`,
    pair.senderId,
    pair.guestId,
    now
  )
}

type PairRow = { sender_id: string; guest_id: string }

function pairRow(sql: SqlStorage): PairRow | null {
  const [row] = sql.exec<PairRow>("SELECT sender_id, guest_id FROM pair WHERE id = 1").toArray()
  return row ?? null
}

// Your partner's id, or null for anyone outside the pair.
function partnerIdOf(sql: SqlStorage, playerId: string): string | null {
  const row = pairRow(sql)
  if (row === null) return null
  if (playerId === row.sender_id) return row.guest_id
  return playerId === row.guest_id ? row.sender_id : null
}

function nameOf(sql: SqlStorage, playerId: string): string | null {
  const [player] = sql
    .exec<{ name: string }>("SELECT name FROM players WHERE id = ?", playerId)
    .toArray()
  return player?.name ?? null
}

// D222: what GET /api/me says about the pair. D178: only the guest has the note.
export function pairFor(sql: SqlStorage, playerId: string): SentPair | null {
  const partnerId = partnerIdOf(sql, playerId)
  if (partnerId === null) return null
  const partnerName = nameOf(sql, partnerId)
  const ownName = nameOf(sql, playerId)
  if (partnerName === null || ownName === null) return null
  const hasNote = pairRow(sql)?.guest_id === playerId
  return { partnerId, partnerName, youCall: partnerName, theyCall: ownName, hasNote }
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
  const partnerId = partnerIdOf(sql, playerId)
  if (partnerId === null) return null
  const [partner] = sql
    .exec<{ id: string; avatar: string }>("SELECT id, avatar FROM players WHERE id = ?", partnerId)
    .toArray()
  return partner ?? null
}

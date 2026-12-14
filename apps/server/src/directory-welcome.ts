import type { WelcomeAcceptBody, WelcomeAccepted } from "@onnu/protocol"
import { ID_BYTES, TOKEN_BYTES } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import type { Player } from "./directory"
import { takeLinkCode } from "./directory-link"
import { replacePair } from "./directory-pair"
import { recordMembership } from "./directory-rooms"

export type OpenWelcome = { state: "open"; sender: Player } | { state: "claimed" }

export type WelcomeUse = WelcomeAcceptBody & { guestId: string; roomId: string }

type LinkRow = {
  sender_id: string
  claim_hash: string | null
  guest_id: string | null
  room_id: string | null
  used_at: number | null
}

function linkRow(sql: SqlStorage, tokenHash: string): LinkRow | null {
  const [row] = sql
    .exec<LinkRow>(
      `SELECT sender_id, claim_hash, guest_id, room_id, used_at FROM welcome_links
        WHERE token_hash = ?`,
      tokenHash
    )
    .toArray()
  return row ?? null
}

// D176: the key is checked first, so a wrong one leaves the link code usable. Hashes are
// compared, so the time taken says nothing about the key.
export async function createWelcome(
  sql: SqlStorage,
  input: { key: string; code: string; expected: string | null },
  now: number
): Promise<string | null> {
  if (input.expected === null) return null
  if ((await sha256Hex(input.key)) !== (await sha256Hex(input.expected))) return null
  const senderId = await takeLinkCode(sql, input.code, now)
  if (senderId === null) return null
  const token = randomId(ID_BYTES)
  const tokenHash = await sha256Hex(token)
  sql.exec("DELETE FROM welcome_links WHERE used_at IS NULL")
  sql.exec(
    "INSERT INTO welcome_links (token_hash, sender_id, created_at) VALUES (?, ?, ?)",
    tokenHash,
    senderId,
    now
  )
  return token
}

// D177: looking does not use the link. D193: a used one is open only to its claim key.
export async function openWelcome(
  sql: SqlStorage,
  token: string,
  claim: string
): Promise<OpenWelcome | null> {
  const tokenHash = await sha256Hex(token)
  const claimHash = await sha256Hex(claim)
  const link = linkRow(sql, tokenHash)
  if (link === null) return null
  if (link.used_at !== null) return link.claim_hash === claimHash ? { state: "claimed" } : null
  const [sender] = sql
    .exec<Player>("SELECT id, name, avatar FROM players WHERE id = ?", link.sender_id)
    .toArray()
  return sender === undefined ? null : { state: "open", sender }
}

function addDeviceRow(sql: SqlStorage, tokenHash: string, playerId: string, now: number): void {
  sql.exec(
    "INSERT INTO devices (token_hash, player_id, created_at) VALUES (?, ?, ?)",
    tokenHash,
    playerId,
    now
  )
}

// D177: the first use makes the guest, the pair and both memberships of the room the
// caller has already made. D193: the same claim key again gets a new device for that guest.
export async function useWelcome(
  storage: DurableObjectStorage,
  input: WelcomeUse,
  now: number
): Promise<WelcomeAccepted | null> {
  const tokenHash = await sha256Hex(input.token)
  const claimHash = await sha256Hex(input.claim)
  const token = randomId(TOKEN_BYTES)
  const deviceHash = await sha256Hex(token)
  const sql = storage.sql
  return storage.transactionSync(() => {
    const link = linkRow(sql, tokenHash)
    if (link === null) return null
    if (link.used_at !== null) {
      const { claim_hash, guest_id, room_id } = link
      if (claim_hash !== claimHash || guest_id === null || room_id === null) return null
      // The first reply was lost; what was typed this time is what was meant.
      sql.exec(
        "UPDATE players SET name = ?, avatar = ? WHERE id = ?",
        input.name,
        input.avatar,
        guest_id
      )
      addDeviceRow(sql, deviceHash, guest_id, now)
      return { playerId: guest_id, token, roomId: room_id }
    }
    const { guestId, roomId } = input
    sql.exec(
      "INSERT INTO players (id, name, avatar, created_at) VALUES (?, ?, ?, ?)",
      guestId,
      input.name,
      input.avatar,
      now
    )
    addDeviceRow(sql, deviceHash, guestId, now)
    replacePair(sql, { senderId: link.sender_id, guestId }, now)
    recordMembership(sql, roomId, link.sender_id, "lobby", now)
    recordMembership(sql, roomId, guestId, "lobby", now)
    sql.exec(
      `UPDATE welcome_links SET claim_hash = ?, guest_id = ?, room_id = ?, used_at = ?
        WHERE token_hash = ?`,
      claimHash,
      guestId,
      roomId,
      now,
      tokenHash
    )
    return { playerId: guestId, token, roomId }
  })
}

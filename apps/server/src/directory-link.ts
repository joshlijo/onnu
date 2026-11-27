import type { LinkCode } from "@onnu/protocol"
import { sha256Hex } from "./crypto"
import { LINK_CODE_TTL_MS, newLinkCode, normaliseLinkCode } from "./link-code"

// Expired codes are swept whenever codes are made or used, so none lingers.
function sweep(sql: SqlStorage, now: number): void {
  sql.exec("DELETE FROM link_codes WHERE expires_at <= ?", now)
}

// D76: only the code's hash is stored; the code itself is shown once, on the first device.
export async function createLinkCode(
  sql: SqlStorage,
  playerId: string,
  now: number
): Promise<LinkCode> {
  const code = newLinkCode()
  const expiresAt = now + LINK_CODE_TTL_MS
  const codeHash = await sha256Hex(code)
  sweep(sql, now)
  sql.exec(
    "INSERT INTO link_codes (code_hash, player_id, expires_at) VALUES (?, ?, ?)",
    codeHash,
    playerId,
    expiresAt
  )
  return { code, expiresAt }
}

// D76: single use. The row goes whether or not it is still valid, with no await between the
// read and the delete, so two redeems of one code cannot both succeed.
export async function takeLinkCode(
  sql: SqlStorage,
  input: string,
  now: number
): Promise<string | null> {
  const code = normaliseLinkCode(input)
  if (code === null) return null
  const codeHash = await sha256Hex(code)
  const [row] = sql
    .exec<{
      player_id: string
      expires_at: number
    }>("SELECT player_id, expires_at FROM link_codes WHERE code_hash = ?", codeHash)
    .toArray()
  sql.exec("DELETE FROM link_codes WHERE code_hash = ?", codeHash)
  sweep(sql, now)
  return row !== undefined && row.expires_at > now ? row.player_id : null
}

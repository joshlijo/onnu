import type { PlayerId } from "@onnu/rules"
import { sha256Hex } from "./crypto"

// D36: the same seated players give the same key, whatever their seat order.
export function setKeyFor(playerIds: readonly PlayerId[]): Promise<string> {
  return sha256Hex([...playerIds].sort().join(","))
}

import type { RuleErrorCode } from "../errors"
import type { GameState, PlayerId } from "../state"

// D198: reading a notice. Your oldest one goes, so two show one after the other.
export function okNotice(draft: GameState, playerId: PlayerId): RuleErrorCode | null {
  const index = draft.notices.findIndex((notice) => notice.playerId === playerId)
  if (index === -1) return "no_notice"
  draft.notices.splice(index, 1)
  return null
}

// D231: who cries after an event. Only cards a player was made to take count; a draw they chose
// does not.
import type { PlayerId } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"

export const CRY_DRAW = 4
export const CRY_MS = 3000

function forced(event: GameEvent): { by: PlayerId; count: number } | null {
  switch (event.kind) {
    case "took-stack":
    case "took":
      return { by: event.by, count: event.count }
    case "caught":
      return { by: event.target, count: event.count }
    case "challenged":
      // A bluff costs the player who bluffed; a lost challenge costs the challenger.
      return { by: event.bluff ? event.target : event.by, count: event.count }
    default:
      return null
  }
}

export function criesNow(event: GameEvent | null): PlayerId | null {
  if (event === null) return null
  const draw = forced(event)
  return draw !== null && draw.count >= CRY_DRAW ? draw.by : null
}

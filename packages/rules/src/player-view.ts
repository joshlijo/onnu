import type { Card, CardId, Colour, RoomRules } from "./cards"
import { cloneCards } from "./clone-state"
import { playableCardIds } from "./playable"
import { toSpectatorView } from "./spectator-view"
import type { EndReason, GameState, OnnuWindow, PlayerId, StackState } from "./state"

export type PlayerView = {
  me: PlayerId
  hand: Card[]
  playableCardIds: CardId[]
  drawnCardId: CardId | null
  players: { id: PlayerId; cardCount: number }[]
  topCard: Card
  activeColour: Colour
  drawPileCount: number
  turn: PlayerId
  direction: 1 | -1
  stack: StackState | null
  silenced: PlayerId | null
  onnu: OnnuWindow | null
  rules: RoomRules
  status: "playing" | "finished"
  winner: PlayerId | null
  endReason: EndReason | null
}

// D29: what one seated player may see. Card ids encode faces, so no other id leaves here.
export function toPlayerView(state: GameState, playerId: PlayerId): PlayerView | null {
  const me = state.players.find((player) => player.id === playerId)
  const shared = toSpectatorView(state)
  if (me === undefined || shared === null) return null
  return {
    me: playerId,
    hand: cloneCards(me.hand),
    playableCardIds: playableCardIds(state, playerId),
    drawnCardId: state.turn === playerId ? state.drawnCardId : null,
    ...shared,
  }
}

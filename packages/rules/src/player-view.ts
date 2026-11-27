import type { Card, CardId, Colour, RoomRules } from "./cards"
import { cloneCards } from "./clone-state"
import { playableCardIds } from "./playable"
import type { GameState, OnnuWindow, PlayerId, StackState } from "./state"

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
}

// D29: what one seated player may see. Card ids encode faces, so no other id leaves here.
// Spectators get their own view in a later plan.
export function toPlayerView(state: GameState, playerId: PlayerId): PlayerView | null {
  const me = state.players.find((player) => player.id === playerId)
  const topCard = state.discardPile.at(-1)
  if (me === undefined || topCard === undefined) return null
  return {
    me: playerId,
    hand: cloneCards(me.hand),
    playableCardIds: playableCardIds(state, playerId),
    drawnCardId: state.turn === playerId ? state.drawnCardId : null,
    players: state.players.map((player) => ({ id: player.id, cardCount: player.hand.length })),
    topCard: { ...topCard },
    activeColour: state.activeColour,
    drawPileCount: state.drawPile.length,
    turn: state.turn,
    direction: state.direction,
    stack: state.stack === null ? null : { ...state.stack },
    silenced: state.silenced,
    onnu: state.onnu === null ? null : { ...state.onnu },
    rules: { ...state.rules },
    status: state.status,
    winner: state.winner,
  }
}

import type { PlayerView } from "./player-view"
import type { GameState } from "./state"

// D39: what anyone at the table may see. No hand, and no card id but the top card's.
export type SpectatorView = Omit<PlayerView, "me" | "hand" | "playableCardIds" | "drawnCardId">

// Null only when the discard pile is empty, which a dealt game never is.
export function toSpectatorView(state: GameState): SpectatorView | null {
  const topCard = state.discardPile.at(-1)
  if (topCard === undefined) return null
  return {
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
    endReason: state.endReason,
  }
}

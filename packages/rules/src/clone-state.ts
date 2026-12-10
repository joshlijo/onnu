import type { Card } from "./cards"
import type { GameState } from "./state"

// Cards are flat objects, so a spread copies one fully.
export function cloneCards(cards: readonly Card[]): Card[] {
  return cards.map((card) => ({ ...card }))
}

// A deep copy by hand: structuredClone is a host API, not part of the language, and the
// engine must not depend on its host (D29). Add any new nested field to GameState here too.
export function cloneState(state: GameState): GameState {
  return {
    ...state,
    rules: { ...state.rules },
    players: state.players.map((player) => ({ id: player.id, hand: cloneCards(player.hand) })),
    drawPile: cloneCards(state.drawPile),
    discardPile: cloneCards(state.discardPile),
    stack: state.stack === null ? null : { ...state.stack },
    take: state.take === null ? null : { ...state.take, held: cloneCards(state.take.held) },
    notices: state.notices.map((notice) => ({ ...notice })),
    tallies: Object.fromEntries(
      Object.entries(state.tallies).map(([id, tally]) => [id, { ...tally }])
    ),
    onnu: state.onnu === null ? null : { ...state.onnu },
  }
}

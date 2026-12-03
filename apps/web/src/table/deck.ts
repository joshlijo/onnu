import type { PlayerView } from "@onnu/rules"
import type { TableActions } from "./table-actions"

// D101: the draw pile is a stack of backs that thins as cards run out.
export const MAX_DECK_LAYERS = 6
export const DECK_CARDS_PER_LAYER = 15

export function deckLayers(drawPileCount: number): number {
  if (drawPileCount <= 0) return 0
  return Math.min(MAX_DECK_LAYERS, Math.ceil(drawPileCount / DECK_CARDS_PER_LAYER))
}

// The deck wiggles when Draw is the only move.
export function deckHint(actions: TableActions, view: PlayerView): boolean {
  return actions.canDraw && view.playableCardIds.length === 0
}

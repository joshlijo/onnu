import type { Card, Colour } from "./cards"
import { matchesFace } from "./playable"

// What lay on the pile, and which colour was active, just before the Neraiya went on it.
export type PileBeforeNeraiya = { top: Card; activeColour: Colour }

// D152: whether the Neraiya player still held a coloured card that fits the pile as it was.
// Other wilds never count. Called once, at play time; the answer is stored (D159).
export function neraiyaHeldLegalCard(
  before: PileBeforeNeraiya,
  handAfterPlay: readonly Card[]
): boolean {
  return handAfterPlay.some((card) => matchesFace(before.top, before.activeColour, card))
}

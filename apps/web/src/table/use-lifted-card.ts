import { useState } from "react"
import type { Card, CardId } from "@onnu/rules"

type Memory = { cards: readonly Card[]; locked: boolean; cardId: CardId | null }

// D293: the tapped card stays up until the table answers: a new hand, or the lock lifting after a
// refused play or a closed pop-up. Adjusted while rendering, so it never shows for a frame too long.
export function useLiftedCard(
  cards: readonly Card[],
  locked: boolean
): { lifted: CardId | null; lift: (cardId: CardId) => void } {
  const [memory, setMemory] = useState<Memory>({ cards, locked, cardId: null })
  if (memory.cards !== cards || memory.locked !== locked) {
    const answered = memory.cards !== cards || memory.locked
    setMemory({ cards, locked, cardId: answered ? null : memory.cardId })
  }
  return {
    lifted: memory.cardId,
    lift: (cardId) => {
      setMemory((current) => ({ ...current, cardId }))
    },
  }
}

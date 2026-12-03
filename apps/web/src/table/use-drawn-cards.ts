import { useState } from "react"
import type { Card } from "@onnu/rules"
import { newCards } from "./new-cards"

// The cards my hand gained in the latest state. Adjusted while rendering, so the frame that
// brings them also carries them to the flight layer.
export function useDrawnCards(hand: readonly Card[] | null, seq: number): Card[] {
  const [memory, setMemory] = useState<{
    seq: number
    hand: readonly Card[] | null
    drawn: Card[]
  }>({ seq, hand, drawn: [] })
  if (memory.seq !== seq) {
    setMemory({ seq, hand, drawn: hand === null ? [] : newCards(memory.hand, hand) })
  }
  return memory.seq === seq ? memory.drawn : []
}

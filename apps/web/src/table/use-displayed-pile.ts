import { useEffect, useState } from "react"
import type { Card } from "@onnu/rules"
import { rememberTop } from "./pile-memory"

type Pile = { top: Card; under: Card[] }
type Memory = { game: number; latest: Pile; held: Pile | null }

// D100: the pile as the screen draws it. `under` is the tops this screen was already sent,
// kept in memory only (a reload starts with plain edges) and forgotten at a new game. While a
// played card is still flying in (`holdMs` > 0 on the frame that changed the top) the pile keeps
// showing what it showed, so the card is not on the pile before it lands.
export function useDisplayedPile(topCard: Card, game: number, holdMs: number): Pile {
  const [memory, setMemory] = useState<Memory>({
    game,
    latest: { top: topCard, under: [] },
    held: null,
  })
  if (memory.game !== game) {
    setMemory({ game, latest: { top: topCard, under: [] }, held: null })
  } else if (memory.latest.top.id !== topCard.id) {
    const latest = {
      top: topCard,
      under: rememberTop(memory.latest.under, memory.latest.top, topCard),
    }
    setMemory({ game, latest, held: holdMs > 0 ? (memory.held ?? memory.latest) : null })
  }

  const { held } = memory
  useEffect(() => {
    if (held === null) return undefined
    const timer = setTimeout(() => {
      setMemory((current) => ({ ...current, held: null }))
    }, holdMs)
    return () => {
      clearTimeout(timer)
    }
  }, [held, holdMs])

  return memory.held ?? memory.latest
}

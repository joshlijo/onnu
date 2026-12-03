import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { fanSlots } from "./fan-slots"
import { sortHand } from "./sort-hand"

// The mockup's slight fan: a few degrees per card, less as the hand grows.
const FAN_STEP_DEG = 3
const FAN_SPREAD_DEG = 24

// --fan is the card's tilt; --slot is where it sits along the phone fan (D99).
function fanStyle(
  index: number,
  count: number,
  slot: number
): CSSProperties & Record<"--fan" | "--slot", string> {
  const step = Math.min(FAN_STEP_DEG, FAN_SPREAD_DEG / Math.max(count, 1))
  const degrees = (index - (count - 1) / 2) * step
  return { "--fan": `${degrees.toFixed(1)}deg`, "--slot": slot.toFixed(4) }
}

type Props = {
  cards: CardData[]
  playable: ReadonlySet<string>
  locked: boolean
  onPlay: (card: CardData) => void
}

// D56: playable cards sit raised; the rest lie flat, dimmed, and cannot be tapped.
export function Hand({ cards, playable, locked, onPlay }: Props): ReactNode {
  // One tap until the table answers: a second tap before the lock arrives sends nothing.
  // A new hand (a state frame) or any change of lock (sent, answered, picker closed) clears it.
  const tapped = useRef(false)
  useEffect(() => {
    tapped.current = false
  }, [cards, locked])

  function tap(card: CardData): void {
    if (locked || tapped.current) return
    tapped.current = true
    onPlay(card)
  }

  const sorted = sortHand(cards)
  const slots = fanSlots(sorted.map((card) => playable.has(card.id)))
  return (
    <div className="hand" data-testid="hand" data-anchor="hand">
      {sorted.map((card, index) => {
        const canPlay = playable.has(card.id)
        return (
          <button
            key={card.id}
            type="button"
            className={canPlay ? "hand-card raised" : "hand-card dimmed"}
            disabled={locked || !canPlay}
            onClick={() => {
              tap(card)
            }}
            data-card-id={card.id}
            style={fanStyle(index, cards.length, slots[index] ?? 0)}
          >
            <Card card={card} size="hand" dimmed={!canPlay} />
          </button>
        )
      })}
    </div>
  )
}

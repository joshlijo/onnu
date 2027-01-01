import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { MAX_SLICE_PER_UNIT, fanLayout, wideFan } from "./fan-slots"
import { sortHand } from "./sort-hand"

// The mockup's slight fan: a few degrees per card, less as the hand grows.
const FAN_STEP_DEG = 3
const FAN_SPREAD_DEG = 24

// --fan is the card's tilt; --units is where it starts along the phone fan (D99, D117).
function fanStyle(
  index: number,
  count: number,
  units: number
): CSSProperties & Record<"--fan" | "--units", string> {
  const step = Math.min(FAN_STEP_DEG, FAN_SPREAD_DEG / Math.max(count, 1))
  const degrees = (index - (count - 1) / 2) * step
  return { "--fan": `${degrees.toFixed(1)}deg`, "--units": units.toFixed(4) }
}

type Props = {
  cards: CardData[]
  // D116: cards whose flying back has not landed yet; they keep their slot but are hidden.
  arriving: ReadonlySet<string>
  playable: ReadonlySet<string>
  locked: boolean
  onPlay: (card: CardData) => void
}

// An arriving card keeps its resting look, so the back lands where the card will sit.
function handCardClass(canPlay: boolean, waiting: boolean): string {
  const look = canPlay ? "hand-card raised" : "hand-card dimmed"
  return waiting ? `${look} arriving` : look
}

// D56: playable cards sit raised; the rest lie flat, dimmed, and cannot be tapped.
export function Hand({ cards, arriving, playable, locked, onPlay }: Props): ReactNode {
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
  const canPlayEach = sorted.map((card) => playable.has(card.id))
  const { units, total } = fanLayout(canPlayEach)
  const { share, raised, dimmed } = wideFan(canPlayEach)
  const handStyle: CSSProperties &
    Record<"--total" | "--cap" | "--share" | "--raised" | "--tucked", string> = {
    "--total": total.toFixed(4),
    "--cap": String(MAX_SLICE_PER_UNIT),
    "--share": share.toFixed(4),
    "--raised": String(raised),
    "--tucked": String(dimmed),
  }
  return (
    <div className="hand" data-testid="hand" data-anchor="hand" style={handStyle}>
      {sorted.map((card, index) => {
        const canPlay = playable.has(card.id)
        const waiting = arriving.has(card.id)
        return (
          <button
            key={card.id}
            type="button"
            className={handCardClass(canPlay, waiting)}
            disabled={locked || !canPlay || waiting}
            onClick={() => {
              tap(card)
            }}
            data-card-id={card.id}
            style={fanStyle(index, cards.length, units[index] ?? 0)}
          >
            <Card card={card} size="hand" dimmed={!canPlay} />
          </button>
        )
      })}
    </div>
  )
}

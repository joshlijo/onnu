import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"

const MS_PER_SECOND = 1000

type Props = { face: CardData; turnAtMs: number; turnMs: number }

// A back that turns over into its face: it narrows to nothing, then the face widens again. It
// turns on an element of its own, so the flight around it stays one animation.
export function TurningCard({ face, turnAtMs, turnMs }: Props): ReactNode {
  const card = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (card.current === null || back.current === null || front.current === null) return
    const delay = turnAtMs / MS_PER_SECOND
    const duration = turnMs / MS_PER_SECOND
    animate(card.current, { scaleX: [1, 0, 1] }, { duration, delay })
    const swap = { duration: 0, delay: delay + duration / 2 }
    animate(back.current, { opacity: 0 }, swap)
    animate(front.current, { opacity: 1 }, swap)
  }, [turnAtMs, turnMs])
  return (
    <div ref={card}>
      <div ref={back}>
        <CardBack />
      </div>
      <div ref={front} className="flight-face">
        <Card card={face} size="pile" />
      </div>
    </div>
  )
}

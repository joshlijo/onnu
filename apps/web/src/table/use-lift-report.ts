import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react"
import type { Card, CardId } from "@onnu/rules"
import { cardSpot, type Lifted } from "./card-spots"
import { cardSelector } from "./flights"

/**
 * D294: says where the lifted card stands, again when the phone turns or the hand changes around
 * it, and null once it lies down. A played card's flight is above the hand in the table, so it has
 * read the place before the null of the same render.
 */
export function useLiftReport(
  lifted: CardId | null,
  cards: readonly Card[],
  onLift: ((lifted: Lifted | null) => void) | undefined
): void {
  const reported = useRef(false)
  const report = useEffectEvent(() => {
    if (lifted === null) {
      if (reported.current) onLift?.(null)
      reported.current = false
      return
    }
    // The finger has already started the lift; ending it here gives the place the card stops at.
    document
      .querySelector(cardSelector(lifted))
      ?.getAnimations()
      .forEach((motion) => {
        motion.finish()
      })
    const spot = cardSpot(cardSelector(lifted))
    if (spot === null) return
    reported.current = true
    onLift?.({ cardId: lifted, ...spot })
  })
  useLayoutEffect(() => {
    report()
  }, [lifted, cards])
  useEffect(() => {
    if (lifted === null) return undefined
    const measure = (): void => {
      report()
    }
    window.addEventListener("resize", measure)
    return () => {
      window.removeEventListener("resize", measure)
    }
  }, [lifted])
}

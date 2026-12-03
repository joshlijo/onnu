import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate, useReducedMotion } from "motion/react"
import { WORDS } from "../content/words"
import { Chappal } from "./chappal"
import { anchorName, anchorSelector, type Anchor } from "./flights"
import { standingPoint, type Point } from "./seat-anchors"

export const HOP_MS = 600
const MS_PER_SECOND = 1000
const HOP_LIFT_PX = 70
const SPIN_S = 0.6

type Props = {
  turn: Anchor | null
  // The seq of the frame that played an Addi venuma, so each one spins it, even two in a row.
  spinKey: number | null
  // A new frame re-measures the marker: the box it stands by can change size.
  seq: number
}

// D103: the chappal sits by whoever's turn it is and hops along an arc when the turn passes.
// Reduced motion moves it without the hop (D98).
export function ChappalMarker({ turn, spinKey, seq }: Props): ReactNode {
  const reduced = useReducedMotion()
  const mover = useRef<HTMLDivElement>(null)
  const spinner = useRef<HTMLDivElement>(null)
  const lastPoint = useRef<Point | null>(null)
  const lastSelector = useRef<string | null>(null)
  const name = turn === null ? null : anchorName(turn)
  const selector = turn === null ? null : anchorSelector(turn)
  const atHand = turn?.kind === "hand"

  useLayoutEffect(() => {
    const element = mover.current
    const table = element === null ? null : element.parentElement
    if (selector === null || element === null || table === null) {
      // No marker: the next one lands where it is first placed, not hopping from here.
      lastPoint.current = null
      lastSelector.current = null
      return
    }
    const place = (): Point | null => standingPoint(selector, atHand, table)
    const to = place()
    if (to === null) return
    const from = lastPoint.current ?? to
    // It hops only when the turn moves to another place, never when its own box shifts.
    const hops =
      !reduced &&
      lastSelector.current !== null &&
      lastSelector.current !== selector &&
      (from.x !== to.x || from.y !== to.y)
    lastPoint.current = to
    lastSelector.current = selector
    animate(
      element,
      hops
        ? {
            x: [from.x, (from.x + to.x) / 2, to.x],
            y: [from.y, Math.min(from.y, to.y) - HOP_LIFT_PX, to.y],
            opacity: 1,
          }
        : { x: to.x, y: to.y, opacity: 1 },
      { duration: hops ? HOP_MS / MS_PER_SECOND : 0, ease: "easeInOut" }
    )
    // A resized window moves the boxes: stand by the new place at once.
    const onResize = (): void => {
      const moved = place()
      if (moved === null) return
      lastPoint.current = moved
      animate(element, { x: moved.x, y: moved.y }, { duration: 0 })
    }
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
    }
  }, [selector, atHand, reduced, seq])

  useLayoutEffect(() => {
    if (spinKey === null || reduced || spinner.current === null) return
    animate(spinner.current, { rotate: [0, 360], scale: [1, 1.35, 1] }, { duration: SPIN_S })
  }, [spinKey, reduced])

  if (turn === null) return null
  return (
    <div
      ref={mover}
      className="chappal-marker"
      data-testid="turn-marker"
      data-at={name}
      data-spin={String(spinKey !== null)}
      role="img"
      aria-label={atHand ? WORDS.yourTurn : WORDS.theirTurnMarker}
    >
      <div ref={spinner} className="chappal-spin">
        <Chappal />
      </div>
    </div>
  )
}

import { useEffect, useState } from "react"
import type { Card } from "@onnu/rules"
import { arrivalMs } from "./flights"

type Memory = { seq: number; order: readonly string[]; waiting: ReadonlySet<string> }

const NONE: ReadonlySet<string> = new Set()

// D116, D120: the ids of my new cards that have not landed yet; each leaves at arrivalMs for its
// place in the group. A new seq replaces the set (so a newer
// frame ends the hold at once); the same seq with nothing flying, as in a resync, ends it too. Adjusted while
// rendering, so the frame that brings a card also hides it.
export function useArrivals(
  faces: readonly Card[],
  seq: number,
  flying: boolean
): ReadonlySet<string> {
  const [memory, setMemory] = useState<Memory>({ seq, order: [], waiting: NONE })
  // The faces come from a hook that also adjusts while rendering, so on the first pass of a new
  // seq they can still be empty; the second pass (same seq, nothing hidden yet) picks them up.
  // Once cards have been hidden `order` is never empty again, so a resync cannot hide more.
  const pickUpFaces = flying && memory.order.length === 0 && faces.length > 0
  // A resync repeats the seq with no flight: nothing is in the air any more, so show the cards.
  const resynced = memory.seq === seq && !flying && memory.waiting.size > 0
  if (resynced) {
    setMemory({ ...memory, waiting: NONE })
  } else if (memory.seq !== seq || pickUpFaces) {
    const order = flying ? faces.map((face) => face.id) : []
    setMemory({ seq, order, waiting: new Set(order) })
  }

  const { order } = memory
  useEffect(() => {
    const timers = order.map((id, index) =>
      setTimeout(
        () => {
          setMemory((current) => {
            if (current.order !== order) return current
            const waiting = new Set(current.waiting)
            waiting.delete(id)
            return { ...current, waiting }
          })
        },
        arrivalMs(index, order.length)
      )
    )
    return () => {
      timers.forEach(clearTimeout)
    }
  }, [order])

  return memory.seq === seq ? memory.waiting : NONE
}

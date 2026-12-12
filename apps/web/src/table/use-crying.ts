import { useEffect, useRef, useState } from "react"
import type { PlayerId } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { CRY_MS, criesNow } from "./crying"

type Cries = { game: number; ids: ReadonlySet<PlayerId> }

const NOBODY: ReadonlySet<PlayerId> = new Set()

// D231: each cry runs on its own timer, so a later frame does not cut it short.
export function useCrying(state: StateFrame): ReadonlySet<PlayerId> {
  const { game, seq } = state
  const crier = criesNow(state.event)
  const [cries, setCries] = useState<Cries>({ game, ids: NOBODY })
  const timers = useRef(new Map<PlayerId, ReturnType<typeof setTimeout>>())

  // Declared first, so a new game drops the old timers before it can start its own.
  useEffect(() => {
    const running = timers.current
    return () => {
      running.forEach(clearTimeout)
      running.clear()
    }
  }, [game])

  useEffect(() => {
    if (crier === null) return
    const running = timers.current
    const change = (edit: (ids: Set<PlayerId>) => void): void => {
      setCries((current) => {
        const ids = new Set(current.game === game ? current.ids : NOBODY)
        edit(ids)
        return { game, ids }
      })
    }
    clearTimeout(running.get(crier))
    change((ids) => ids.add(crier))
    running.set(
      crier,
      setTimeout(() => {
        change((ids) => ids.delete(crier))
      }, CRY_MS)
    )
  }, [game, seq, crier])

  return cries.game === game ? cries.ids : NOBODY
}

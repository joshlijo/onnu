import { useCallback, useEffect, useMemo, useState } from "react"
import { deviceStorage, hasDealt, markDealt } from "./dealt-games"

type Run = { game: number; seq: number; over: boolean; handShown: boolean }

type Args = {
  roomId: string
  game: number
  status: "playing" | "finished"
  seq: number
  durationMs: number
  // When the viewer's cards turn over and the real hand shows, before the deal ends.
  handRevealMs: number
}

// D102: a game this device has not dealt yet is dealt at its first look, live or later. The
// deal ends on its timer, on a tap, or when a newer state arrives (a higher seq than the one it
// started on); a resync repeats the same seq and changes nothing.
export function useDeal({ roomId, game, status, seq, durationMs, handRevealMs }: Args): {
  dealing: boolean
  handShown: boolean
  skip: () => void
} {
  const [run, setRun] = useState<Run | null>(null)
  const alreadyDealt = useMemo(() => hasDealt(deviceStorage(), roomId, game), [roomId, game])
  if (status === "playing" && (run === null || run.game !== game) && !alreadyDealt) {
    setRun({ game, seq, over: false, handShown: false })
  }
  const dealing =
    run !== null && run.game === game && run.seq === seq && !run.over && status === "playing"

  const skip = useCallback(() => {
    setRun((current) => (current === null ? current : { ...current, over: true }))
  }, [])

  useEffect(() => {
    if (!dealing) return undefined
    // Marked at the start, so a reload in the middle of the deal does not replay it.
    markDealt(deviceStorage(), roomId, game)
    const reveal = setTimeout(() => {
      setRun((current) => (current === null ? current : { ...current, handShown: true }))
    }, handRevealMs)
    const end = setTimeout(skip, durationMs)
    return () => {
      clearTimeout(reveal)
      clearTimeout(end)
    }
  }, [dealing, roomId, game, durationMs, handRevealMs, skip])

  return { dealing, handShown: dealing && run.handShown, skip }
}

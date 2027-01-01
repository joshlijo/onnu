import { useCallback, useEffect, useMemo, useState } from "react"
import { deviceStorage, hasDealt, markDealt } from "./dealt-games"

type Run = { game: number; seq: number; over: boolean; handShown: boolean }

type Args = {
  roomId: string
  game: number
  status: "playing" | "finished"
  seq: number
  // D302: the scene has been painted, so the cards can move without a stall.
  ready: boolean
  durationMs: number
  // When the viewer's cards turn over and the real hand shows, before the deal ends.
  handRevealMs: number
}

// D102: a game this device has not dealt yet is dealt at its first look, live or later. The
// deal ends on its timer, on a tap, or when a newer state arrives (a higher seq than the one it
// started on); a resync repeats the same seq and changes nothing. Until the scene is ready the
// table already counts as dealing, so the hand stays hidden, but no card has left the deck (D302).
export function useDeal(args: Args): {
  dealing: boolean
  cardsMoving: boolean
  handShown: boolean
  skip: () => void
} {
  const { roomId, game, status, seq, ready, durationMs, handRevealMs } = args
  const [run, setRun] = useState<Run | null>(null)
  const alreadyDealt = useMemo(() => hasDealt(deviceStorage(), roomId, game), [roomId, game])
  if (status === "playing" && (run === null || run.game !== game) && !alreadyDealt) {
    setRun({ game, seq, over: false, handShown: false })
  }
  const dealing =
    run !== null && run.game === game && run.seq === seq && !run.over && status === "playing"
  const cardsMoving = dealing && ready

  const skip = useCallback(() => {
    setRun((current) => (current === null ? current : { ...current, over: true }))
  }, [])

  useEffect(() => {
    // Marked at the start, so a reload in the middle of the deal does not replay it.
    if (dealing) markDealt(deviceStorage(), roomId, game)
  }, [dealing, roomId, game])

  useEffect(() => {
    if (!cardsMoving) return undefined
    const reveal = setTimeout(() => {
      setRun((current) => (current === null ? current : { ...current, handShown: true }))
    }, handRevealMs)
    const end = setTimeout(skip, durationMs)
    return () => {
      clearTimeout(reveal)
      clearTimeout(end)
    }
  }, [cardsMoving, durationMs, handRevealMs, skip])

  return { dealing, cardsMoving, handShown: dealing && run.handShown, skip }
}

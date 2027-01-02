import { useEffect, useRef, useState } from "react"
import type { FrameMove, GameEvent, StateFrame } from "@onnu/protocol"
import { sendFrames } from "../api"
import { placeForDay } from "../places/place-for-day"
import { timeBand } from "../places/time-band"
import { createFrameTimes } from "./frame-times"
import { timeFrames, timeTap } from "./time-frames"

// Long enough for one card's flight and its landing (D100).
export const MOVE_WINDOW_MS = 700
const DEAL_WINDOW_MS = 3000
// D302: the cards of a deal wait for the scene, and this layer comes with the first of them.
const DEAL_CARDS = ".deal-layer"
const cardsDealt = (): boolean => document.querySelector(DEAL_CARDS) !== null
const TAPPED = ".hand-card, .button"

function moveOf(event: GameEvent): FrameMove | null {
  switch (event.kind) {
    case "dealt":
      return "deal"
    case "played":
    case "swapped":
      return "play"
    case "drew":
    case "took-stack":
    case "took":
    case "caught":
    case "challenged":
      return "draw"
    default:
      return null
  }
}

function sceneNow() {
  const now = new Date()
  return { place: placeForDay(now), band: timeBand(now.getHours()) }
}

// D297, D298: how smoothly this page draws the game, sent when a game ends, the page is hidden or
// the room is left. Never while a card flies, so the measuring does not add to what it measures.
export function useFrameReport(
  state: StateFrame | null,
  token: string,
  fetchFn?: typeof fetch
): void {
  const [times] = useState(createFrameTimes)
  const stop = useRef<(() => void) | null>(null)

  useEffect(() => {
    const send = (): void => {
      stop.current?.()
      for (const report of times.take()) void sendFrames(token, report, fetchFn)
    }
    const onHidden = (): void => {
      if (document.hidden) send()
    }
    const onClick = (event: MouseEvent): void => {
      if (!(event.target instanceof Element) || event.target.closest(TAPPED) === null) return
      timeTap(event.timeStamp, (ms) => {
        if (!document.hidden) times.add(sceneNow(), "tap", [ms])
      })
    }
    document.addEventListener("visibilitychange", onHidden)
    document.addEventListener("click", onClick, true)
    return () => {
      document.removeEventListener("visibilitychange", onHidden)
      document.removeEventListener("click", onClick, true)
      send()
    }
  }, [times, token, fetchFn])

  useEffect(() => {
    const move = state?.event == null ? null : moveOf(state.event)
    if (state === null || move === null || document.hidden) return
    const over = state.view.status === "finished"
    stop.current?.()
    const done = (gaps: number[]): void => {
      stop.current = null
      times.add(sceneNow(), move, gaps)
      if (!over) return
      for (const report of times.take()) void sendFrames(token, report, fetchFn)
    }
    stop.current =
      move === "deal"
        ? timeFrames(DEAL_WINDOW_MS, done, cardsDealt)
        : timeFrames(MOVE_WINDOW_MS, done)
  }, [state, times, token, fetchFn])
}

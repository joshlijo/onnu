import { useEffect, useRef, useState } from "react"
import type { ErrorCode, Score } from "@onnu/protocol"
import type { ApiResult } from "../api"

export type ScoreState =
  | { status: "loading" }
  | { status: "failed"; code: ErrorCode | "network" }
  | { status: "ready"; score: Score }

// Loads once each time the screen that shows it opens.
export function useScore(
  load: () => Promise<ApiResult<Score>>,
  onUnknownToken: () => void
): ScoreState {
  const [state, setState] = useState<ScoreState>({ status: "loading" })
  // Held in refs so a new callback from the parent does not load again.
  const loadRef = useRef(load)
  const unknownRef = useRef(onUnknownToken)
  useEffect(() => {
    loadRef.current = load
    unknownRef.current = onUnknownToken
  })

  useEffect(() => {
    let live = true
    async function read(): Promise<void> {
      const result = await loadRef.current()
      if (!live) return
      if (result.ok) setState({ status: "ready", score: result.value })
      else if (result.code === "unknown_token") unknownRef.current()
      else setState({ status: "failed", code: result.code })
    }
    void read()
    return () => {
      live = false
    }
  }, [])

  return state
}

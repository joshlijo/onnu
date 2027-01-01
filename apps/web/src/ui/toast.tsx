import { useEffect, useState, type ReactNode } from "react"
import type { ErrorFrame } from "@onnu/protocol"
import { errorText } from "../room/error-text"

export const TOAST_MS = 4000

// D49, D300: a small flat note. It goes by itself, on a tap, or when the next room or state frame
// clears the error. Each refusal is its own frame, so the same one twice shows twice.
export function Toast({ error }: { error: ErrorFrame | null }): ReactNode {
  const [closed, setClosed] = useState<ErrorFrame | null>(null)
  useEffect(() => {
    if (error === null) return
    const timer = setTimeout(() => {
      setClosed(error)
    }, TOAST_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [error])
  if (error === null || error === closed) return null
  return (
    <div role="status">
      <button
        type="button"
        className="toast"
        onClick={() => {
          setClosed(error)
        }}
        data-testid="toast"
      >
        {errorText(error.code)}
      </button>
    </div>
  )
}

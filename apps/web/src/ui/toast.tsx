import type { ReactNode } from "react"
import type { ErrorFrame } from "@onnu/protocol"
import { errorText } from "../room/error-text"

// D49: a small flat note. It goes when the next room or state frame clears the error.
export function Toast({ error }: { error: ErrorFrame | null }): ReactNode {
  if (error === null) return null
  return (
    <p role="status" className="toast">
      {errorText(error.code)}
    </p>
  )
}

import type { ReactNode } from "react"

// D64: filled ink when here, an empty ring when away. The word is for screen readers only.
export function PresenceDot({ here }: { here: boolean }): ReactNode {
  return (
    <span className="presence-dot" data-testid="presence-dot" data-here={here ? "true" : "false"}>
      <span className="visually-hidden">{here ? "here" : "away"}</span>
    </span>
  )
}

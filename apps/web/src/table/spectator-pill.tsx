import type { ReactNode } from "react"

// D39, D60: in place of a hand for anyone watching.
export function SpectatorPill({ full }: { full: boolean }): ReactNode {
  return (
    <p className="turn-pill" data-testid="spectator-pill">
      {full ? "Watching. The table is full" : "Watching. You're in the next game"}
    </p>
  )
}

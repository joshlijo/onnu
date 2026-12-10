import type { ReactNode } from "react"
import type { TakeView } from "@onnu/rules"
import { POWER_NAME } from "../cards/card-label"
import { forcedPill } from "../content/words"

// D197: what hit you and how many, above "Your turn".
export function ForcedPill({ take }: { take: TakeView }): ReactNode {
  return (
    <p className="forced-pill" data-testid="forced-pill">
      {forcedPill(POWER_NAME[take.reason], take.count)}
    </p>
  )
}

import type { ReactNode } from "react"
import type { SpectatorView } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"
import { COLOUR_NAME } from "../cards/card-label"
import { Doodle } from "../cards/doodles"

const DOODLE_SIZE = 22

// D23: the draw pile with its count, the top card, the active colour and any stack.
export function Piles({ view }: { view: SpectatorView }): ReactNode {
  return (
    <div className="piles">
      <div className="pile" data-testid="draw-pile">
        <CardBack />
        <span className="pile-count">{view.drawPileCount} left</span>
      </div>
      <div className="pile discard">
        <Card card={view.topCard} size="pile" />
        {view.stack === null ? null : (
          <span className="badge" data-testid="stack-count">
            +{view.stack.count}
          </span>
        )}
      </div>
      <p className={`active-colour k-${view.activeColour}`} data-testid="active-colour">
        <Doodle colour={view.activeColour} size={DOODLE_SIZE} />
        {COLOUR_NAME[view.activeColour]}
      </p>
    </div>
  )
}

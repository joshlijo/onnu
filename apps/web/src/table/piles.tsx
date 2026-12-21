import type { CSSProperties, ReactNode } from "react"
import type { SpectatorView } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"
import { COLOUR_NAME } from "../cards/card-label"
import { Doodle } from "../cards/doodles"
import { deckLayers } from "./deck"
import { DirectionBadge, MIN_PLAYERS_FOR_DIRECTION } from "./direction-badge"
import { MAX_UNDER_CARDS, underAngle } from "./pile-memory"
import { useDisplayedPile } from "./use-displayed-pile"

const DOODLE_SIZE = 22

function layerStyle(layer: number): CSSProperties & Record<"--layer", number> {
  return { "--layer": layer }
}

function angleStyle(
  index: number,
  cardId: string
): CSSProperties & Record<"--under-angle", string> {
  return { "--under-angle": `${String(underAngle(index, cardId))}deg` }
}

// D23: the draw pile with its count, the top card, the active colour and any stack.
// D101: the draw pile is a deck; `hint` wiggles it when Draw is the only move.
// D100: earlier tops this screen was sent peek out under the top card.
type Props = { view: SpectatorView; game: number; hint: boolean; holdMs: number }

export function Piles({ view, game, hint, holdMs }: Props): ReactNode {
  const { top, under: history } = useDisplayedPile(view.topCard, game, holdMs)
  const layers = deckLayers(view.drawPileCount)
  return (
    <div className="piles">
      <div className={hint ? "pile wiggle" : "pile"} data-testid="draw-pile" data-anchor="deck">
        <div className="deck">
          {Array.from({ length: layers }, (_, index) => (
            <div key={index} className="deck-layer" style={layerStyle(layers - 1 - index)}>
              <CardBack />
            </div>
          ))}
          {view.players.length >= MIN_PLAYERS_FOR_DIRECTION ? (
            <DirectionBadge direction={view.direction} />
          ) : null}
        </div>
        <span className="pile-count">{view.drawPileCount} left</span>
      </div>
      <div className="pile discard" data-anchor="pile">
        <div className="discard-stack">
          {history.length === 0
            ? Array.from({ length: MAX_UNDER_CARDS }, (_, index) => (
                <div
                  key={index}
                  className="under-edge"
                  data-testid="under-edge"
                  style={angleStyle(index, "edge")}
                  aria-hidden="true"
                >
                  <CardBack />
                </div>
              ))
            : history.map((card, index) => (
                <div
                  key={`${String(index)}-${card.id}`}
                  className="under-card"
                  data-testid="under-card"
                  style={angleStyle(index, card.id)}
                  aria-hidden="true"
                >
                  <Card card={card} size="pile" />
                </div>
              ))}
          <div className="discard-top" data-testid="top-card">
            <Card card={top} size="pile" />
          </div>
        </div>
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

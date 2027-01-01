import { useState, type ReactNode } from "react"
import type { Card as CardData, CardId } from "@onnu/rules"
import { Card } from "../cards/card"
import { cardLabel } from "../cards/card-label"
import { throwHeading, WORDS } from "../content/words"
import { sortHand } from "./sort-hand"

type Props = {
  cards: CardData[]
  targetName: string
  canCall: boolean
  /** Whether the action bar's own call was armed when this opened (D118). */
  startsCalled: boolean
  locked: boolean
  onThrow: (throwId: CardId, call: boolean) => void
  onCancel: () => void
}

// D206: every other card in full; tap one, then Throw. Cancel takes back the whole play.
export function ThrowPicker({
  cards,
  targetName,
  canCall,
  startsCalled,
  locked,
  onThrow,
  onCancel,
}: Props): ReactNode {
  const [chosen, setChosen] = useState<CardId | null>(null)
  const [called, setCalled] = useState(startsCalled)
  const heading = throwHeading(targetName)
  const held = cards.some((card) => card.id === chosen) ? chosen : null
  return (
    <>
      <div className="table-shade" />
      <div className="picker thrower" role="dialog" aria-label={heading} data-testid="throw-picker">
        <h2>{heading}</h2>
        <div className="thrower-cards">
          {sortHand(cards).map((card) => (
            <button
              key={card.id}
              type="button"
              className="thrower-card"
              aria-label={cardLabel(card)}
              aria-pressed={card.id === held}
              onClick={() => {
                setChosen(card.id)
              }}
            >
              <Card card={card} size="hand" />
            </button>
          ))}
        </div>
        <div className="thrower-actions">
          {canCall ? (
            <button
              type="button"
              className="button call arm"
              aria-pressed={called}
              onClick={() => {
                setCalled((armed) => !armed)
              }}
              data-testid="throw-call"
            >
              {WORDS.callLastCard}
            </button>
          ) : null}
          <button
            type="button"
            className="button"
            disabled={locked || held === null}
            onClick={() => {
              if (held !== null) onThrow(held, canCall && called)
            }}
            data-testid="throw-confirm"
          >
            {WORDS.throwCard}
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={onCancel}
            data-testid="throw-cancel"
          >
            {WORDS.cancel}
          </button>
        </div>
      </div>
    </>
  )
}

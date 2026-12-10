import type { ReactNode } from "react"
import type { MoveIntent } from "@onnu/protocol"
import { WORDS } from "../content/words"
import type { TableActions } from "./table-actions"

type Props = {
  actions: TableActions
  stackCount: number | null
  takeCount: number | null
  locked: boolean
  callArmed: boolean
  onToggleCall: () => void
  onMove: (move: MoveIntent) => void
}

// D1, D5, D7, D197: Draw, Take stack or Take, Pass, and the last-card and catch calls while the window is
// open. D163: Take N shows only to the player the stack faces; everyone else keeps a greyed Draw. Labels for the calls come only from content/words.ts (D51).
export function ActionBar({
  actions,
  stackCount,
  takeCount,
  locked,
  callArmed,
  onToggleCall,
  onMove,
}: Props): ReactNode {
  return (
    <div className="action-bar">
      {takeCount !== null && actions.canTake ? (
        <button
          type="button"
          className="button take"
          disabled={locked}
          onClick={() => {
            onMove({ type: "take" })
          }}
          data-testid="take"
        >
          Take {takeCount}
        </button>
      ) : stackCount === null || !actions.canTakeStack ? (
        <button
          type="button"
          className="button"
          disabled={locked || !actions.canDraw}
          onClick={() => {
            onMove({ type: "draw" })
          }}
          data-testid="draw"
        >
          Draw
        </button>
      ) : (
        <button
          type="button"
          className="button"
          disabled={locked}
          onClick={() => {
            onMove({ type: "take-stack" })
          }}
          data-testid="take-stack"
        >
          Take {stackCount}
        </button>
      )}
      <button
        type="button"
        className="button"
        disabled={locked || !actions.canPass}
        onClick={() => {
          onMove({ type: "pass" })
        }}
        data-testid="pass"
      >
        Pass
      </button>
      {actions.canArmCall ? (
        <button
          type="button"
          className="button call arm"
          aria-pressed={callArmed}
          disabled={locked}
          onClick={onToggleCall}
          data-testid="arm-call"
        >
          {WORDS.callLastCard}
        </button>
      ) : null}
      {actions.showCallLastCard ? (
        <button
          type="button"
          className="button call"
          disabled={locked}
          onClick={() => {
            onMove({ type: "call-onnu" })
          }}
          data-testid="call-last-card"
        >
          {WORDS.callLastCard}
        </button>
      ) : null}
      {actions.showCatch ? (
        <button
          type="button"
          className="button call"
          disabled={locked}
          onClick={() => {
            onMove({ type: "catch" })
          }}
          data-testid="catch"
        >
          {WORDS.catch}
        </button>
      ) : null}
    </div>
  )
}

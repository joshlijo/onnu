import { useState, type ReactNode } from "react"
import { WORDS } from "../content/words"
import { HOME_PATH } from "../route"
import { RouteLink } from "./route-link"

type Props = { canEnd: boolean; onEnd: () => void }

// D86: a round button at the top left opens Home and, for the host while a game is being
// played, End game. D87: End game asks first, in D57's flat panel; Cancel sends nothing.
export function CornerMenu({ canEnd, onEnd }: Props): ReactNode {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  return (
    <nav className="corner-menu" data-testid="corner-menu">
      <button
        type="button"
        className="corner-menu-button"
        aria-label={WORDS.menu}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)
        }}
      >
        <span className="corner-menu-bars" aria-hidden="true" />
      </button>
      {open ? (
        <ul className="corner-menu-list">
          <li>
            <RouteLink path={HOME_PATH}>{WORDS.home}</RouteLink>
          </li>
          {canEnd ? (
            <li>
              <button
                type="button"
                className="corner-menu-end"
                onClick={() => {
                  setOpen(false)
                  setConfirming(true)
                }}
              >
                {WORDS.endGame}
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
      {confirming ? (
        <div className="picker end-confirm" role="dialog" aria-label={WORDS.endGameQuestion}>
          <p className="end-confirm-question">{WORDS.endGameQuestion}</p>
          <p className="end-confirm-note">{WORDS.endGameNote}</p>
          <div className="end-confirm-actions">
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                setConfirming(false)
              }}
            >
              {WORDS.cancel}
            </button>
            <button
              type="button"
              className="button end-confirm-end"
              onClick={() => {
                setConfirming(false)
                onEnd()
              }}
            >
              {WORDS.endGame}
            </button>
          </div>
        </div>
      ) : null}
    </nav>
  )
}

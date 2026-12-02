import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { WORDS } from "../content/words"
import { HOME_PATH } from "../route"
import { RouteLink } from "./route-link"

// The lobby gives neither: it has Home only. `locked` while reconnecting or awaiting an answer.
type Props = { canEnd?: boolean; locked?: boolean; onEnd?: () => void }

const ESCAPE = "Escape"

// D86: a round button at the top left opens Home and, for the host while a game is being
// played, End game. D87: End game asks first, in D57's flat panel; Cancel sends nothing.
export function CornerMenu({ canEnd = false, locked = false, onEnd }: Props): ReactNode {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const endAllowed = canEnd && onEnd !== undefined
  // A panel opened for one game must never end the next: once End game is not allowed
  // (the game finished underneath it), the question is dropped, not kept for a rematch.
  if (confirming && !endAllowed) setConfirming(false)

  // The panel is modal, so keyboard focus starts inside it, on the safe choice.
  useEffect(() => {
    if (confirming) cancelRef.current?.focus()
  }, [confirming])

  function closeOnEscape(event: KeyboardEvent): void {
    if (event.key !== ESCAPE) return
    setOpen(false)
    setConfirming(false)
  }

  return (
    <nav className="corner-menu" data-testid="corner-menu" onKeyDown={closeOnEscape}>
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
          {endAllowed ? (
            <li>
              <button
                type="button"
                className="corner-menu-end"
                disabled={locked}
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
        <div
          className="picker end-confirm"
          role="dialog"
          aria-modal="true"
          aria-label={WORDS.endGameQuestion}
        >
          <p className="end-confirm-question">{WORDS.endGameQuestion}</p>
          <p className="end-confirm-note">{WORDS.endGameNote}</p>
          <div className="end-confirm-actions">
            <button
              ref={cancelRef}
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
              disabled={locked}
              onClick={() => {
                setConfirming(false)
                onEnd?.()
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

import type { ReactNode } from "react"
import { WELCOME } from "../content/welcome"

// D177: sealed until tapped (mockup note-screen.html, N2). The whole thing is the button.
export function Envelope({ onOpen }: { onOpen: () => void }): ReactNode {
  return (
    <main className="welcome envelope-screen" data-testid="envelope">
      <button type="button" className="envelope-button" onClick={onOpen}>
        <span className="envelope" aria-hidden="true">
          <span className="envelope-flap" />
          <svg className="envelope-seal" viewBox="0 0 24 24">
            <path
              d="M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11Z"
              fill="#ffffff"
            />
          </svg>
        </span>
        <span>{WELCOME.tapToOpen}</span>
      </button>
    </main>
  )
}

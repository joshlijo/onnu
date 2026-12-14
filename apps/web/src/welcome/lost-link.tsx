import type { ReactNode } from "react"
import { WELCOME } from "../content/welcome"

// Says so instead of showing the name screen, where a name would make an unpaired player.
export function LostLink({ onNew }: { onNew: () => void }): ReactNode {
  return (
    <main className="screen" data-testid="lost-link">
      <section className="panel">
        <h1>{WELCOME.lostTitle}</h1>
        <p>{WELCOME.lostBody}</p>
        <button type="button" className="link-button" onClick={onNew}>
          {WELCOME.lostNew}
        </button>
      </section>
    </main>
  )
}

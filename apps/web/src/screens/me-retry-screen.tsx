import type { ReactNode } from "react"
import { NETWORK_TEXT } from "../room/error-text"

// D49: the server could not be reached while checking the token, which is kept.
export function MeRetryScreen({ onRetry }: { onRetry: () => void }): ReactNode {
  return (
    <main className="screen" data-testid="me-retry">
      <section className="panel">
        <p role="alert">{NETWORK_TEXT}</p>
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </section>
    </main>
  )
}

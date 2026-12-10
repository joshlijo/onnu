import type { ReactNode } from "react"
import { INSTALL_OTHER, INSTALL_STEPS } from "../content/install-steps"

const INK = "#3a2d57"

// Safari's share icon, drawn flat (D18): a box with an arrow leaving its top.
function ShareIcon(): ReactNode {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" data-testid="share-icon">
      <path
        d="M17 18H11V42H37V18H31"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M24 6V29M16 13L24 5L32 13"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// D190: `other` is any browser that is not on an iPhone or iPad.
type Props = {
  onSkip: () => void
  onBack?: () => void
  other?: boolean
  // D196: one more line under the steps, on the welcome path.
  after?: string
}

// D75: before the name on an iPhone, so the one identity is made inside the home-screen app.
export function InstallStepsScreen({ onSkip, onBack, other = false, after }: Props): ReactNode {
  const words = other ? INSTALL_OTHER : INSTALL_STEPS
  return (
    <main className="screen" data-testid="install-steps">
      <section className="panel">
        {other ? null : <ShareIcon />}
        <h1>{words.title}</h1>
        <ol className="install-steps">
          {words.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {after === undefined ? null : <p>{after}</p>}
        {other ? null : <p className="install-other">{INSTALL_STEPS.otherBrowsers}</p>}
        {onBack === undefined ? (
          <button type="button" className="link-button" onClick={onSkip} data-testid="install-skip">
            {INSTALL_STEPS.skip}
          </button>
        ) : (
          <button type="button" className="button" onClick={onBack} data-testid="install-back">
            {INSTALL_STEPS.back}
          </button>
        )}
      </section>
    </main>
  )
}

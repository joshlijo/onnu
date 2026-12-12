import { useEffect, useRef, type ReactNode } from "react"
import { PROFILE } from "../content/profile"

// The top of the profile and of each screen behind it: a round back button, then the title.
export function ScreenHeader({ title, onBack }: { title: string; onBack: () => void }): ReactNode {
  const heading = useRef<HTMLHeadingElement>(null)
  // D237: a screen reader and a keyboard start at the screen that just opened.
  useEffect(() => {
    heading.current?.focus()
  }, [])
  return (
    <header className="screen-header">
      <button
        type="button"
        className="round-button"
        aria-label={PROFILE.back}
        onClick={onBack}
        data-testid="back"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path
            d="M19 12H5M11 6l-6 6 6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
    </header>
  )
}

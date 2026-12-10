import type { ReactNode } from "react"
import { PROFILE, RULES } from "../content/profile"
import { ScreenHeader } from "../ui/screen-header"

// D173: five short rules.
export function HowToPlayScreen({ onBack }: { onBack: () => void }): ReactNode {
  return (
    <main className="profile" data-testid="rules">
      <ScreenHeader title={PROFILE.rules} onBack={onBack} />
      {RULES.map((rule) => (
        <section key={rule.title} className="rule">
          <h2>{rule.title}</h2>
          <p>{rule.text}</p>
        </section>
      ))}
    </main>
  )
}

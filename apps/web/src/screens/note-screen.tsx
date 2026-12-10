import { useEffect, type ReactNode } from "react"
import { PROFILE } from "../content/profile"
import { ME_PATH, replaceRoute } from "../route"
import { Letter } from "../welcome/letter"

type Props = { hasNote: boolean; onBack: () => void }

// D178: the letter again, without the envelope. Only the one it was written to has it.
export function NoteScreen({ hasNote, onBack }: Props): ReactNode {
  useEffect(() => {
    if (!hasNote) replaceRoute(ME_PATH)
  }, [hasNote])
  if (!hasNote) return null
  return (
    <main className="welcome" data-testid="note">
      <Letter>
        <button type="button" className="button letter-go" onClick={onBack}>
          {PROFILE.back}
        </button>
      </Letter>
    </main>
  )
}

import type { ReactNode } from "react"
import { WELCOME } from "../content/welcome"
import { PlaceScene } from "../places/place-scene"
import { useSceneShape } from "../places/scene-shape"
import { useSceneClock } from "../places/use-scene-clock"

const PETAL_TURNS = [0, 72, 144, 216, 288] as const
// Two blooms at the top left corner and two at the bottom right.
const BLOOMS = ["top-big", "top-small", "bottom-big", "bottom-small"] as const

function Bloom({ spot }: { spot: (typeof BLOOMS)[number] }): ReactNode {
  return (
    <svg className={`letter-bloom ${spot}`} viewBox="0 0 40 40" aria-hidden="true">
      {PETAL_TURNS.map((turn) => (
        <ellipse
          key={turn}
          cx="20"
          cy="10"
          rx="6"
          ry="10"
          transform={`rotate(${String(turn)} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="5" />
    </svg>
  )
}

// D177, D178: the note on blush writing paper with flowers, laid over today's place.
export function Letter({ children }: { children?: ReactNode }): ReactNode {
  const { place, band } = useSceneClock()
  const shape = useSceneShape()
  return (
    <div className="letter-screen">
      <PlaceScene place={place} band={band} shape={shape} />
      <article className="letter" data-testid="letter">
        {BLOOMS.map((spot) => (
          <Bloom key={spot} spot={spot} />
        ))}
        {WELCOME.note.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
      {children}
    </div>
  )
}

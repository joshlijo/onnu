import type { ReactNode } from "react"
import { WELCOME } from "../content/welcome"
import { PlaceScene } from "../places/place-scene"
import { useSceneShape } from "../places/scene-shape"
import { useSceneClock } from "../places/use-scene-clock"

// D177, D178: the note on lined paper, laid over today's place (mockup N1).
export function Letter({ children }: { children?: ReactNode }): ReactNode {
  const { place, band } = useSceneClock()
  const shape = useSceneShape()
  return (
    <div className="letter-screen">
      <PlaceScene place={place} band={band} shape={shape} />
      <article className="letter" data-testid="letter">
        {WELCOME.note.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
      {children}
    </div>
  )
}

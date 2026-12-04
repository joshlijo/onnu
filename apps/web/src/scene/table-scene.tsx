import type { ReactNode } from "react"
import type { PlaceId } from "./place-id"
import { PlaceScene } from "./place-scene"
import { SceneLife } from "./scene-life"
import type { TimeOfDay } from "./time-of-day"

// Sits behind everything on the table (D105, D106).
export function TableScene({ placeId, time }: { placeId: PlaceId; time: TimeOfDay }): ReactNode {
  return (
    <div className="scene" data-testid="table-scene" aria-hidden="true">
      <PlaceScene placeId={placeId} time={time} variant="table" />
      <SceneLife time={time} />
    </div>
  )
}

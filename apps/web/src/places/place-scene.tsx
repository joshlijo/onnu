import { Component, memo, Suspense, use, type ReactNode } from "react"
import { forgetFailedPlace, loadPlace, PLACE_LOADERS, type PlaceLoaders } from "./load-place"
import type { PlaceId } from "./place-ids"
import type { SceneShape } from "./scene-shape"
import { BAND_BASE, type TimeBand } from "./time-band"

type SceneProps = { place: PlaceId; band: TimeBand; shape: SceneShape }

// A place that fails to load leaves the band's colour behind it, never an error screen.
type QuietProps = { children: ReactNode; onFailure: () => void }

class QuietOnFailure extends Component<QuietProps, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  override componentDidCatch(): void {
    this.props.onFailure()
  }

  override render(): ReactNode {
    return this.state.failed ? null : this.props.children
  }
}

function LoadedBand({
  place,
  band,
  shape,
  loaders,
}: SceneProps & { loaders: PlaceLoaders }): ReactNode {
  const Art = use(loadPlace(place, loaders))[band]
  return Art === undefined ? null : <Art shape={shape} />
}

/**
 * D121-D127: the day's place in the current band, over the band's flat colour. Memoised: a scene
 * is thousands of elements, and the screen around it re-renders far more often than it changes.
 */
export const PlaceScene = memo(function PlaceScene({
  place,
  band,
  shape,
  loaders = PLACE_LOADERS,
}: SceneProps & { loaders?: PlaceLoaders }): ReactNode {
  return (
    <div
      className="place-scene"
      data-testid="place-scene"
      data-place={place}
      data-band={band}
      data-shape={shape}
      style={{ background: BAND_BASE[band] }}
    >
      {loaders[place] === undefined ? null : (
        <QuietOnFailure
          key={`${place}-${band}`}
          onFailure={() => {
            forgetFailedPlace(place, loaders)
          }}
        >
          <Suspense fallback={null}>
            <LoadedBand place={place} band={band} shape={shape} loaders={loaders} />
          </Suspense>
        </QuietOnFailure>
      )}
    </div>
  )
})

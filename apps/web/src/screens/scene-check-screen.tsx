import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { BAND_NAMES, WEEK_PLACE_NAMES } from "../content/words"
import { fpsWords, SCENE_CHECK, shownInWords } from "../content/scene-check"
import { passesGate } from "../places/frame-rate"
import { loadPlace, portedScenes } from "../places/load-place"
import { PlaceScene } from "../places/place-scene"
import type { PlaceId } from "../places/place-ids"
import { CHECK_BAND, CHECK_PLACE, readSceneQuery, sceneQueryPath } from "../places/scene-query"
import { useSceneShape, type SceneShape } from "../places/scene-shape"
import type { TimeBand } from "../places/time-band"
import { REDUCE_MOTION_QUERY, useMediaQuery } from "../places/use-media-query"
import { useSceneTiming } from "../places/use-scene-timing"

type Scene = { place: PlaceId; band: TimeBand }
const sceneKey = ({ place, band }: Scene): string => `${place}:${band}`

// A fresh load for every choice, so "shown in" always counts from opening the page.
const open = (place: PlaceId, band: TimeBand, shape: SceneShape): void => {
  window.location.assign(sceneQueryPath(place, band, shape))
}

/** D128: an unlinked page that draws one scene and measures it for the phone gate. */
export function SceneCheckScreen(): ReactNode {
  const [query, setQuery] = useState(() => readSceneQuery(window.location.search))
  const deviceShape = useSceneShape()
  const shape = query.shape ?? deviceShape
  const { place, band } = query
  const [scenes, setScenes] = useState<readonly Scene[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const isShown = useCallback(
    () => stage.current?.querySelector('[data-testid="scene-frame"]') != null,
    []
  )
  const { shownMs, fps } = useSceneTiming(isShown)
  const still = useMediaQuery(REDUCE_MOTION_QUERY)

  // A drawn place asked for in a band not drawn yet opens the gate's scene, not a blank page.
  useEffect(() => {
    let live = true
    void loadPlace(place).then((bands) => {
      if (!live || bands[band] !== undefined) return
      window.history.replaceState(null, "", sceneQueryPath(CHECK_PLACE, CHECK_BAND, shape))
      setQuery({ place: CHECK_PLACE, band: CHECK_BAND, shape })
    })
    return () => {
      live = false
    }
  }, [place, band, shape])

  // The list loads the other places only once the count is done, so they slow neither the
  // first draw nor the frames being counted.
  const counted = fps !== null
  useEffect(() => {
    if (!counted) return
    let live = true
    void portedScenes().then((found) => {
      if (live) setScenes(found)
    })
    return () => {
      live = false
    }
  }, [counted])

  const passed = shownMs !== null && fps !== null && passesGate({ shownMs, fps, still })
  return (
    <main className="scene-check">
      <div ref={stage} className="scene-check-stage">
        <PlaceScene place={place} band={band} shape={shape} />
      </div>
      <div className="scene-check-panel">
        <label>
          {SCENE_CHECK.scene}
          <select
            value={sceneKey(query)}
            onChange={(event) => {
              const chosen = scenes.find((scene) => sceneKey(scene) === event.target.value)
              if (chosen !== undefined) open(chosen.place, chosen.band, shape)
            }}
          >
            {scenes.map((scene) => (
              <option key={sceneKey(scene)} value={sceneKey(scene)}>
                {`${WEEK_PLACE_NAMES[scene.place]}, ${BAND_NAMES[scene.band]}`}
              </option>
            ))}
          </select>
        </label>
        <label>
          {SCENE_CHECK.shape}
          <select
            value={shape}
            onChange={(event) => {
              open(place, band, event.target.value === "tall" ? "tall" : "wide")
            }}
          >
            <option value="wide">{SCENE_CHECK.wide}</option>
            <option value="tall">{SCENE_CHECK.tall}</option>
          </select>
        </label>
        <p data-testid="scene-check-shown">
          {shownMs === null ? SCENE_CHECK.waiting : shownInWords(shownMs)}
        </p>
        <p data-testid="scene-check-fps">
          {shownMs === null ? null : fps === null ? SCENE_CHECK.measuring : fpsWords(fps)}
        </p>
        {still ? <p data-testid="scene-check-still">{SCENE_CHECK.still}</p> : null}
        {fps === null ? null : (
          <p data-testid="scene-check-result" className={passed ? "pass" : "fail"}>
            {passed ? SCENE_CHECK.pass : SCENE_CHECK.fail}
          </p>
        )}
      </div>
    </main>
  )
}

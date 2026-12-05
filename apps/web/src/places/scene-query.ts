import { PLACE_LOADERS, type PlaceLoaders } from "./load-place"
import { PLACE_IDS, type PlaceId } from "./place-ids"
import type { SceneShape } from "./scene-shape"
import { TIME_BANDS, type TimeBand } from "./time-band"

// D128: the check page opens on the gate's scene unless its address names another.
export const CHECK_PLACE: PlaceId = "bar"
export const CHECK_BAND: TimeBand = "evening"
const SHAPES: readonly SceneShape[] = ["wide", "tall"]

type SceneQuery = { place: PlaceId; band: TimeBand; shape: SceneShape | null }

const oneOf = <T extends string>(list: readonly T[], value: string | null): T | undefined =>
  list.find((item) => item === value)

/** `?place=&band=&shape=`; a place that is not drawn yet brings back the gate's scene. */
export function readSceneQuery(search: string, loaders: PlaceLoaders = PLACE_LOADERS): SceneQuery {
  const query = new URLSearchParams(search)
  const place = oneOf(PLACE_IDS, query.get("place"))
  const band = oneOf(TIME_BANDS, query.get("band"))
  if (place === undefined || loaders[place] === undefined) {
    return { place: CHECK_PLACE, band: CHECK_BAND, shape: null }
  }
  return { place, band: band ?? CHECK_BAND, shape: oneOf(SHAPES, query.get("shape")) ?? null }
}

export function sceneQueryPath(place: PlaceId, band: TimeBand, shape: SceneShape): string {
  return `/scenes?${new URLSearchParams({ place, band, shape }).toString()}`
}

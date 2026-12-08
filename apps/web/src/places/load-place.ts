import { PLACE_IDS, type PlaceId } from "./place-ids"
import type { PlaceBands } from "./place-types"
import { TIME_BANDS, type TimeBand } from "./time-band"

export type PlaceLoaders = Partial<Record<PlaceId, () => Promise<PlaceBands>>>

// D127: one lazy chunk per place, so a device downloads only today's place.
export const PLACE_LOADERS: PlaceLoaders = {
  metro: () => import("./metro/bands").then((module) => module.BANDS),
  "big-temple": () => import("./big-temple/bands").then((module) => module.BANDS),
  "tea-hills": () => import("./tea-hills/bands").then((module) => module.BANDS),
  procession: () => import("./procession/bands").then((module) => module.BANDS),
  beach: () => import("./beach/bands").then((module) => module.BANDS),
  bar: () => import("./bar/bands").then((module) => module.BANDS),
  "filter-coffee": () => import("./filter-coffee/bands").then((module) => module.BANDS),
}

const NOTHING_DRAWN: PlaceBands = {}
const loaded = new WeakMap<PlaceLoaders, Map<PlaceId, Promise<PlaceBands>>>()

/** The same promise for the same place, so React's `use` can wait on it across renders. */
export function loadPlace(
  place: PlaceId,
  loaders: PlaceLoaders = PLACE_LOADERS
): Promise<PlaceBands> {
  let byPlace = loaded.get(loaders)
  if (byPlace === undefined) {
    byPlace = new Map()
    loaded.set(loaders, byPlace)
  }
  const cached = byPlace.get(place)
  if (cached !== undefined) return cached
  const loader = loaders[place]
  const promise = loader === undefined ? Promise.resolve(NOTHING_DRAWN) : loader()
  byPlace.set(place, promise)
  return promise
}

/**
 * Called once a failed load (an old tab after a deploy, or offline) has been shown as the plain
 * colour, so a later mount tries again. Forgetting it any sooner would make React retry the same
 * mount at once, and a chunk that is gone for good would be fetched again and again.
 */
export function forgetFailedPlace(place: PlaceId, loaders: PlaceLoaders = PLACE_LOADERS): void {
  loaded.get(loaders)?.delete(place)
}

/** Every place and band drawn so far, for the scene tests and the check page. */
export async function portedScenes(
  loaders: PlaceLoaders = PLACE_LOADERS
): Promise<readonly { place: PlaceId; band: TimeBand }[]> {
  const scenes: { place: PlaceId; band: TimeBand }[] = []
  for (const place of PLACE_IDS) {
    if (loaders[place] === undefined) continue
    const bands = await loadPlace(place, loaders)
    for (const band of TIME_BANDS) if (bands[band] !== undefined) scenes.push({ place, band })
  }
  return scenes
}

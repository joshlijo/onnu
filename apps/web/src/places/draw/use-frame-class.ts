import { REDUCE_MOTION_QUERY, useMediaQuery } from "../use-media-query"
import { usePageHidden } from "../use-page-hidden"

/** D97, D98: a scene's classes: its movers are still under reduced motion, paused while hidden. */
export function useFrameClass(): string {
  const still = useMediaQuery(REDUCE_MOTION_QUERY)
  const paused = usePageHidden()
  return ["scene-frame", still ? "still" : "", paused ? "paused" : ""].filter(Boolean).join(" ")
}

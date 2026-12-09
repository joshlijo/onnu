import { useCallback, useSyncExternalStore } from "react"

// D125: the device's own reduce-motion setting. motion's useReducedMotion reads it once per
// mount, so a scene left open would keep moving after it is switched on.
export const REDUCE_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

/** Whether a CSS media query matches now, re-rendering the moment that changes. */
export function useMediaQuery(query: string): boolean {
  // Stable per query: a new function each render would drop and re-add the listener every time
  // the table re-renders.
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => {
        list.removeEventListener("change", onChange)
      }
    },
    [query]
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

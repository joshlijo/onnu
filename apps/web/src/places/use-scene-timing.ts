import { useEffect, useRef, useState } from "react"
import { framesPerSecond, MEASURE_MS } from "./frame-rate"

type SceneTiming = {
  /** Milliseconds from opening the page to the scene's first painted frame. */
  shownMs: number | null
  fps: number | null
}

/**
 * D128: watches animation frames until `isShown` turns true, stamps the next frame as the moment
 * the scene was painted, then counts frames for MEASURE_MS.
 */
export function useSceneTiming(isShown: () => boolean): SceneTiming {
  const [timing, setTiming] = useState<SceneTiming>({ shownMs: null, fps: null })
  // Held in a ref so a caller's new function on each render never restarts the count.
  const shown = useRef(isShown)
  useEffect(() => {
    shown.current = isShown
  })
  useEffect(() => {
    let frame = 0
    let inDom = false
    let shownAt: number | null = null
    const stamps: number[] = []
    const tick = (now: number): void => {
      if (shownAt === null) {
        if (inDom) {
          shownAt = now
          setTiming({ shownMs: Math.round(performance.now()), fps: null })
        }
        inDom = shown.current()
      } else {
        stamps.push(now)
        if (now - shownAt >= MEASURE_MS) {
          const fps = framesPerSecond(stamps)
          setTiming((current) => ({ ...current, fps }))
          return
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [])
  return timing
}

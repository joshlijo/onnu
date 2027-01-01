import { useCallback, useEffect, useRef, useState } from "react"

// Long enough to load and paint a scene, short enough that a slow network never holds up a game.
export const SCENE_WAIT_MS = 1500

/**
 * D302: whether the scene has been painted once. The first paint of a big scene holds up every
 * frame, so the deal waits for it. The frame after `onShown` is the one that paints the scene; the
 * one after that comes only when the painting is done.
 */
export function useSceneReady(): { ready: boolean; onShown: () => void } {
  const [ready, setReady] = useState(false)
  const frame = useRef(0)
  const onShown = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        setReady(true)
      })
    })
  }, [])
  useEffect(() => {
    const limit = setTimeout(() => {
      setReady(true)
    }, SCENE_WAIT_MS)
    return () => {
      clearTimeout(limit)
      cancelAnimationFrame(frame.current)
    }
  }, [])
  return { ready, onShown }
}

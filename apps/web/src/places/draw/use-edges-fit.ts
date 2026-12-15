import { useSyncExternalStore } from "react"

// D126 (A61): WebKit draws nothing once a filtered area passes about 16.7 million device pixels.
export const EDGE_AREA_BUDGET = 15_000_000

type Area = { width: number; height: number; margin: number }

// The scene covers the window as `xMidYMid slice` does: scaled by the larger of the two ratios.
function edgesFit({ width, height, margin }: Area): boolean {
  const scale = Math.max(window.innerWidth / width, window.innerHeight / height)
  const pixels = scale * window.devicePixelRatio
  return (width + 2 * margin) * (height + 2 * margin) * pixels * pixels <= EDGE_AREA_BUDGET
}

function onResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange)
  return () => {
    window.removeEventListener("resize", onChange)
  }
}

/** Whether this window is small enough for the scene's edge filter to be drawn. */
export function useEdgesFit(area: Area): boolean {
  return useSyncExternalStore(onResize, () => edgesFit(area))
}

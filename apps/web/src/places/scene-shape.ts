import { useMediaQuery } from "./use-media-query"

export type SceneShape = "wide" | "tall"

// D124: the phone table's breakpoint (src/table/hand.css), so the scene and the table switch together.
export const PHONE_QUERY = "(max-width: 700px)"

export const SCENE_SIZE: Record<SceneShape, { width: number; height: number }> = {
  wide: { width: 1600, height: 900 },
  tall: { width: 390, height: 844 },
}

const viewBox = ({ width, height }: { width: number; height: number }): string =>
  `0 0 ${String(width)} ${String(height)}`

export const VIEW_BOX: Record<SceneShape, string> = {
  wide: viewBox(SCENE_SIZE.wide),
  tall: viewBox(SCENE_SIZE.tall),
}

export function useSceneShape(): SceneShape {
  return useMediaQuery(PHONE_QUERY) ? "tall" : "wide"
}

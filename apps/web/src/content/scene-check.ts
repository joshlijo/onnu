// D128: the check page's few words. It shows only drawings and these labels.
export const SCENE_CHECK = {
  scene: "Scene",
  shape: "Shape",
  wide: "Wide",
  tall: "Tall",
  waiting: "Drawing…",
  measuring: "Measuring…",
  pass: "Pass",
  fail: "Fail",
  still: "Movers still: turn reduce motion off",
} as const

export const shownInWords = (ms: number): string => `Shown in ${String(ms)} ms`
export const fpsWords = (fps: number): string => `${String(fps)} fps`

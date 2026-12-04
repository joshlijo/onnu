// D18: the ink every flat drawing is outlined in.
export const OUTLINE = "#3a2d57"
export const OUTLINE_WIDTH = 2.5

export const OUTLINED = {
  stroke: OUTLINE,
  strokeWidth: OUTLINE_WIDTH,
  strokeLinejoin: "round",
} as const

// Every landmark is drawn in this box; CSS places and sizes it.
export const LANDMARK_BOX = "0 0 137 96"

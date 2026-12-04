import type { ReactNode } from "react"
import { LANDMARK_BOX, OUTLINE, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the palm leaves.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#ffe3ea", far: "#f7bfd0", near: "#cfe6dc", ink: "#8fd3b0" },
  day: { sky: "#fff3f6", far: "#f9d2de", near: "#d3efe2", ink: "#a8e0c4" },
  golden: { sky: "#ffe6c2", far: "#f9c9a0", near: "#c9e0c0", ink: "#9fcf9a" },
  night: { sky: "#2a2244", far: "#3b3062", near: "#332957", ink: "#5c8f7a" },
}
const FAR = "M0 150C200 70 400 70 600 140S1000 220 1200 130S1500 80 1600 120V400H0Z"
const NEAR = "M0 250C250 180 450 190 700 240S1150 300 1350 230S1550 210 1600 230V400H0Z"
const TRUNK = "#d9b48f"
const TRUNK_PATH = "M10 60C8 42 10 24 16 12"
const LEAVES =
  "M16 12Q0 2-6 12Q6 8 16 12ZM16 12Q32 0 40 8Q28 6 16 12ZM16 12Q16-4 6-8Q16 2 16 12ZM16 12Q30 14 32 26Q24 16 16 12Z"
const TREES = [
  { x: 50, scale: 1 },
  { x: 92, scale: 0.8 },
] as const

export function Palms({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-palms"
        aria-hidden="true"
      >
        {TREES.map((tree) => (
          <g
            key={tree.x}
            transform={`translate(${String(tree.x)} 26) scale(${String(tree.scale)})`}
          >
            <path
              d={TRUNK_PATH}
              fill="none"
              stroke={OUTLINE}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path d={TRUNK_PATH} fill="none" stroke={TRUNK} strokeWidth="3" strokeLinecap="round" />
            <path d={LEAVES} fill={palette.ink} {...OUTLINED} />
          </g>
        ))}
      </svg>
    </>
  )
}

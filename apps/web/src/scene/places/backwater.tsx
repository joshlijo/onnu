import type { ReactNode } from "react"
import { LANDMARK_BOX, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the water.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#f6ece8", far: "#cfe6d6", near: "#bcd9cc", ink: "#d3dcf4" },
  day: { sky: "#f3fbf6", far: "#d3efe2", near: "#bfe3d3", ink: "#cfe0ff" },
  golden: { sky: "#fff0d2", far: "#d9e6c0", near: "#b9d6b0", ink: "#f0d7b0" },
  night: { sky: "#1f2a3a", far: "#2c4a46", near: "#25403c", ink: "#2b3a5a" },
}
const FAR = "M0 200C260 140 460 150 700 200S1150 250 1350 190S1550 160 1600 180V400H0Z"
const NEAR = "M0 300C280 260 520 280 800 305S1350 335 1600 300V400H0Z"
const RIPPLE_DAY = "#a9c2ff"
const RIPPLE_NIGHT = "#4a5f8a"
const HULL = "#c9a27a"
const ROOF_DAY = "#fff0cc"
const ROOF_NIGHT = "#e8d9a8"
const LANTERN = "#ffd98c"

// A houseboat on the water; at night its lantern is lit.
export function Backwater({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  const night = time === "night"
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-backwater"
        aria-hidden="true"
      >
        <rect x="0" y="58" width="137" height="40" rx="12" fill={palette.ink} />
        <path
          d="M10 66h20M60 72h26M100 64h18"
          stroke={night ? RIPPLE_NIGHT : RIPPLE_DAY}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g transform="translate(36 40)">
          <path d="M0 18Q30 30 64 18L58 28H6Z" fill={HULL} {...OUTLINED} />
          <path d="M10 18Q32 -2 54 18Z" fill={night ? ROOF_NIGHT : ROOF_DAY} {...OUTLINED} />
          {night ? <circle cx="32" cy="12" r="3" fill={LANTERN} data-testid="night-light" /> : null}
        </g>
      </svg>
    </>
  )
}

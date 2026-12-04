import type { ReactNode } from "react"
import { LANDMARK_BOX, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the sea.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#ffe8e4", far: "#f3cfd9", near: "#f6dcc4", ink: "#c9c4ee" },
  day: { sky: "#eef6ff", far: "#dfe5ff", near: "#f9e6c8", ink: "#bcd0ff" },
  golden: { sky: "#ffe9c4", far: "#f7cfae", near: "#f3d4a4", ink: "#f0b78f" },
  night: { sky: "#1f2244", far: "#2b3368", near: "#3b3062", ink: "#2b3368" },
}
const FAR = "M0 170C220 110 420 120 650 170S1050 230 1250 160S1500 120 1600 150V400H0Z"
const NEAR = "M0 290C300 250 560 270 860 300S1350 330 1600 290V400H0Z"
const LAMP_DAY = "#ffd98c"
const LAMP_NIGHT = "#ffe9a8"
const BAND = "#ff6b6b"

export function Lighthouse({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  const night = time === "night"
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-lighthouse"
        aria-hidden="true"
      >
        <rect x="0" y="62" width="137" height="12" rx="6" fill={palette.ink} />
        <g transform="translate(86 14)">
          <path d="M6 52L10 10H22L26 52Z" fill="#fff" {...OUTLINED} />
          <path d="M8 24H24M7 38H25" stroke={BAND} strokeWidth="5" />
          <rect
            x="9"
            y="2"
            width="14"
            height="9"
            fill={night ? LAMP_NIGHT : LAMP_DAY}
            {...OUTLINED}
          />
          {night ? (
            <path d="M23 6L48 -2V14Z" fill={LAMP_NIGHT} opacity="0.6" data-testid="night-light" />
          ) : null}
        </g>
      </svg>
    </>
  )
}

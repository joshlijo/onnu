import type { ReactNode } from "react"
import { LANDMARK_BOX, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the tea rows.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#f9f2ea", far: "#d9e8c4", near: "#b9d8a8", ink: "#8fc79a" },
  day: { sky: "#fbfff3", far: "#cfeec0", near: "#a8dca0", ink: "#7cc48a" },
  golden: { sky: "#fff1cf", far: "#d8e6b0", near: "#b3d494", ink: "#8dba6e" },
  night: { sky: "#22263a", far: "#2f4a3a", near: "#283f33", ink: "#3f6a50" },
}
const FAR = "M0 130C180 60 360 80 560 150S940 230 1160 140S1480 70 1600 110V400H0Z"
const NEAR = "M0 260C240 200 460 230 720 270S1180 320 1400 250S1560 230 1600 240V400H0Z"
const ROW_COUNT = 5
const ROW_GAP = 9
const WALL = "#fff"
const ROOF = "#ff8a8a"

function rowPath(row: number): string {
  return `M0 ${String(50 + row * ROW_GAP)}Q68 ${String(38 + row * ROW_GAP)} 137 ${String(52 + row * ROW_GAP)}`
}

export function TeaHills({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-tea-hills"
        aria-hidden="true"
      >
        {Array.from({ length: ROW_COUNT }, (_, row) => (
          <path
            key={row}
            d={rowPath(row)}
            fill="none"
            stroke={palette.ink}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="10 5"
          />
        ))}
        <g transform="translate(14 20)">
          <rect x="0" y="10" width="22" height="16" fill={WALL} {...OUTLINED} />
          <path d="M-3 12L11 0 25 12Z" fill={ROOF} {...OUTLINED} />
        </g>
      </svg>
    </>
  )
}

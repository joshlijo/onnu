import type { ReactNode } from "react"
import { LANDMARK_BOX, OUTLINE, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the rice rows.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#f9f1e8", far: "#dcecbc", near: "#bfe0a0", ink: "#98cf84" },
  day: { sky: "#fbfff3", far: "#d8f5b8", near: "#b8e89a", ink: "#8fd36f" },
  golden: { sky: "#fff0c9", far: "#e2e8ac", near: "#c5dc8c", ink: "#a5c668" },
  night: { sky: "#1f2a2a", far: "#2f4a3a", near: "#283f33", ink: "#3f6a50" },
}
const FAR = "M0 190C240 150 480 160 720 195S1180 240 1400 190S1550 170 1600 180V400H0Z"
const NEAR = "M0 290C260 270 520 285 800 300S1340 320 1600 290V400H0Z"
const ROW_COUNT = 4
const ROW_GAP = 9
const STRAW = "#e6c27a"
const EGRET = "#fff"
const HEAD = "#f3d9b8"

function rowPath(row: number): string {
  return `M0 ${String(58 + row * ROW_GAP)}Q68 ${String(50 + row * ROW_GAP)} 137 ${String(60 + row * ROW_GAP)}`
}

// Rice rows, a scarecrow and a white egret.
export function PaddyFields({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-paddy-fields"
        aria-hidden="true"
      >
        {Array.from({ length: ROW_COUNT }, (_, row) => (
          <path
            key={row}
            d={rowPath(row)}
            fill="none"
            stroke={palette.ink}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="12 4"
          />
        ))}
        <g transform="translate(24 12)">
          <path d="M16 20V56M2 30H30" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
          <path d="M2 30H30" stroke={STRAW} strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="14" r="7" fill={HEAD} {...OUTLINED} />
          <path d="M6 11H26L16 0Z" fill={STRAW} {...OUTLINED} />
        </g>
        <g transform="translate(88 30)">
          <ellipse cx="16" cy="18" rx="12" ry="7" fill={EGRET} {...OUTLINED} />
          <path
            d="M26 14Q34 4 30 0"
            fill="none"
            stroke={OUTLINE}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M30 0L38 3" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 25V36M19 25V36" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </>
  )
}

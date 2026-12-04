import type { ReactNode } from "react"
import { WORDS } from "../../content/words"
import { LANDMARK_BOX, OUTLINE, OUTLINED } from "../outline"
import { PlaceBackdrop } from "../place-backdrop"
import type { PlaceArtProps, ScenePalette } from "../place-types"
import type { TimeOfDay } from "../time-of-day"

// ink = the pond.
const PALETTES: Record<TimeOfDay, ScenePalette> = {
  dawn: { sky: "#f6efe8", far: "#cfe6c6", near: "#b4d9b0", ink: "#cfd9f2" },
  day: { sky: "#f3fbf3", far: "#c6ecc6", near: "#a8dca0", ink: "#cfe0ff" },
  golden: { sky: "#fff0cf", far: "#d3e5b4", near: "#b0d29a", ink: "#f0d6ae" },
  night: { sky: "#1c2a26", far: "#294236", near: "#223a2f", ink: "#2b3a5a" },
}
const FAR = "M0 120C140 40 300 50 460 120S760 200 960 110S1340 40 1600 100V400H0Z"
const NEAR = "M0 250C260 190 500 215 760 255S1240 310 1600 240V400H0Z"
const SKIN = "#c9c2d9"
const MOON = "#fff1c9"
const SLEEP = "#fff1c9"

// Awake by day with an open eye; asleep at night with "z z", and the moon sits in its pond.
export function JungleElephant({ time, variant }: PlaceArtProps): ReactNode {
  const palette = PALETTES[time]
  const night = time === "night"
  return (
    <>
      <PlaceBackdrop time={time} palette={palette} farPath={FAR} nearPath={NEAR} />
      <svg
        className={`place-landmark landmark-${variant}`}
        viewBox={LANDMARK_BOX}
        data-testid="landmark-jungle-elephant"
        aria-hidden="true"
      >
        <ellipse cx="108" cy="68" rx="26" ry="9" fill={palette.ink} {...OUTLINED} />
        {night ? <circle cx="108" cy="68" r="4" fill={MOON} data-testid="night-light" /> : null}
        <g transform="translate(8 14)">
          <rect x="6" y="18" width="50" height="30" rx="14" fill={SKIN} {...OUTLINED} />
          <rect x="14" y="42" width="9" height="16" rx="3" fill={SKIN} {...OUTLINED} />
          <rect x="38" y="42" width="9" height="16" rx="3" fill={SKIN} {...OUTLINED} />
          <circle cx="62" cy="28" r="13" fill={SKIN} {...OUTLINED} />
          <ellipse cx="55" cy="31" rx="6" ry="9" fill={SKIN} {...OUTLINED} />
          <path
            d="M72 34Q82 42 76 54"
            fill="none"
            stroke={OUTLINE}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M72 34Q82 42 76 54"
            fill="none"
            stroke={SKIN}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {night ? (
            <>
              <path
                d="M62 25q3 2 6 0"
                fill="none"
                stroke={OUTLINE}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <text x="72" y="12" fontSize="10" fontWeight="700" fill={SLEEP} data-testid="sleep-z">
                {WORDS.sleeping}
              </text>
            </>
          ) : (
            <circle cx="65" cy="24" r="1.8" fill={OUTLINE} />
          )}
        </g>
      </svg>
    </>
  )
}

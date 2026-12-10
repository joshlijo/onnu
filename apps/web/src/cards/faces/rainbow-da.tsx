import type { ReactNode } from "react"
import { BLUSH, WHITE, lines, type FaceProps } from "./face-parts"
import { RainbowSun } from "./rainbow-sun"

const BANDS: [radius: number, colour: string][] = [
  [36, "#ff6b6b"],
  [30, "#ffbf3f"],
  [24, "#37c28a"],
  [18, "#6a8bff"],
]
const BAND_WIDTH = 6
// One wide ink arc behind all four bands is their shared outline.
const OUTLINE = { radius: 27, width: 30 } as const
const CENTRE_X = 50
const BASE_Y = 68
// Moves the rainbow and clouds down to make room for the sun.
const RAINBOW_DROP = 11
const CLOUD_XS = [23, 77] as const
const CLOUD_Y = 71
const CLOUD_SHAPE = "M-13 11C-23 11-23-5-12-5-11-18 10-19 11-6 23-8 24 11 13 11Z"

function arc(radius: number): string {
  const from = String(CENTRE_X - radius)
  const to = String(CENTRE_X + radius)
  return `M${from} ${String(BASE_Y)}A${String(radius)} ${String(radius)} 0 0 1 ${to} ${String(BASE_Y)}`
}

function CloudFace({ ink, x }: { ink: string; x: number }): ReactNode {
  return (
    <>
      <circle cx={x - 5} cy="70" r="2.4" fill={ink} />
      <circle cx={x + 5} cy="70" r="2.4" fill={ink} />
      <path d={`M${String(x - 4)} 75q4 4 8 0`} {...lines(ink, 2.4)} />
      <ellipse cx={x - 10} cy="75" rx="3.2" ry="2" fill={BLUSH} />
      <ellipse cx={x + 10} cy="75" rx="3.2" ry="2" fill={BLUSH} />
    </>
  )
}

// D184 Rainbow da: four solid bands in one outline, a smiling cloud at each foot, a small sun.
// No gradient (docs/mockups/cards/tidy-final.html).
export function RainbowDaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <g transform={`translate(0 ${String(RAINBOW_DROP)})`}>
        <path d={arc(OUTLINE.radius)} fill="none" stroke={ink} strokeWidth={OUTLINE.width} />
        {BANDS.map(([radius, colour]) => (
          <path key={radius} d={arc(radius)} fill="none" stroke={colour} strokeWidth={BAND_WIDTH} />
        ))}
        <path d="M8 68h30M62 68h30" {...lines(ink, 3.4)} />
        {CLOUD_XS.map((x) => (
          <path
            key={x}
            d={CLOUD_SHAPE}
            transform={`translate(${String(x)} ${String(CLOUD_Y)})`}
            fill={WHITE}
            stroke={ink}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
        ))}
        {CLOUD_XS.map((x) => (
          <CloudFace key={x} ink={ink} x={x} />
        ))}
      </g>
      <RainbowSun ink={ink} />
    </>
  )
}

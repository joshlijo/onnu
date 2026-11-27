import { useId, type ReactNode } from "react"
import type { TimeOfDay } from "./time-of-day"

const SUN = "#ffd98c"
const HILLS = ["#f9d2de", "#d3efe2", "#dfe5ff"]
const HILL_PATHS = [
  "M0 150C200 70 400 70 600 140S1000 220 1200 130S1500 80 1600 120V400H0Z",
  "M0 250C250 180 450 190 700 240S1150 300 1350 230S1550 210 1600 230V400H0Z",
  "M0 320C300 280 600 290 900 320S1400 350 1600 310V400H0Z",
]
const DESK = "#2a2244"
const DOT = "rgba(255, 255, 255, 0.1)"
const DOT_SPACING = 18
const MAT = "#3b3062"
const MAT_RIM = "#332957"
const MAT_EDGE = "#ece6ff"
const STITCH = "rgba(236, 230, 255, 0.35)"
const MOON = "#fff1c9"

// D22: paper hills under a sun by day. From the mockup, as SVG.
function DayScene(): ReactNode {
  return (
    <>
      <svg className="scene-sun" viewBox="0 0 100 100" data-testid="sun" aria-hidden="true">
        <circle cx="50" cy="50" r="34" fill={SUN} />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke={SUN}
          strokeWidth="4"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>
      <svg
        className="scene-hills"
        viewBox="0 0 1600 400"
        preserveAspectRatio="none"
        data-testid="hills"
        aria-hidden="true"
      >
        {HILL_PATHS.map((path, index) => (
          <path key={path} d={path} fill={HILLS[index]} />
        ))}
      </svg>
    </>
  )
}

// D22, D50: the stitched mat on a dotted desk under a moon. The dots are an SVG pattern,
// not the mockup's radial-gradient, so nothing on the table is a gradient.
function NightScene(): ReactNode {
  const dots = useId()
  return (
    <svg className="scene-night" aria-hidden="true">
      <defs>
        <pattern id={dots} width={DOT_SPACING} height={DOT_SPACING} patternUnits="userSpaceOnUse">
          <circle cx={DOT_SPACING / 2} cy={DOT_SPACING / 2} r="1.8" fill={DOT} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={DESK} />
      <rect width="100%" height="100%" fill={`url(#${dots})`} />
      <rect x="6%" y="19%" width="88%" height="58%" rx="999" fill={MAT_EDGE} />
      <rect x="6.4%" y="19.6%" width="87.2%" height="56.8%" rx="999" fill={MAT_RIM} />
      <rect x="7.6%" y="21.4%" width="84.8%" height="53.2%" rx="999" fill={MAT} />
      <rect
        x="8.6%"
        y="23%"
        width="82.8%"
        height="50%"
        rx="999"
        fill="none"
        stroke={STITCH}
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <svg x="86%" y="4%" width="9%" height="16%" viewBox="0 0 100 100">
        <path d="M62 8a40 40 0 1 0 30 58A34 34 0 1 1 62 8z" fill={MOON} />
        <g fill={MOON}>
          <circle cx="16" cy="18" r="2.4" />
          <circle cx="30" cy="40" r="1.6" />
          <circle cx="8" cy="54" r="1.8" />
        </g>
      </svg>
    </svg>
  )
}

// Sits behind everything on the table.
export function TableScene({ mode }: { mode: TimeOfDay }): ReactNode {
  return (
    <div className={`scene scene-${mode}`} data-testid="table-scene" aria-hidden="true">
      {mode === "day" ? <DayScene /> : <NightScene />}
    </div>
  )
}

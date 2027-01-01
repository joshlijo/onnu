import type { ReactNode } from "react"
import type { Card } from "@onnu/rules"
import { WHITE } from "./faces/face-parts"

type PowerKind = Exclude<Card["kind"], "number">

type ScaledKind = Exclude<PowerKind, "rainbow-da">

const ICON_VIEW_BOX = "0 0 24 24"
const BOUNCE_VIEW_BOX = "0 0 24 28"
const CENTRE = 12
const BOUNCE_CENTRE_Y = 14
// D183: every symbol paints this line weight, whatever its scale.
const LINE_WEIGHT = 2.9
// D183: scaled by what each symbol paints, so they look the same size.
const SCALE: Record<ScaledKind, number> = {
  poda: 0.84,
  thirumbu: 0.86,
  konjo: 1.12,
  neraiya: 1.12,
  kovam: 0.94,
  "addi-venuma": 0.9,
  unmaiya: 0.9,
  swap: 1,
}
const RAINBOW_BANDS = ["#ff6b6b", "#ffbf3f", "#37c28a", "#6a8bff"]
const BAND_WIDTH = 2.7
const OUTER_RADIUS = 10.5
const RAINBOW_BASE_Y = 17.5
const LINE = {
  fill: "none",
  stroke: "var(--cink)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

function DrawCount({ count }: { count: number }): ReactNode {
  return (
    <text x="12" y="17" textAnchor="middle" fontSize="14" fill="var(--cink)">
      +{count}
    </text>
  )
}

function TinyRainbow(): ReactNode {
  return RAINBOW_BANDS.map((colour, index) => {
    const radius = OUTER_RADIUS - BAND_WIDTH * index
    const from = String(CENTRE - radius)
    const to = String(CENTRE + radius)
    const base = String(RAINBOW_BASE_Y)
    const arc = `M${from} ${base}A${String(radius)} ${String(radius)} 0 0 1 ${to} ${base}`
    return <path key={colour} d={arc} fill="none" stroke={colour} strokeWidth={BAND_WIDTH} />
  })
}

// D19: the rule at a glance on every power card, whatever its drawing.
const SYMBOL: Record<ScaledKind, ReactNode> = {
  poda: (
    <>
      <circle cx="12" cy="12" r="8" {...LINE} />
      <path d="M6.5 17.5l11-11" {...LINE} />
    </>
  ),
  thirumbu: <path d="M5 8h13M14.5 4.5L18 8l-3.5 3.5M19 16H6M9.5 12.5L6 16l3.5 3.5" {...LINE} />,
  konjo: <DrawCount count={2} />,
  neraiya: <DrawCount count={4} />,
  kovam: <path d="M5 12h14M8.5 7v10M12 7v10M15.5 7v10" {...LINE} />,
  "addi-venuma": <path d="M9 6L4 11l5 5M4 11h9a6 6 0 0 1 0 12h-2" {...LINE} />,
  // D158: the side eye, matching the face (docs/mockups/cards/unmaiya-corners.html, option C).
  unmaiya: (
    <>
      <path d="M2.6 12q9.4-9.4 18.8 0q-9.4 9.4-18.8 0z" {...LINE} />
      <circle cx="15" cy="12" r="3" fill="var(--cink)" />
    </>
  ),
  // D270: the bandit's mask, filled, not lined (docs/mockups/cards/swap-round-4.html, K6).
  // D280: the band curves, so its middle at the eyes is y = 10.94, not the mask's own middle.
  swap: (
    <>
      <path d="M1.8 9.6Q12 5.6 22.2 9.6L21.6 15.4Q12 11.6 2.4 15.4Z" fill="var(--cink)" />
      <ellipse cx="7.6" cy="10.94" rx="2.6" ry="1.9" fill={WHITE} />
      <ellipse cx="16.4" cy="10.94" rx="2.6" ry="1.9" fill={WHITE} />
    </>
  ),
}

// Addi venuma's drawing is not centred like the others, so it has its own box.
function boxOf(kind: PowerKind): { viewBox: string; centreY: number } {
  return kind === "addi-venuma"
    ? { viewBox: BOUNCE_VIEW_BOX, centreY: BOUNCE_CENTRE_Y }
    : { viewBox: ICON_VIEW_BOX, centreY: CENTRE }
}

function ScaledSymbol({ kind }: { kind: ScaledKind }): ReactNode {
  const scale = SCALE[kind]
  const { centreY } = boxOf(kind)
  const around = `${String(CENTRE)} ${String(centreY)}`
  const back = `${String(-CENTRE)} ${String(-centreY)}`
  return (
    <g transform={`translate(${around}) scale(${String(scale)}) translate(${back})`}>
      <g strokeWidth={LINE_WEIGHT / scale}>{SYMBOL[kind]}</g>
    </g>
  )
}

type Props = { kind: PowerKind; x: number; y: number; size: number }

export function CornerSymbol({ kind, x, y, size }: Props): ReactNode {
  return (
    <svg
      viewBox={boxOf(kind).viewBox}
      x={x}
      y={y}
      width={size}
      height={size}
      data-testid="corner-symbol"
      aria-hidden="true"
    >
      {kind === "rainbow-da" ? <TinyRainbow /> : <ScaledSymbol kind={kind} />}
    </svg>
  )
}

import type { ReactNode } from "react"
import type { Card } from "@onnu/rules"

type PowerKind = Exclude<Card["kind"], "number">

const ICON_VIEW_BOX = "0 0 24 24"
const BOUNCE_VIEW_BOX = "0 0 24 28"
const RAINBOW_DOTS = ["#ff6b6b", "#ffbf3f", "#37c28a", "#6a8bff"]
const DOT_RADIUS = 2.2
const DOT_STEP = DOT_RADIUS * 2.6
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

// D19: the rule at a glance on every power card, whatever its drawing.
const SYMBOL: Record<PowerKind, ReactNode> = {
  poda: (
    <>
      <circle cx="12" cy="12" r="8" {...LINE} strokeWidth="3" />
      <path d="M6.5 17.5l11-11" {...LINE} strokeWidth="3" />
    </>
  ),
  thirumbu: <path d="M5 9h12l-3-3M19 15H7l3 3" {...LINE} strokeWidth="2.6" />,
  konjo: <DrawCount count={2} />,
  neraiya: <DrawCount count={4} />,
  kovam: <path d="M4 12h16M8 9v6M12 9v6M16 9v6" {...LINE} strokeWidth="2.6" />,
  "rainbow-da": (
    <g transform="translate(3 12)">
      {RAINBOW_DOTS.map((fill, index) => (
        <circle key={fill} cx={index * DOT_STEP} cy="0" r={DOT_RADIUS} fill={fill} />
      ))}
    </g>
  ),
  "addi-venuma": <path d="M9 6L4 11l5 5M4 11h9a6 6 0 0 1 0 12h-2" {...LINE} strokeWidth="2.6" />,
  // D158: the side eye, matching the face (docs/mockups/cards/unmaiya-corners.html, option C).
  unmaiya: (
    <>
      <path d="M2.6 12q9.4-9.4 18.8 0q-9.4 9.4-18.8 0z" {...LINE} strokeWidth="2.6" />
      <circle cx="15" cy="12" r="3" fill="var(--cink)" />
    </>
  ),
}

type Props = { kind: PowerKind; x: number; y: number; size: number }

export function CornerSymbol({ kind, x, y, size }: Props): ReactNode {
  return (
    <svg
      viewBox={kind === "addi-venuma" ? BOUNCE_VIEW_BOX : ICON_VIEW_BOX}
      x={x}
      y={y}
      width={size}
      height={size}
      data-testid="corner-symbol"
      aria-hidden="true"
    >
      {SYMBOL[kind]}
    </svg>
  )
}

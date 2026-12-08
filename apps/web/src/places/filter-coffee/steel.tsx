import type { ReactNode } from "react"
import { at, Fill, Stroke } from "../draw/paint"
import { blob, wob, pts } from "../draw/paths"

// D123: two short steel tumblers in their davaras, side by side and touching (steel.js).

export type SteelPalette = {
  lt: string
  md: string
  dk: string
  hi: string
  warm: string
  coffee: string
  froth: string
}

// Each scene's light tints the steel.
export const STEEL = {
  fog: {
    lt: "#eef2f2",
    md: "#b9c4c6",
    dk: "#7d8a8e",
    hi: "#ffffff",
    warm: "#f6d8c8",
    coffee: "#6a3e22",
    froth: "#e2c49a",
  },
  shade: {
    lt: "#dde6dc",
    md: "#a4b0a6",
    dk: "#66726a",
    hi: "#fbfff0",
    warm: "#e8f0b0",
    coffee: "#5a3420",
    froth: "#dcc49a",
  },
  rain: {
    lt: "#d8d4e0",
    md: "#9a96a8",
    dk: "#5e5a6e",
    hi: "#ffe9c4",
    warm: "#f6c27a",
    coffee: "#4a2a16",
    froth: "#d4b086",
  },
  night: {
    lt: "#c4ccd6",
    md: "#7f8a98",
    dk: "#4a5262",
    hi: "#ffe3b0",
    warm: "#f0b866",
    coffee: "#3b2314",
    froth: "#c9a77a",
  },
} as const satisfies Record<string, SteelPalette>

// Where every scene stands the pair: the left davara's centre, the ledge, the size.
export const PAIR_X = 190
export const PAIR_Y = 642
export const PAIR_SCALE = 0.88

/** One tumbler in its davara, origin at the davara's foot. */
function SteelCup({ c, seed }: { c: SteelPalette; seed: number }): ReactNode {
  return (
    <>
      <Fill d={blob(0, -50, 66, 10, 0.8, seed, 20)} fill={c.dk} />
      <Fill d={wob(pts([-32, -46, -40, -118, 40, -118, 32, -46]), 0.8, seed + 1)} fill={c.md} />
      <Fill d={wob(pts([-32, -46, -40, -118, -18, -118, -14, -46]), 0.6, seed + 2)} fill={c.lt} />
      <Fill
        d={wob(pts([-27, -54, -32, -112, -26, -112, -22, -54]), 0.4, seed + 3)}
        fill={c.hi}
        opacity={0.9}
      />
      <Fill
        d={wob(pts([14, -46, 20, -118, 40, -118, 32, -46]), 0.6, seed + 4)}
        fill={c.dk}
        opacity={0.7}
      />
      <Fill
        d={wob(pts([23, -56, 28, -108, 32, -108, 27, -56]), 0.4, seed + 5)}
        fill={c.warm}
        opacity={0.5}
      />
      <Stroke d="M-36 -100h72" stroke={c.dk} width={1.6} opacity={0.35} />
      <Fill d={blob(0, -120, 44, 8, 0.4, seed + 6, 18)} fill={c.lt} />
      <Fill d={blob(0, -120, 38, 6, 0.3, seed + 7, 16)} fill={c.coffee} />
      <Fill d={blob(-3, -121, 26, 4, 0.3, seed + 8, 14)} fill={c.froth} />
      <Stroke d="M-43 -119Q0 -110 43 -119" stroke={c.hi} width={3.4} opacity={0.75} />
      <Fill d={wob(DAVARA, 1, seed + 9)} fill={c.md} />
      <Fill
        d={wob(pts([-62, -48, -55, -38, -51, -8, -34, -4, -40, -36, -47, -45]), 0.6, seed + 10)}
        fill={c.lt}
      />
      <Fill
        d={wob(pts([32, -43, 42, -34, 44, -4, 51, -6, 54, -36, 64, -48]), 0.6, seed + 11)}
        fill={c.dk}
        opacity={0.8}
      />
      <Stroke d="M-66 -50Q0 -35 66 -50" stroke={c.hi} width={3.2} opacity={0.85} />
      <Stroke d="M-55 -18Q0 -11 55 -18" stroke={c.dk} width={1.6} opacity={0.35} />
      <Stroke d="M-48 0H48" stroke={c.dk} width={3} opacity={0.6} />
    </>
  )
}

const DAVARA = pts([
  -66, -50, -58, -40, -55, -8, -48, 0, 48, 0, 55, -8, 58, -40, 66, -50, 38, -42, 0, -40, -38, -42,
])

/** Where the pair stands: the left davara's foot and the size. The wide scenes use the default. */
export type PairSpot = { x?: number; y?: number; scale?: number }

const spot = ({ x = PAIR_X, y = PAIR_Y, scale = PAIR_SCALE }: PairSpot): string => at(x, y, scale)

/** The pair, touching, with their shared shadow. */
export function SteelPair({ c, ...where }: { c: SteelPalette } & PairSpot): ReactNode {
  return (
    <g transform={spot(where)}>
      <Fill d={blob(66, 4, 150, 10, 2, 991)} fill="#3a2a20" opacity={0.25} />
      <SteelCup c={c} seed={700} />
      <g transform="translate(130,2)">
        <SteelCup c={c} seed={720} />
      </g>
    </g>
  )
}

/** Two thin curls of steam, one from each cup, leaning together. */
export function PairSteam({ colour, ...where }: { colour: string } & PairSpot): ReactNode {
  return (
    <g transform={spot(where)}>
      <g className="place-steam" data-mover="steam">
        <Stroke
          d="M-4 -136C-22 -166 14 -190 -2 -222S20 -266 30 -296"
          stroke={colour}
          width={8}
          opacity={0.75}
        />
      </g>
      <g className="place-steam" data-mover="steam" style={{ animationDelay: "-2.5s" }}>
        <Stroke
          d="M132 -134C150 -164 114 -188 128 -220S106 -262 98 -292"
          stroke={colour}
          width={8}
          opacity={0.7}
        />
      </g>
    </g>
  )
}

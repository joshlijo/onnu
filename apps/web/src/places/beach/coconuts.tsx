import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, pts, wob } from "../draw/paths"

// a.js seaCoconut and aVessels: two tender coconuts touching, one striped straw each. There is no
// filter coffee in Chennai (5 Dec 2026), so no tumblers and no steam on the beach.

const FIRST = { x: 275, seed: 700, straw: 36 } as const
const SECOND = { x: 390, seed: 710, straw: -30 } as const
const NIGHT_INK = "#1a1530"

/** How much of the night's ink lies over the pair, so the coconuts sit in the band's light. */
export const COCONUT_DIM = { morning: 0, day: 0, evening: 0.15, night: 0.45 } as const

type Look = { mono?: string }

function Coconut(props: { x: number; seed: number; straw: number } & Look): ReactNode {
  const { x, seed, straw, mono } = props
  const c = (colour: string): string => mono ?? colour
  const lean = straw > 0
  const body = (
    <>
      <Fill d={blob(x, 646, 62, 8, 1, seed)} fill="#5a3a20" opacity={0.25} />
      <Fill
        d={wob(
          pts([
            x - 58,
            600,
            x - 50,
            548,
            x - 24,
            520,
            x + 24,
            520,
            x + 50,
            548,
            x + 58,
            600,
            x + 36,
            640,
            x - 36,
            640,
          ]),
          2,
          seed + 1
        )}
        fill={c("#6fa23a")}
      />
      <Fill
        d={wob(
          pts([
            x + 18,
            524,
            x + 48,
            550,
            x + 54,
            600,
            x + 32,
            636,
            x + 16,
            636,
            x + 30,
            596,
            x + 28,
            552,
          ]),
          1.5,
          seed + 2
        )}
        fill={c("#4f8228")}
      />
      <Fill
        d={wob(pts([x - 44, 560, x - 34, 536, x - 24, 540, x - 36, 590]), 1.2, seed + 3)}
        fill={c("#a6d070")}
        opacity={0.8}
      />
      <Fill d={blob(x, 522, 26, 9, 1, seed + 4)} fill={c("#f4ecd0")} />
      <Fill d={blob(x, 522, 20, 6, 0.8, seed + 5)} fill={c("#e2d6ae")} />
      <Fill d={blob(x + 4, 522, 6, 2.5, 0.3, seed + 6)} fill={c("#6a5a3a")} />
      <Stroke d={path`M${x + 4} 522L${x + straw} 446`} stroke={c("#f2f2ee")} width={7} />
      <Stroke
        d={path`M${x + 4} 522L${x + straw} 446`}
        stroke={c(lean ? "#d9534f" : "#3a8ac0")}
        width={7}
        dash="10 10"
      />
      <Stroke d={path`M${x + straw} 446l${lean ? 14 : -14} -8`} stroke={c("#f2f2ee")} width={7} />
    </>
  )
  return mono === undefined ? <g data-part="coconut">{body}</g> : body
}

function Pair(look: Look): ReactNode {
  return (
    <>
      <Coconut {...FIRST} {...look} />
      <Coconut {...SECOND} {...look} />
    </>
  )
}

/** The pair, drawn where a.js draws it (wide coordinates), dimmed by the band's light. */
export function Coconuts({ dim }: { dim: number }): ReactNode {
  return (
    <>
      <Pair />
      {dim === 0 ? null : (
        <g opacity={dim}>
          <Pair mono={NIGHT_INK} />
        </g>
      )}
    </>
  )
}

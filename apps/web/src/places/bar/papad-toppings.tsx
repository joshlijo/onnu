import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, wob, type Point } from "../draw/paths"
import type { Projector } from "./camera"

// bar-food2.js papad3: the heap's onion, tomato and coriander, then sev and chilli powder.

export type ToppingKind = "onion" | "tomato" | "cori"
export const MOUND_R = 0.08
/** The heap's height at distance d from its middle. */
export const mound = (d: number): number => 0.014 + (1 - d / MOUND_R) * 0.01

export function Topping(props: {
  kind: ToppingKind
  p: Point
  w: number
  seed: number
  index: number
}): ReactNode {
  const { kind, p, w, seed, index: i } = props
  const [x, y] = p
  if (kind === "onion") {
    return (
      <>
        <Fill
          d={wob(
            pts([x - w, y, x, y - w * 0.7, x + w, y - w * 0.1, x + w * 0.2, y + w * 0.7]),
            w * 0.1,
            seed + 400 + i
          )}
          fill="#f6ebf4"
        />
        <Stroke
          d={path`M${f(x - w)} ${f(y)}L${f(x + w * 0.2)} ${f(y + w * 0.7)}`}
          stroke="#c69ac6"
          width={Math.max(0.8, w * 0.18)}
        />
      </>
    )
  }
  if (kind === "tomato") {
    return (
      <>
        <Fill d={blob(x, y, w, w * 0.75, w * 0.12, seed + 400 + i, 8)} fill="#d8321e" />
        <Fill
          d={blob(x - w * 0.3, y - w * 0.25, w * 0.35, w * 0.22, 0.2, seed + 600 + i, 6)}
          fill="#ff9278"
          opacity={0.8}
        />
      </>
    )
  }
  return [0, 1, 2].map((j) => (
    <Fill
      key={j}
      d={blob(
        x + Math.cos(j * 2.1) * w * 0.8,
        y + Math.sin(j * 2.1) * w * 0.55,
        w * 0.7,
        w * 0.5,
        w * 0.1,
        seed + 800 + i * 3 + j,
        7
      )}
      fill={j ? "#3a8c2a" : "#4ea438"}
    />
  ))
}

type Sprinkle = { pr: Projector; X: number; Y: number; s: number; next: () => number }

/** Short curls of yellow sev over the heap. */
export function Sev({ pr, X, Y, s, next }: Sprinkle): ReactNode {
  return Array.from({ length: 100 }, (_, i) => {
    const a = next() * Math.PI * 2
    const d = Math.pow(next(), 0.7) * MOUND_R * 0.85
    const [x, y] = pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, mound(d) + 0.002)
    const L = s * (0.006 + next() * 0.008)
    const t = next() * Math.PI
    const qx = x + (next() - 0.5) * L * 0.4
    const qy = y + (next() - 0.5) * L * 0.4
    const d0 = path`M${f(x - (Math.cos(t) * L) / 2)} ${f(y - Math.sin(t) * L * 0.35)}Q${f(qx)} ${f(qy)} ${f(x + (Math.cos(t) * L) / 2)} ${f(y + Math.sin(t) * L * 0.35)}`
    return (
      <Stroke
        key={i}
        d={d0}
        stroke={i % 4 ? "#f0b42a" : "#e09a1a"}
        width={Math.max(1, s * 0.0016)}
      />
    )
  })
}

/** A dusting of chilli powder and chaat masala. */
export function ChilliPowder({ pr, X, Y, s, next }: Sprinkle): ReactNode {
  return Array.from({ length: 130 }, (_, i) => {
    const a = next() * Math.PI * 2
    const d = Math.pow(next(), 0.6) * MOUND_R
    const [x, y] = pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, mound(d) + 0.003)
    return (
      <circle
        key={i}
        cx={f(x)}
        cy={f(y)}
        r={f(Math.max(0.7, s * 0.0009))}
        fill={i % 3 ? "#c8401a" : "#9a5a30"}
        opacity=".85"
      />
    )
  })
}

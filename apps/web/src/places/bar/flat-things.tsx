import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, marks, rng, rough, wob, type Point } from "../draw/paths"
import { scaleAt, xy, type Projector } from "./camera"

// bar-food.js: things lying flat on the table: the bill folder, a phone face down, napkins.

type At = { pr: Projector; X: number; Y: number; seed: number }
const SHADOW = "#2a1a2a"

export type Corner = (u: number, v: number) => Point
type Flat = At & {
  w: number
  d: number
  angle: number
  fill: string
  inner: (C: Corner) => ReactNode
}

/** Something flat lying on the table, turned by `angle`, with its shadow. */
export function FlatThing({ pr, X, Y, w, d, angle, fill, seed, inner }: Flat): ReactNode {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const C: Corner = (u, v) => pr(X + u * c - v * s, Y + u * s + v * c, 0.003)
  const box: Point[] = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ]
  const shadow = box.map(([u, v]) => pr(X + u * c - v * s - 0.008, Y + u * s + v * c + 0.006, 0))
  return (
    <>
      <Fill d={rough(shadow, 1, seed, true, 200)} fill={SHADOW} opacity={0.25} />
      <Fill
        d={rough(
          box.map(([u, v]) => C(u, v)),
          1,
          seed + 1,
          true,
          200
        )}
        fill={fill}
      />
      {inner(C)}
    </>
  )
}

/** The bill folder with its slip. */
export function Folder({ pr, X, Y, angle, seed }: At & { angle: number }): ReactNode {
  return (
    <FlatThing
      pr={pr}
      X={X}
      Y={Y}
      w={0.1}
      d={0.16}
      angle={angle}
      fill="#3a2216"
      seed={seed}
      inner={(C) => (
        <>
          <Fill
            d={rough(
              [C(-0.04, 0.05), C(0.04, 0.05), C(0.04, 0.1), C(-0.04, 0.1)],
              1,
              seed + 5,
              true,
              200
            )}
            fill="#f4ecdc"
          />
          <Stroke
            d={`M${xy(C(-0.03, 0.065))}L${xy(C(0.02, 0.065))}M${xy(C(-0.03, 0.08))}L${xy(C(0.03, 0.08))}`}
            stroke="#b8ae9a"
            width={1.4}
          />
          <Stroke
            d={`M${xy(C(-0.045, -0.075))}L${xy(C(0.045, -0.075))}`}
            stroke="#c89a4a"
            width={1.6}
            opacity={0.6}
          />
        </>
      )}
    />
  )
}

/** A phone lying face down. */
export function Phone({ pr, X, Y, angle, seed }: At & { angle: number }): ReactNode {
  return (
    <FlatThing
      pr={pr}
      X={X}
      Y={Y}
      w={0.075}
      d={0.155}
      angle={angle}
      fill="#1e2024"
      seed={seed}
      inner={(C) => (
        <>
          <Fill
            d={rough(
              [C(-0.02, 0.05), C(-0.005, 0.05), C(-0.005, 0.065), C(-0.02, 0.065)],
              0.5,
              seed + 5,
              true,
              200
            )}
            fill="#3a3c42"
          />
          <Stroke
            d={`M${xy(C(-0.03, -0.07))}L${xy(C(0.03, -0.07))}`}
            stroke="#ffffff"
            width={1.4}
            opacity={0.3}
          />
        </>
      )}
    />
  )
}

/** A crumpled paper napkin. */
export function Napkin({ pr, X, Y, seed }: At): ReactNode {
  const [x, y] = pr(X, Y, 0.008)
  const s = scaleAt(pr, X, Y)
  const next = rng(seed)
  const crumple = Array.from({ length: 12 }, (_, k): Point => [
    x + Math.cos((k / 12) * 6.28) * s * 0.028 * (0.7 + next() * 0.5),
    y + Math.sin((k / 12) * 6.28) * s * 0.017 * (0.7 + next() * 0.5),
  ])
  return (
    <>
      <Fill
        d={blob(x - s * 0.006, y + s * 0.006, s * 0.03, s * 0.018, s * 0.004, seed, 12)}
        fill={SHADOW}
        opacity={0.2}
      />
      <Fill d={wob(crumple, s * 0.002, seed + 1)} fill="#f6f2ec" />
      <Stroke
        d={marks(x - s * 0.02, y - s * 0.01, s * 0.04, s * 0.02, 5, seed + 2, s * 0.012, 0, 2)}
        stroke="#cfc6bc"
        width={1.4}
      />
    </>
  )
}

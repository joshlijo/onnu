import { Fragment, type ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { f, pts, rng, wob } from "../draw/paths"
import { ell, type Projector } from "./camera"

// bar-food2.js and bar-food.js: curry leaves, slit green chillies, onion rings and lemon.

type At = { pr: Projector; X: number; Y: number; seed: number }
const rotated = (x: number, y: number, angle: number): string =>
  path`translate(${f(x)},${f(y)}) rotate(${angle})`

export function CurryLeaf({
  x,
  y,
  L,
  angle,
  seed,
}: {
  x: number
  y: number
  L: number
  angle: number
  seed: number
}): ReactNode {
  const W = L * 0.36
  return (
    <g transform={rotated(x, y, f(angle))}>
      <Fill
        d={wob(
          pts([-L, 0, -L * 0.45, -W, L * 0.35, -W * 0.9, L, 0, L * 0.35, W * 0.85, -L * 0.45, W]),
          L * 0.04,
          seed
        )}
        fill="#1d4614"
      />
      <Fill
        d={wob(
          pts([-L * 0.9, -W * 0.05, -L * 0.4, -W * 0.85, L * 0.3, -W * 0.75, L * 0.9, -W * 0.05]),
          L * 0.03,
          seed + 1
        )}
        fill="#3b7a28"
        opacity={0.9}
      />
      <Stroke
        d={path`M${f(-L * 0.9)} 0L${f(L * 0.9)} 0`}
        stroke="#7aa85a"
        width={Math.max(0.8, L * 0.06)}
      />
    </g>
  )
}

export function SlitChilli({
  x,
  y,
  L,
  angle,
  seed,
}: {
  x: number
  y: number
  L: number
  angle: number
  seed: number
}): ReactNode {
  const W = L * 0.17
  return (
    <g transform={rotated(x, y, f(angle))}>
      <Fill
        d={wob(
          pts([
            -L,
            0,
            -L * 0.8,
            -W * 0.8,
            L * 0.5,
            -W,
            L,
            -W * 0.3,
            L,
            W * 0.3,
            L * 0.5,
            W,
            -L * 0.8,
            W * 0.8,
          ]),
          L * 0.02,
          seed
        )}
        fill="#3e9a26"
      />
      <Fill
        d={wob(
          pts([-L * 0.75, -W * 0.15, L * 0.7, -W * 0.2, L * 0.7, W * 0.15, -L * 0.75, W * 0.1]),
          L * 0.01,
          seed + 1
        )}
        fill="#b8e27a"
      />
      <Stroke
        d={path`M${f(-L * 0.6)} ${f(-W * 0.55)}L${f(L * 0.5)} ${f(-W * 0.7)}`}
        stroke="#7ed04a"
        width={Math.max(0.8, W * 0.25)}
        opacity={0.8}
      />
      <Stroke
        d={path`M${f(L)} 0l${f(L * 0.18)} ${f(-W * 0.6)}`}
        stroke="#6a8a3a"
        width={Math.max(1, W * 0.4)}
      />
    </g>
  )
}

export function OnionRings({ pr, X, Y, seed }: At): ReactNode {
  const next = rng(seed)
  return Array.from({ length: 3 }, (_, i) => {
    const x = X + (next() - 0.5) * 0.03
    const y = Y + (next() - 0.5) * 0.02
    const e = ell(pr, x, y, 0.012, 0.012 + next() * 0.006)
    return (
      <Fragment key={i}>
        <ellipse
          cx={f(e.cx)}
          cy={f(e.cy)}
          rx={f(e.rx)}
          ry={f(e.ry)}
          fill="none"
          stroke="#f2dcea"
          strokeWidth={f(e.rx * 0.32)}
        />
        <ellipse
          cx={f(e.cx)}
          cy={f(e.cy)}
          rx={f(e.rx)}
          ry={f(e.ry)}
          fill="none"
          stroke="#c88aa8"
          strokeWidth={f(e.rx * 0.08)}
          opacity=".6"
        />
      </Fragment>
    )
  })
}

export function Lemon({ pr, X, Y, seed, angle }: At & { angle: number }): ReactNode {
  const e = ell(pr, X, Y, 0.014, 0.02)
  const w = e.rx * 1.2
  return (
    <g transform={rotated(e.cx, e.cy, angle)}>
      <Fill
        d={wob(
          pts([-w, 0, -w * 0.7, -w * 0.55, 0, -w * 0.75, w * 0.7, -w * 0.55, w, 0]),
          0.6,
          seed
        )}
        fill="#f2d040"
      />
      <Fill
        d={wob(
          pts([
            -w * 0.8,
            -w * 0.05,
            -w * 0.55,
            -w * 0.45,
            0,
            -w * 0.6,
            w * 0.55,
            -w * 0.45,
            w * 0.8,
            -w * 0.05,
          ]),
          0.4,
          seed + 1
        )}
        fill="#fff3b0"
      />
      <Stroke
        d={path`M0 ${f(-w * 0.05)}L${f(-w * 0.45)} ${f(-w * 0.4)}M0 ${f(-w * 0.05)}L0 ${f(-w * 0.55)}M0 ${f(-w * 0.05)}L${f(w * 0.45)} ${f(-w * 0.4)}`}
        stroke="#f2d040"
        width={1.4}
      />
      <Fill
        d={wob(pts([-w, 0, w, 0, w * 0.9, w * 0.16, -w * 0.9, w * 0.16]), 0.4, seed + 2)}
        fill="#e8b820"
      />
    </g>
  )
}

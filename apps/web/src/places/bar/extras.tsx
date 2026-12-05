import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, marks, rough, smooth, wob, type Point } from "../draw/paths"
import { ell, type Projector } from "./camera"
import { BAR } from "./palette"
import { Cyl, Disc, TableShadow } from "./table-pieces"

// bar-seat.js and bar-food.js: the tissue caddy, the steel water jug and tumbler.

type At = { pr: Projector; X: number; Y: number; seed: number }
const SHADOW = "#2a1a2a"

/** The yellow tissue caddy, tissues standing up out of it. */
export function Caddy({ pr, X, Y, seed }: At): ReactNode {
  const w = 0.11
  const d = 0.065
  const h = 0.06
  const C = (x: number, y: number, z: number): Point => pr(X + x, Y + y, z)
  const face = (corners: Point[], fill: string, sd: number): ReactNode => (
    <Fill d={rough(corners, 0.6, sd, true, 200)} fill={fill} />
  )
  const sideX = pr(X, Y, 0)[0] > 800 ? -w / 2 : w / 2
  const top = ell(pr, X + 0.03, Y, h, 0.016)
  return (
    <>
      <Fill
        d={rough(
          [
            C(-w / 2 - 0.02, -d / 2 + 0.01, 0),
            C(w / 2 - 0.02, -d / 2 + 0.01, 0),
            C(w / 2 - 0.02, d / 2 + 0.02, 0),
            C(-w / 2 - 0.02, d / 2 + 0.02, 0),
          ],
          1,
          seed,
          true,
          200
        )}
        fill={SHADOW}
        opacity={0.25}
      />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = -w / 2 + 0.012 + i * 0.009
        return (
          <Fill
            key={i}
            d={rough(
              [
                C(x, -0.006, h),
                C(x + 0.04, -0.006, h),
                C(x + 0.03, -0.004, h + 0.06 + i * 0.004),
                C(x + 0.004, -0.004, h + 0.055 + i * 0.004),
              ],
              0.6,
              seed + i,
              true,
              200
            )}
            fill={i % 2 ? "#ffffff" : "#efe8e0"}
          />
        )
      })}
      {face(
        [C(-w / 2, -d / 2, 0), C(w / 2, -d / 2, 0), C(w / 2, -d / 2, h), C(-w / 2, -d / 2, h)],
        BAR.yellow,
        seed + 8
      )}
      {face(
        [C(-w / 2, -d / 2, h), C(w / 2, -d / 2, h), C(w / 2, d / 2, h), C(-w / 2, d / 2, h)],
        "#f8d860",
        seed + 9
      )}
      {face(
        [C(sideX, -d / 2, 0), C(sideX, d / 2, 0), C(sideX, d / 2, h), C(sideX, -d / 2, h)],
        "#d8a818",
        seed + 10
      )}
      <Fill d={blob(top.cx, top.cy, top.rx, top.ry, 0.4, seed + 11)} fill="#b88a10" />
      <Stroke
        d={marks(
          top.cx - top.rx * 0.6,
          top.cy - top.rx * 2.4,
          top.rx * 1.2,
          top.rx * 2.2,
          8,
          seed + 12,
          top.rx * 2,
          -Math.PI / 2,
          0.3
        )}
        stroke="#f0d8a0"
        width={1.6}
      />
    </>
  )
}

const JUG_H = 0.14
const JUG_HANDLE = [
  [0, 0.03],
  [0.03, 0.05],
  [0.032, 0.13],
  [0, 0.15],
] as const

/** The steel water jug. */
export function Jug({ pr, X, Y, seed }: At): ReactNode {
  const h = JUG_H
  const e = ell(pr, X, Y, h * 0.5, 0.047)
  const foot = ell(pr, X, Y, 0.01, 0.045).cy
  const lip = ell(pr, X, Y, h - 0.01, 0.05).cy
  const handle = JUG_HANDLE.map(([o, z]) => pr(X + 0.05 + o, Y, z))
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={0.05} seed={seed} opacity={0.26} />
      <Cyl pr={pr} X={X} Y={Y} r0={0.045} r1={0.05} z0={0} z1={h} fill="#aeb6bc" seed={seed + 1} />
      <Stroke
        d={path`M${f(e.cx - e.rx * 0.55)} ${f(foot)}L${f(e.cx - e.rx * 0.6)} ${f(lip)}`}
        stroke="#ffffff"
        width={e.rx * 0.22}
        opacity={0.7}
      />
      <Stroke
        d={path`M${f(e.cx + e.rx * 0.5)} ${f(foot)}L${f(e.cx + e.rx * 0.55)} ${f(lip)}`}
        stroke="#6e787e"
        width={e.rx * 0.25}
        opacity={0.6}
      />
      <Stroke d={smooth(handle, false)} stroke="#8e979d" width={7} />
      <Disc pr={pr} X={X} Y={Y} Z={h} r={0.05} fill="#d8dee2" seed={seed + 2} />
      <Disc
        pr={pr}
        X={X}
        Y={Y}
        Z={h + 0.001}
        r={0.042}
        fill="#cfe0ea"
        seed={seed + 3}
        opacity={0.8}
      />
      <Fill
        d={wob(
          [pr(X - 0.05, Y, h), pr(X - 0.07, Y, h + 0.01), pr(X - 0.045, Y + 0.01, h)],
          0.4,
          seed + 4
        )}
        fill="#aeb6bc"
      />
    </>
  )
}

/** A steel tumbler of water. */
export function Tumbler({ pr, X, Y, seed }: At): ReactNode {
  const foot = ell(pr, X, Y, 0, 0.026)
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={0.03} seed={seed} opacity={0.24} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.026}
        r1={0.032}
        z0={0}
        z1={0.1}
        fill="#b9c0c4"
        seed={seed + 1}
      />
      <Stroke
        d={path`M${f(foot.cx - foot.rx * 0.5)} ${f(foot.cy)}V${f(ell(pr, X, Y, 0.1, 0.032).cy)}`}
        stroke="#ffffff"
        width={3}
        opacity={0.7}
      />
      <Disc pr={pr} X={X} Y={Y} Z={0.1} r={0.032} fill="#dde2e4" seed={seed + 2} />
      <Disc pr={pr} X={X} Y={Y} Z={0.1} r={0.027} fill="#cfe0ea" seed={seed + 3} />
    </>
  )
}

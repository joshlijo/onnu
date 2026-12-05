import { Fragment, type ReactNode } from "react"
import type { Point } from "../draw/paths"
import type { Projector } from "./camera"
import { Chicken65 } from "./chicken-65"
import { BeerTower } from "./beer-tower"
import { Mug } from "./drinks"
import { Caddy, Jug, Tumbler } from "./extras"
import { Folder, Napkin, Phone } from "./flat-things"
import { Papad } from "./papad"
import { Cap, Stain } from "./table-pieces"

// bar-food-page.js fillTable: everything on our marble table, the far things drawn first.

type Item = [Point, (p: Point) => ReactNode]

const CAPS: readonly Point[] = [
  [-0.06, 0.3],
  [0.08, 0.34],
  [0.34, -0.15],
  [-0.38, 0.1],
  [0.02, -0.3],
  [-0.16, 0.3],
  [0.2, 0.32],
  [-0.05, -0.2],
]
const STAINS = [
  [0, -0.08, 0.05],
  [0.12, 0.1, 0.046],
  [-0.1, 0.15, 0.048],
  [0.18, -0.12, 0.044],
  [-0.04, 0.24, 0.045],
] as const

export function Table({ pr, seed }: { pr: Projector; seed: number }): ReactNode {
  const items: Item[] = [
    [[-0.29, 0.17], ([x, y]) => <BeerTower pr={pr} X={x} Y={y} seed={seed + 1} />],
    [[-0.31, 0.01], ([x, y]) => <Mug pr={pr} X={x} Y={y} seed={seed + 10} side={-1} />],
    [[-0.226, -0.01], ([x, y]) => <Mug pr={pr} X={x} Y={y} seed={seed + 17} side={1} />],
    [[-0.25, -0.21], ([x, y]) => <Chicken65 pr={pr} X={x} Y={y} seed={seed + 30} />],
    [[0.27, -0.21], ([x, y]) => <Papad pr={pr} X={x} Y={y} seed={seed + 31} />],
    [[0.3, 0.24], ([x, y]) => <Caddy pr={pr} X={x} Y={y} seed={seed + 32} />],
    [[0.35, 0.08], ([x, y]) => <Jug pr={pr} X={x} Y={y} seed={seed + 33} />],
    [[0.27, 0.1], ([x, y]) => <Tumbler pr={pr} X={x} Y={y} seed={seed + 34} />],
    [[0.36, -0.02], ([x, y]) => <Folder pr={pr} X={x} Y={y} angle={0.3} seed={seed + 35} />],
    [[-0.12, 0.33], ([x, y]) => <Phone pr={pr} X={x} Y={y} angle={-0.25} seed={seed + 36} />],
    [[0.14, -0.36], ([x, y]) => <Napkin pr={pr} X={x} Y={y} seed={seed + 37} />],
    [[-0.12, -0.37], ([x, y]) => <Napkin pr={pr} X={x} Y={y} seed={seed + 38} />],
  ]
  items.sort((a, b) => b[0][1] - a[0][1])
  return (
    <>
      {CAPS.map(([x, y], i) => (
        <Cap key={`cap${String(i)}`} pr={pr} X={x} Y={y} seed={seed + 40 + i} />
      ))}
      {STAINS.map(([x, y, r], i) => (
        <Stain key={`stain${String(i)}`} pr={pr} X={x} Y={y} r={r} seed={seed + 50 + i} />
      ))}
      {items.map(([p, draw]) => (
        <Fragment key={`${String(p[0])},${String(p[1])}`}>{draw(p)}</Fragment>
      ))}
    </>
  )
}

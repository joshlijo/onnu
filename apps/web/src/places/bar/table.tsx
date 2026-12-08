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

// bar-food-page.js fillTable: everything on our marble table in the evening, the far things drawn
// first; and the helpers every band's table shares (bar-four.js bandTable).

/** Something on the table: where it stands and how to draw it there. */
export type Item = [Point, (p: Point) => ReactNode]

/** The items far to near, so nearer things overlap farther ones. */
export function FarFirst({ items }: { items: readonly Item[] }): ReactNode {
  return [...items]
    .sort((a, b) => b[0][1] - a[0][1])
    .map(([p, draw]) => <Fragment key={`${String(p[0])},${String(p[1])}`}>{draw(p)}</Fragment>)
}

/** Bottle caps and glass rings left on the marble. */
export function Litter(props: {
  pr: Projector
  seed: number
  caps: readonly Point[]
  stains: readonly (readonly [number, number, number])[]
}): ReactNode {
  const { pr, seed, caps, stains } = props
  return (
    <>
      {caps.map(([x, y], i) => (
        <Cap key={`cap${String(i)}`} pr={pr} X={x} Y={y} seed={seed + 40 + i} />
      ))}
      {stains.map(([x, y, r], i) => (
        <Stain key={`stain${String(i)}`} pr={pr} X={x} Y={y} r={r} seed={seed + 50 + i} />
      ))}
    </>
  )
}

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

// D142: on the phone the tower and both mugs stand nearer the middle, in the gap, not under the
// chappal (bar-tall.js evePhoneTable).
const WIDE_SPOTS = {
  tower: [-0.29, 0.17],
  mugLeft: [-0.31, 0.01],
  mugRight: [-0.226, -0.01],
} as const
const PHONE_SPOTS = {
  tower: [-0.13, 0.17],
  mugLeft: [-0.15, 0.01],
  mugRight: [-0.066, -0.01],
} as const

export function Table({
  pr,
  seed,
  phone = false,
}: {
  pr: Projector
  seed: number
  phone?: boolean
}): ReactNode {
  const spots = phone ? PHONE_SPOTS : WIDE_SPOTS
  const items: Item[] = [
    [
      spots.tower,
      ([x, y]) => (
        <g data-hero="beer-tower" data-at={`${String(x)},${String(y)}`}>
          <BeerTower pr={pr} X={x} Y={y} seed={seed + 1} />
        </g>
      ),
    ],
    [spots.mugLeft, ([x, y]) => <Mug pr={pr} X={x} Y={y} seed={seed + 10} side={-1} />],
    [spots.mugRight, ([x, y]) => <Mug pr={pr} X={x} Y={y} seed={seed + 17} side={1} />],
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
  return (
    <>
      <Litter pr={pr} seed={seed} caps={CAPS} stains={STAINS} />
      <FarFirst items={items} />
    </>
  )
}

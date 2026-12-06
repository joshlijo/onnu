import type { ReactNode } from "react"
import type { Point } from "../draw/paths"
import { ColaBottle, RumBottle } from "./bottles"
import { Chicken65 } from "./chicken-65"
import { Caddy } from "./extras"
import { Folder, Napkin } from "./flat-things"
import { Halo } from "./halo"
import { PapadCrumbs } from "./papad-crumbs"
import { RocksGlass } from "./rocks-glass"
import { FarFirst, Litter, type Item } from "./table"
import { TABLE_VIEW as pr } from "./views"

// D134, bar-ground-four.js g4NightTable: busy but quieter; the rum bottle and a cola, two rum and
// colas in rocks glasses with ice and no lime, half the chicken 65 left, the papad down to crumbs.

const SEED = 61
const CHICKEN_LEFT = 0.55
const CAPS: readonly Point[] = [
  [-0.06, 0.3],
  [0.08, 0.34],
  [0.34, -0.15],
  [-0.38, 0.1],
  [0.02, -0.3],
  [0.2, 0.32],
]
const STAINS = [
  [0, -0.08, 0.05],
  [0.12, 0.1, 0.046],
  [-0.1, 0.15, 0.048],
  [0.18, -0.12, 0.044],
] as const

export function NightTable(): ReactNode {
  const items: Item[] = [
    [[0.3, 0.24], ([x, y]) => <Caddy pr={pr} X={x} Y={y} seed={SEED + 32} />],
    [[-0.33, 0.2], ([x, y]) => <RumBottle pr={pr} X={x} Y={y} seed={151} />],
    [[-0.24, 0.23], ([x, y]) => <ColaBottle pr={pr} X={x} Y={y} seed={152} />],
    [[-0.31, 0.03], ([x, y]) => <RocksGlass pr={pr} X={x} Y={y} seed={153} />],
    [[-0.2, 0], ([x, y]) => <RocksGlass pr={pr} X={x} Y={y} seed={154} />],
    [
      [-0.25, -0.21],
      ([x, y]) => <Chicken65 pr={pr} X={x} Y={y} seed={SEED + 30} amount={CHICKEN_LEFT} />,
    ],
    [[0.27, -0.21], ([x, y]) => <PapadCrumbs pr={pr} X={x} Y={y} seed={SEED + 94} />],
    [[0.36, -0.02], ([x, y]) => <Folder pr={pr} X={x} Y={y} angle={0.3} seed={SEED + 35} />],
    [[0.14, -0.36], ([x, y]) => <Napkin pr={pr} X={x} Y={y} seed={SEED + 37} />],
    [[-0.12, -0.37], ([x, y]) => <Napkin pr={pr} X={x} Y={y} seed={SEED + 38} />],
  ]
  return (
    <>
      <Halo x={800} y={560} rx={700} ry={380} colour="#ffcf6b" opacity={0.32} />
      <Halo x={800} y={1000} rx={1200} ry={300} colour="#120818" opacity={0.6} />
      <Halo x={0} y={900} rx={500} ry={400} colour="#120818" opacity={0.5} />
      <Halo x={1600} y={900} rx={500} ry={400} colour="#120818" opacity={0.5} />
      <Litter pr={pr} seed={SEED} caps={CAPS} stains={STAINS} />
      <FarFirst items={items} />
    </>
  )
}

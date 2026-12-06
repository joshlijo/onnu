import type { ReactNode } from "react"
import { Jug, Caddy, Tumbler } from "./extras"
import { Halo } from "./halo"
import { Cloth, Paper } from "./morning-things"
import { FarFirst, type Item } from "./table"
import { TABLE_VIEW as pr } from "./views"

// D134, bar-four.js bandTable 'dawn': at opening time our table has the folded paper, the water
// jug and a tumbler, a cleaning cloth; the morning sun comes in from the right.

const SEED = 61

export function MorningTable(): ReactNode {
  const items: Item[] = [
    [[0.3, 0.24], ([x, y]) => <Caddy pr={pr} X={x} Y={y} seed={SEED + 32} />],
    [[-0.3, 0.02], ([x, y]) => <Paper pr={pr} X={x} Y={y} angle={-0.2} seed={SEED + 70} />],
    [[0.33, 0.06], ([x, y]) => <Jug pr={pr} X={x} Y={y} seed={SEED + 33} />],
    [[0.25, 0.1], ([x, y]) => <Tumbler pr={pr} X={x} Y={y} seed={SEED + 34} />],
    [[0.3, -0.22], ([x, y]) => <Cloth pr={pr} X={x} Y={y} angle={0.35} seed={SEED + 71} />],
  ]
  return (
    <>
      <Halo x={1300} y={300} rx={900} ry={400} colour="#fff2cc" opacity={0.3} />
      <Halo x={300} y={800} rx={500} ry={300} colour="#9ab0d0" opacity={0.2} />
      <FarFirst items={items} />
    </>
  )
}

import type { ReactNode } from "react"
import { Jug, Caddy, Tumbler } from "./extras"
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
      <FarFirst items={items} />
    </>
  )
}

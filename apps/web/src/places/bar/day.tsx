import type { ReactNode } from "react"
import { Caddy, Jug, Tumbler } from "./extras"
import { Halo } from "./halo"
import { LimeSoda } from "./lime-soda"
import { Papad } from "./papad"
import { FarFirst, Litter, type Item } from "./table"
import { TABLE_VIEW as pr } from "./views"

// D134, bar-four.js bandTable 'day': a few people about; masala papad and two fresh lime sodas side
// by side, the water jug, one cap and one ring on the marble.

const SEED = 61

export function DayTable(): ReactNode {
  const items: Item[] = [
    [[0.3, 0.24], ([x, y]) => <Caddy pr={pr} X={x} Y={y} seed={SEED + 32} />],
    [[-0.31, 0.04], ([x, y]) => <LimeSoda pr={pr} X={x} Y={y} seed={SEED + 80} />],
    [[-0.248, 0.03], ([x, y]) => <LimeSoda pr={pr} X={x} Y={y} seed={SEED + 81} />],
    [[-0.25, -0.21], ([x, y]) => <Papad pr={pr} X={x} Y={y} seed={SEED + 31} />],
    [[0.33, 0.06], ([x, y]) => <Jug pr={pr} X={x} Y={y} seed={SEED + 33} />],
    [[0.25, 0.1], ([x, y]) => <Tumbler pr={pr} X={x} Y={y} seed={SEED + 34} />],
  ]
  return (
    <>
      <Halo x={800} y={450} rx={900} ry={500} colour="#fffaf0" opacity={0.3} />
      <Litter pr={pr} seed={SEED} caps={[[0.34, -0.15]]} stains={[[0, -0.08, 0.05]]} />
      <FarFirst items={items} />
    </>
  )
}

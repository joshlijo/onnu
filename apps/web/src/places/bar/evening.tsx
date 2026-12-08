import type { ReactNode } from "react"
import { Halo } from "./halo"
import { BAR } from "./palette"
import { Table } from "./table"
import { FAR_EDGE_Y, TABLE_VIEW } from "./views"

// D123, D134 (bar-food-page.js fillTable): the evening's table, the beer tower, our mugs touching,
// chicken 65 and masala papad, the jug and the bill folder, under the bar's warm glow.

/** The phone drops the violet halo and brings the beers in (D142). */
export function EveningTable({ phone = false }: { phone?: boolean }): ReactNode {
  return (
    <>
      <Halo x={800} y={FAR_EDGE_Y + 60} rx={700} ry={160} colour={BAR.glow} opacity={0.32} />
      {phone ? null : <Halo x={300} y={780} rx={360} ry={220} colour="#5a4a8a" opacity={0.16} />}
      <Halo x={800} y={1000} rx={1100} ry={260} colour="#2a1420" opacity={0.45} />
      <Table pr={TABLE_VIEW} seed={61} phone={phone} />
    </>
  )
}

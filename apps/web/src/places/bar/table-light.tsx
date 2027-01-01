import type { ReactNode } from "react"
import type { TimeBand } from "../time-band"
import { Halo } from "./halo"
import { BAR } from "./palette"
import { FAR_EDGE_Y } from "./views"

// D123, D134: each band's light over our table, drawn after the marble and before the things on
// it. It reaches past the table, over the chair and the room behind it.

const LIGHT: Record<TimeBand, (phone: boolean) => ReactNode> = {
  morning: () => (
    <>
      <Halo x={1300} y={300} rx={900} ry={400} colour="#fff2cc" opacity={0.3} />
      <Halo x={300} y={800} rx={500} ry={300} colour="#9ab0d0" opacity={0.2} />
    </>
  ),
  day: () => <Halo x={800} y={450} rx={900} ry={500} colour="#fffaf0" opacity={0.3} />,
  evening: (phone) => (
    <>
      <Halo x={800} y={FAR_EDGE_Y + 60} rx={700} ry={160} colour={BAR.glow} opacity={0.32} />
      {phone ? null : <Halo x={300} y={780} rx={360} ry={220} colour="#5a4a8a" opacity={0.16} />}
      <Halo x={800} y={1000} rx={1100} ry={260} colour="#2a1420" opacity={0.45} />
    </>
  ),
  night: () => (
    <>
      <Halo x={800} y={560} rx={700} ry={380} colour="#ffcf6b" opacity={0.32} />
      <Halo x={800} y={1000} rx={1200} ry={300} colour="#120818" opacity={0.6} />
      <Halo x={0} y={900} rx={500} ry={400} colour="#120818" opacity={0.5} />
      <Halo x={1600} y={900} rx={500} ry={400} colour="#120818" opacity={0.5} />
    </>
  ),
}

/** The phone drops the evening's violet shade (D142). */
export function TableLight({
  band,
  phone = false,
}: {
  band: TimeBand
  phone?: boolean
}): ReactNode {
  return LIGHT[band](phone)
}

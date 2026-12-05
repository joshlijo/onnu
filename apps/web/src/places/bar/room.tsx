import type { ReactNode } from "react"
import { Fill } from "../draw/paint"
import { pts, rough } from "../draw/paths"
import { BackBar } from "./back-bar"
import { Pillar } from "./bricks"
import { OctFloor } from "./floor"
import { BAR, SHIRTS } from "./palette"
import { Stand } from "./people"
import { BarCounter, Mezzanine, Pendant } from "./room-parts"
import { TableGroup } from "./table-group"

// bar-seat.js roomBeyond and bar-food-page.js roomBusy: the room past our table.

const FLOOR_Y = 230
const STAFF = "#1e1e22"
const PENDANTS = [240, 640, 1000, 1380] as const
const AT_THE_BAR = [
  [90, FLOOR_Y + 22, 0.75],
  [300, FLOOR_Y + 30, 0.8],
  [1290, FLOOR_Y + 26, 0.8],
  [1520, FLOOR_Y + 34, 0.85],
] as const
const BACK_ROW = [430, 520, 610, 700, 900, 990, 1080, 1170] as const
const shirt = (i: number): string => SHIRTS[i % SHIRTS.length] ?? SHIRTS[0]

function RoomBeyond({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill={BAR.wall} />
      <Fill d={rough(pts([0, 0, 1600, 0, 1600, 40, 0, 40]), 1, seed)} fill={BAR.ceil} />
      <Mezzanine x0={0} x1={1600} y={40} seed={seed + 1} />
      <BackBar x0={60} x1={1540} y0={78} y1={190} rows={3} seed={seed + 2} />
      <Stand x={420} y={250} s={1.1} shirt={STAFF} seed={seed + 3} legs={STAFF} />
      <Stand x={1180} y={250} s={1.05} shirt={STAFF} seed={seed + 4} legs={STAFF} />
      <BarCounter x0={40} x1={1560} yt={196} yb={FLOOR_Y} seed={seed + 5} />
      {PENDANTS.map((x, i) => (
        <Pendant key={x} x={x} y0={74} y1={96} s={0.8} seed={seed + 10 + i} cone={110} />
      ))}
      <OctFloor hy={150} vx={800} yTop={FLOOR_Y} h={4} seed={seed + 6} />
      <rect y={FLOOR_Y} width="1600" height={900 - FLOOR_Y} fill="#3a2418" opacity=".32" />
      <Pillar x={150} y0={40} y1={FLOOR_Y + 20} w={52} seed={seed + 7} lit={0.35} litSide={1} />
      <Pillar x={1410} y0={40} y1={FLOOR_Y + 20} w={52} seed={seed + 8} lit={0.35} litSide={-1} />
      {AT_THE_BAR.map(([x, y, k], i) => (
        <Stand
          key={x}
          x={x}
          y={y}
          s={k}
          shirt={shirt(i * 3 + 2)}
          seed={seed + 20 + i}
          back={i % 2 === 0}
        />
      ))}
    </>
  )
}

/** The packed evening room: a back row of people, full tables all round. */
export function RoomBusy({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <RoomBeyond seed={seed} />
      {BACK_ROW.map((x, i) => (
        <Stand
          key={x}
          x={x}
          y={250}
          s={0.95 + (i % 3) * 0.05}
          shirt={shirt(i * 5 + 1)}
          seed={seed + 60 + i}
          back
          legs={i % 2 ? "#3a4a6a" : "#2e2a34"}
        />
      ))}
      <TableGroup x={520} y={262} s={0.75} seed={seed + 70} crowd={4} />
      <TableGroup x={1080} y={262} s={0.75} seed={seed + 72} crowd={4} />
      <TableGroup x={150} y={340} s={1.45} seed={seed + 73} crowd={4} />
      <TableGroup x={1460} y={346} s={1.5} seed={seed + 74} crowd={4} />
    </>
  )
}

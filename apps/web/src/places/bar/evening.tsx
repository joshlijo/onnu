import type { ReactNode } from "react"
import { at, Clip, Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, wob } from "../draw/paths"
import { SceneFrame, SceneLayers } from "../draw/scene-frame"
import { archPath, PatternField } from "../draw/scenery"
import type { BandArt } from "../place-types"
import { camera, SEATED } from "./camera"
import { Chandelier } from "./chandelier"
import { Halo } from "./halo"
import { BAR } from "./palette"
import { RoomBusy } from "./room"
import { EmptyChair, Shoulder, Waiter } from "./seated"
import { Table } from "./table"
import { Marble } from "./table-pieces"

// D123 the bar at evening (bar-evening.html): seated at our marble table in the packed room, the
// waiter crossing behind with a tray.

const pr = camera(SEATED)
const FAR_EDGE_Y = pr(0, 0.4, 0)[1]
// The mockup seeds its marble from the scene id: "be1".length * 7 + 3.
const MARBLE_SEED = 24

function Art(): ReactNode {
  return (
    <>
      <RoomBusy seed={1000} />
      <Chandelier x={1170} y={66} s={0.6} />
      <Waiter y={400} s={1.7} seed={1020} />
      <EmptyChair x={800} y={FAR_EDGE_Y + 10} s={3.2} seed={1030} />
      <Shoulder x={40} y={700} s={3.2} shirt="#c0392b" seed={1040} flip={false} />
      <Shoulder x={1570} y={720} s={3.3} shirt="#2f8a5a" seed={1045} flip />
      <Marble pr={pr} seed={MARBLE_SEED} />
      <Halo x={800} y={FAR_EDGE_Y + 60} rx={700} ry={160} colour={BAR.glow} opacity={0.32} />
      <Halo x={300} y={780} rx={360} ry={220} colour="#5a4a8a" opacity={0.16} />
      <Halo x={800} y={1000} rx={1100} ry={260} colour="#2a1420" opacity={0.45} />
      <Table pr={pr} seed={61} />
    </>
  )
}

const EDGE = 3
const GRAIN = 0.26
const FIELD = "#3a2030"
const MOTIF = "#4e3448"
const ARCH = archPath(55, 70, 280, 350, 2)
const ARCH_FRAME = BAR.wood
// bar-seat.js seatTall: the wide scene scaled by 0.4 about (370, 500) into the arch.
const ARCH_SCALE = 0.4
const INNER_AT = at(f(195 - 370 * ARCH_SCALE), f(250 - 500 * ARCH_SCALE), ARCH_SCALE)

/** A little beer mug, the tall scene's wallpaper. */
function Motif({ x, y, row, col }: { x: number; y: number; row: number; col: number }): ReactNode {
  return (
    <>
      <Fill
        d={wob(
          pts([x - 9, y - 10, x + 7, y - 10, x + 6, y + 10, x - 8, y + 10]),
          1,
          300 + row * 7 + col
        )}
        fill={MOTIF}
      />
      <Stroke d={path`M${x + 7} ${y - 5}q8 0 8 6t-8 6`} stroke={MOTIF} width={3} />
      <Fill d={blob(x - 1, y - 12, 10, 4, 1, 400 + row * 7 + col)} fill={MOTIF} />
    </>
  )
}

export const Evening: BandArt = ({ shape }) => {
  const sceneId = `bar-evening-${shape}`
  if (shape === "wide")
    return <SceneFrame sceneId={sceneId} shape="wide" edge={EDGE} grain={GRAIN} art={<Art />} />
  const art = (
    <>
      <rect width="390" height="844" fill={FIELD} />
      <PatternField
        seed={19}
        draw={(x, y, row, col) => <Motif x={x} y={y} row={row} col={col} />}
      />
      <Clip id={`${sceneId}s`} d={ARCH}>
        <g transform={INNER_AT}>
          <SceneLayers
            sceneId={`${sceneId}-inner`}
            shape="wide"
            edge={EDGE}
            grain={GRAIN}
            art={<Art />}
          />
        </g>
      </Clip>
      <Stroke d={ARCH} stroke={ARCH_FRAME} width={10} />
    </>
  )
  return <SceneFrame sceneId={sceneId} shape="tall" art={art} />
}

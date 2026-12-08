import { Fragment, type ReactNode } from "react"
import { Band, Clip, Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, wob } from "../draw/paths"
import { Tree } from "../draw/scenery"
import { Roofs, Windows } from "./city"
import type { CoffeeScene } from "./coffee-band"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { Rain, Ripples } from "./rain"
import { Curtain, Jasmine, Ledge, OilLamp, WINDOW_EDGE, WindowFrame } from "./window-parts"

// D123 filter coffee, 4 pm to 9 pm: the window, Bangalore rain outside, street lights and wet
// roofs, the oil lamp lit (coffee.js kEvening).

const LAMP_LIGHT = "#ffcf6b"
const STREET_LAMPS = [0, 1, 2, 3] as const

function StreetLamps(): ReactNode {
  return STREET_LAMPS.map((i) => {
    const x = 260 + i * 360
    return (
      <Fragment key={i}>
        <Stroke d={path`M${x} 600V420q0 -16 18 -16`} stroke="#2a2838" width={6} />
        <Fill d={blob(x + 22, 404, 60, 60, 4, 87 + i)} fill={LAMP_LIGHT} opacity={0.2} />
        <Fill d={blob(x + 22, 406, 9, 6, 1, 91 + i)} fill="#fff0b8" />
        <Stroke
          d={path`M${x + 22} 570v120`}
          stroke={LAMP_LIGHT}
          width={10}
          opacity={0.35}
          dash="14 10"
        />
      </Fragment>
    )
  })
}

/** The rain-lit city; the phone leaves out the two trees (coffee-tall-options.js eveningCity). */
export function Outside({
  sceneId,
  trees = true,
}: {
  sceneId: string
  trees?: boolean
}): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#5e5a7e" />
      <Band
        points={pts([0, 240, 1600, 230, 1600, 700, 0, 700])}
        fill="#7a7092"
        seed={2}
        jitter={8}
      />
      <Band points={pts([0, 380, 1600, 370, 1600, 700, 0, 700])} fill="#9a8296" seed={3} />
      <Roofs y={470} seed={81} colour="#6a6080" tank="#4a4460" h0={40} h1={140} />
      <Windows y0={380} y1={500} seed={82} count={40} colour={LAMP_LIGHT} opacity={0.7} />
      <Roofs y={540} seed={83} colour="#4a4462" tank="#2e2a40" h0={40} h1={160} palm="#3a4a4a" />
      <Windows y0={420} y1={560} seed={84} count={50} colour={LAMP_LIGHT} />
      <Fill d={wob(pts([0, 560, 1600, 552, 1600, 700, 0, 700]), 4, 85)} fill="#3e3a52" />
      <Stroke
        d={marks(0, 566, 1600, 130, 40, 86, 70, 0, 0.03)}
        stroke="#6a6488"
        width={3}
        opacity={0.6}
      />
      <StreetLamps />
      {trees ? (
        <>
          <Tree x={120} y={560} r={110} trunk="#2a2a30" crown="#2f4440" seed={95} />
          <Tree x={1480} y={560} r={130} trunk="#2a2a30" crown="#2f4440" seed={96} />
        </>
      ) : null}
      <Rain sceneId={sceneId} colour="#e4e0f4" />
      <Ripples seed={98} y0={600} y1={690} />
    </>
  )
}

function art(sceneId: string): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#8a7a8e" />
      <Stroke
        d={marks(0, 0, 1600, 900, 110, 11, 60, -0.15, 0.4)}
        stroke="#7a6a80"
        width={5}
        opacity={0.7}
      />
      <Clip id={sceneId} d={WINDOW_EDGE}>
        <Outside sceneId={sceneId} />
      </Clip>
      <WindowFrame colour="#6a4436" highlight="#8a5a46" />
      <Jasmine x={205} y={92} flower="#fff0dc" leaf="#5d7a40" />
      <Ledge top="#c8a07a" face="#946a50" wall="#9a7a78" lit="#f6c27a" litOpacity={0.6} />
      <Stroke
        d={marks(160, 640, 1300, 8, 30, 97, 10, 0, 0.1)}
        stroke="#e8e4f4"
        width={2}
        opacity={0.7}
      />
      <SteelPair c={STEEL.rain} />
      <OilLamp x={1185} y={640} scale={1.15} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Curtain fill="#9a6a7a" pleat="#865a6a" back="#5a3a48" top="#7a4a5a" seed={20} />
      <PairSteam colour="#fff0dc" />
    </>
  )
}

export const EVENING: CoffeeScene = {
  edge: 3,
  grain: 0.26,
  art,
  movers,
}

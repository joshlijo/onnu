import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Band, Clip, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts } from "../draw/paths"
import { Cloud } from "../draw/scenery"
import { Jasmine, Ledge, WINDOW_EDGE, WindowFrame } from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM, Coconuts } from "./coconuts"
import { Boat, Kite, StillCurtain, WaveLine } from "./parts"
import { SeaLayers, VESSELS_SHIFT, Wall, WIDE_WAVE } from "./wide-shared"

// D123 beach, 10 am to 4 pm: hot and bleached, a hard short shadow under the two coconuts
// (a2.js a2WideMid). The wide day keeps the still curtain the mockup drew.

function Outside(): ReactNode {
  return (
    <>
      <Band
        points={pts([60, 70, 1600, 70, 1600, 250, 60, 262])}
        fill="#bfe0e4"
        seed={4}
        jitter={8}
      />
      <Band
        points={pts([60, 250, 1600, 244, 1600, 350, 60, 358])}
        fill="#d8eeee"
        seed={41}
        jitter={8}
      />
      <Band points={pts([60, 350, 1600, 356, 1600, 436, 60, 430])} fill="#f3f9f1" seed={42} />
      <Glow x={1400} y={100} rx={150} ry={100} fill="#fff" opacity={0.6} />
      <SeaLayers colours={["#58bdb6", "#43a8a8", "#3a98a0"]} />
      <Stroke
        d={marks(100, 440, 1400, 230, 170, 9, 30, 0, 0.08)}
        stroke="#fff"
        width={3}
        opacity={0.85}
      />
      <Boat x={1240} y={468} hull="#5b4636" sail="#fff6e6" />
      <Boat x={380} y={452} hull="#6b5442" sail="" />
    </>
  )
}

function art(sceneId: string): ReactNode {
  return (
    <>
      <Wall fill="#eed8a8" streak="#e4c98f" opacity={0.55} />
      <Clip id={sceneId} d={WINDOW_EDGE}>
        <Outside />
      </Clip>
      <WindowFrame colour="#8b5a38" highlight="#a97444" />
      <Jasmine x={205} y={92} flower="#fffdf2" leaf="#6c8a4a" />
      <Ledge top="#e9c48c" face="#c08a58" wall="#e6cc98" lit="#fff6d8" litOpacity={0.9} />
      <Fill d={blob(372, 648, 58, 7, 2, 91)} fill="#7a4a2a" opacity={0.5} />
      <g transform={VESSELS_SHIFT}>
        <Coconuts dim={COCONUT_DIM.day} />
      </g>
      <StillCurtain fill="#e29a78" pleat="#c97d5c" top="#d08868" seed={18} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Cloud x={760} y={190} size={0.7} fill="#fff" seed={3} duration={70} opacity={0.9} />
      <Kite x={610} y={250} fill="#d9534f" string="#b3402f" />
      <g transform={VESSELS_SHIFT} opacity={0.6}>
        <WaveLine d={WIDE_WAVE} colour="#fff" width={5} opacity={0.75} />
      </g>
    </>
  )
}

export const DAY: SceneArt = { edge: 3, grain: 0.26, art, movers }

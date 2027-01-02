import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Band, Clip, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts } from "../draw/paths"
import { Cloud, Stars } from "../draw/scenery"
import {
  Curtain,
  Jasmine,
  Ledge,
  OilLamp,
  WINDOW_EDGE,
  WindowFrame,
} from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM, Coconuts } from "./coconuts"
import { Birds, Boat, EVENING_SUN, WaveLine } from "./parts"
import { SeaLayers, VESSELS_SHIFT, Wall, WIDE_WAVE } from "./wide-shared"

// D123 beach, 4 pm to 9 pm: violet and rose sky, a crescent moon, copper sea, the first oil lamp
// lit on the ledge, birds going home (a2.js a2WideEve).

const LAMP_LIGHT = "#ffcf6b"
const GULLS = [
  [900, 190],
  [945, 214],
  [985, 180],
] as const

function Outside(): ReactNode {
  return (
    <>
      <Band
        points={pts([60, 70, 1600, 70, 1600, 232, 60, 240])}
        fill="#6d5a98"
        seed={4}
        jitter={8}
      />
      <Band
        points={pts([60, 224, 1600, 230, 1600, 328, 60, 322])}
        fill="#a96a8e"
        seed={41}
        jitter={8}
      />
      <Band points={pts([60, 320, 1600, 326, 1600, 392, 60, 386])} fill="#e08a6a" seed={42} />
      <Band points={pts([60, 384, 1600, 390, 1600, 440, 60, 434])} fill="#f6b872" seed={45} />
      <Glow x={1190} y={430} rx={210} ry={120} fill="#fbd48a" opacity={0.5} />
      <Fill d={blob(1190, 428, 70, 70, 1, 6, 20)} fill={EVENING_SUN} />
      <Fill d={blob(560, 170, 26, 26, 0.8, 70, 18)} fill="#f6e7c8" />
      <Fill d={blob(574, 164, 24, 24, 0.8, 71, 18)} fill="#6d5a98" />
      <Stars count={8} x={300} y={90} w={600} h={80} seed={9} fill="#fff0d0" rMax={1.6} />
      <SeaLayers colours={["#c98a8a", "#b0748e", "#8a6a96"]} />
      <Stroke
        d={marks(100, 440, 1400, 230, 80, 9, 30, 0, 0.08)}
        stroke="#d8a0a0"
        width={3}
        opacity={0.6}
      />
      <Stroke
        d={marks(1020, 440, 340, 200, 70, 8, 28, 0, 0.05)}
        stroke="#ffe3a0"
        width={4}
        opacity={0.85}
      />
      <Boat x={1300} y={470} hull="#3b2a45" sail="#4a3550" />
      <Boat x={420} y={456} hull="#3b2a45" sail="" />
      <circle cx="1350" cy="462" r="3.5" fill={LAMP_LIGHT} />
    </>
  )
}

function art(sceneId: string): ReactNode {
  return (
    <>
      <Wall fill="#d9a070" streak="#c98e5f" opacity={0.7} />
      <Clip id={sceneId} d={WINDOW_EDGE}>
        <Outside />
      </Clip>
      <WindowFrame colour="#7a4a36" highlight="#9c6246" />
      <Jasmine x={205} y={92} flower="#fff0dc" leaf="#5d7a40" />
      <Ledge top="#e0a868" face="#a8714a" wall="#c88c5e" lit="#f6c27a" litOpacity={0.75} />
      <g transform={VESSELS_SHIFT}>
        <Coconuts dim={COCONUT_DIM.evening} />
      </g>
      <OilLamp x={1185} y={640} scale={1.15} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Curtain fill="#c4735a" pleat="#ad5f4a" back="#7d3f35" top="#9a5240" seed={20} />
      <Cloud x={430} y={140} size={0.9} fill="#f2b8a8" seed={3} duration={56} opacity={0.85} />
      <Cloud x={980} y={300} size={0.7} fill="#f6c4a0" seed={6} duration={70} opacity={0.8} />
      <Birds spots={GULLS} colour="#4a2f45" wing={18} width={3.5} />
      <g transform={VESSELS_SHIFT}>
        <WaveLine d={WIDE_WAVE} colour="#fff0dc" width={5} opacity={0.75} />
      </g>
    </>
  )
}

export const EVENING: SceneArt = { edge: 3, grain: 0.28, art, movers }

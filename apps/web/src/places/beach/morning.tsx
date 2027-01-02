import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Band, Clip, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rough } from "../draw/paths"
import { Cloud } from "../draw/scenery"
import { Curtain, Jasmine, WINDOW_EDGE, WindowFrame } from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM, Coconuts } from "./coconuts"
import { Kite, WaveLine } from "./parts"
import { LedgeEdge, SeaLayers, VESSELS_SHIFT, Wall, WIDE_WAVE } from "./wide-shared"

// D123 beach, 5 am to 10 am: the sun just clear of the sea, light across the ledge (a.js aWideDay).

function Outside(): ReactNode {
  return (
    <>
      <Band
        points={pts([60, 70, 1600, 70, 1600, 240, 800, 226, 60, 244])}
        fill="#eeb98f"
        seed={4}
        jitter={8}
      />
      <Band
        points={pts([60, 236, 1600, 222, 1600, 340, 60, 330])}
        fill="#f6d3a4"
        seed={41}
        jitter={8}
      />
      <Band points={pts([60, 326, 1600, 336, 1600, 440, 60, 432])} fill="#fbe4b8" seed={42} />
      <Glow x={1190} y={392} rx={150} ry={150} fill="#fbe0a0" opacity={0.5} />
      <Fill d={blob(1190, 396, 82, 82, 0.8, 5, 20)} fill="#fff3c9" />
      <SeaLayers colours={["#7db4ae", "#6aa5a3", "#5b979a"]} />
      <Stroke
        d={marks(100, 440, 1400, 230, 90, 9, 34, 0, 0.08)}
        stroke="#8fc4bd"
        width={3}
        opacity={0.7}
      />
      <Stroke
        d={marks(1090, 440, 200, 210, 44, 8, 26, 0, 0.05)}
        stroke="#fff0c2"
        width={4}
        opacity={0.85}
      />
      <Fill d={rough(pts([1280, 470, 1380, 464, 1372, 478, 1288, 482]), 1, 21)} fill="#5b4636" />
      <Fill d={rough(pts([1330, 464, 1334, 418, 1364, 462]), 1, 22)} fill="#f4e7c8" />
    </>
  )
}

function art(sceneId: string): ReactNode {
  return (
    <>
      <Wall fill="#e6c48f" streak="#d9b377" opacity={0.7} />
      <Clip id={sceneId} d={WINDOW_EDGE}>
        <Outside />
      </Clip>
      <WindowFrame colour="#8b5a38" highlight="#a97444" />
      <Jasmine x={205} y={92} flower="#fffdf2" leaf="#6c8a4a" />
      <LedgeEdge face="#b98655" top="#d9ab78" />
      <Fill
        d={rough(pts([300, 636, 900, 634, 1000, 650, 380, 656]), 2, 50)}
        fill="#f4cf98"
        opacity={0.7}
      />
      <Fill d={blob(470, 696, 16, 7, 2, 51)} fill="#9a6a3f" />
      <Fill d={blob(1050, 690, 22, 7, 2, 52)} fill="#9a6a3f" />
      <Stroke
        d={marks(0, 725, 1600, 175, 70, 53, 50, -0.1, 0.3)}
        stroke="#d4ae78"
        width={5}
        opacity={0.6}
      />
      <rect y="722" width="1600" height="178" fill="#dcb783" opacity=".5" />
      <g transform={VESSELS_SHIFT}>
        <Coconuts dim={COCONUT_DIM.morning} />
      </g>
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Curtain fill="#d98c6a" pleat="#c47a5a" back="#9c553b" top="#b9694c" seed={18} />
      <Cloud x={480} y={170} size={1.1} fill="#fff2dc" seed={3} duration={50} />
      <Cloud x={930} y={135} size={0.8} fill="#fff2dc" seed={6} duration={64} />
      <Kite x={610} y={250} fill="#d9534f" string="#b3402f" />
      <g transform={VESSELS_SHIFT}>
        <WaveLine d={WIDE_WAVE} colour="#fff8e8" width={5} opacity={0.75} />
      </g>
    </>
  )
}

export const MORNING: SceneArt = { edge: 2, grain: 0.28, art, movers }

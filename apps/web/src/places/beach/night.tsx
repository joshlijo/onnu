import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Band, Clip, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rough } from "../draw/paths"
import { Stars } from "../draw/scenery"
import { Jasmine, WINDOW_EDGE } from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM, Coconuts } from "./coconuts"
import { Bulb, StillCurtain, WaveLine } from "./parts"
import { LedgeEdge, SeaLayers, VESSELS_SHIFT, Wall, WIDE_WAVE } from "./wide-shared"

// D123 beach, 9 pm to 5 am: a hanging bulb lights the ledge, the moon lays a track on the sea, the
// far shore twinkles (a.js aWideNight).

const SHORE_LIGHTS = 46
const SHORE_LIGHT = "#ffcf6b"
const MOON = "#f6efd0"

function ShoreLights(): ReactNode {
  return Array.from({ length: SHORE_LIGHTS }, (_, i) => (
    <circle
      key={i}
      className={i % 4 ? undefined : "place-twinkle"}
      cx={700 + i * 18 + ((i * 37) % 11)}
      cy={429 + ((i * 13) % 5)}
      r={1.4 + (i % 3) * 0.7}
      fill={SHORE_LIGHT}
      opacity={0.5 + (i % 4) * 0.12}
    />
  ))
}

function Outside(): ReactNode {
  return (
    <>
      <Band
        points={pts([60, 70, 1600, 70, 1600, 260, 60, 250])}
        fill="#141c3d"
        seed={4}
        jitter={8}
      />
      <Band
        points={pts([60, 246, 1600, 256, 1600, 350, 60, 342])}
        fill="#1d2a55"
        seed={41}
        jitter={8}
      />
      <Band points={pts([60, 340, 1600, 348, 1600, 440, 60, 432])} fill="#2a3b6e" seed={42} />
      <Glow x={1240} y={236} rx={128} ry={128} fill={MOON} opacity={0.13} />
      <Fill d={blob(1240, 236, 62, 62, 0.8, 62, 20)} fill={MOON} />
      <Fill d={blob(1262, 224, 14, 12, 1, 63)} fill="#e6dcb4" />
      <Fill d={blob(1224, 258, 10, 8, 1, 64)} fill="#e6dcb4" />
      <SeaLayers colours={["#14284a", "#0f2040"]} />
      <Stroke
        d={marks(1180, 440, 120, 210, 36, 65, 34, 0, 0.04)}
        stroke={MOON}
        width={4}
        opacity={0.7}
      />
      <Stroke
        d={marks(100, 445, 1400, 220, 70, 9, 30, 0, 0.08)}
        stroke="#233f66"
        width={3}
        opacity={0.8}
      />
      <ShoreLights />
      <Fill d={rough(pts([1010, 472, 1110, 466, 1102, 480, 1018, 484]), 1, 21)} fill="#0a1530" />
      <circle cx="1062" cy="460" r="4" fill={SHORE_LIGHT} />
      <Stars count={70} x={60} y={70} w={1500} h={300} seed={66} fill="#fff7d6" rMax={2.4} />
    </>
  )
}

function art(sceneId: string): ReactNode {
  return (
    <>
      <Wall fill="#2e2a4f" streak="#3a3562" opacity={0.8} />
      <Glow x={380} y={380} rx={330} ry={360} fill="#f0b866" opacity={0.13} />
      <Clip id={sceneId} d={WINDOW_EDGE}>
        <Outside />
      </Clip>
      <Stroke d={WINDOW_EDGE} stroke="#4d3328" width={30} />
      <Stroke
        d={rough(pts([170, 70, 160, 654]), 2, 70, false)}
        stroke="#8a5a3b"
        width={12}
        opacity={0.8}
      />
      <Jasmine x={205} y={92} flower="#fff6dc" leaf="#4d6a3a" />
      <LedgeEdge face="#4d352c" top="#6b4a3a" />
      <Fill
        d={rough(pts([100, 640, 560, 638, 640, 722, 40, 724]), 2, 71)}
        fill="#f0b866"
        opacity={0.5}
      />
      <rect y="722" width="1600" height="178" fill="#241f42" opacity=".6" />
      <g transform={VESSELS_SHIFT}>
        <Coconuts dim={COCONUT_DIM.night} />
      </g>
      <StillCurtain fill="#6f4a6a" pleat="#573a55" top="#7d5a78" seed={18} />
      <Stroke d="M1402 70L1400 640" stroke="#b9b2d6" width={4} opacity={0.7} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Bulb
        x={380}
        halo={[
          [20, 24],
          [60, 64],
          [110, 114],
        ]}
      />
      <g transform={VESSELS_SHIFT}>
        <WaveLine d={WIDE_WAVE} colour="#ffe9c4" width={5} opacity={0.75} />
      </g>
    </>
  )
}

export const NIGHT: SceneArt = { edge: 2, grain: 0.28, art, movers }

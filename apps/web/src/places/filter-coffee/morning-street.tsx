import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rough, wob } from "../draw/paths"
import { Crown, Crow, crowPerchY, Roofs } from "./city"
import { Person, Shops, Wires } from "./street"
import { AutoRick, Bike, CityBus, Drive } from "./vehicles"

// 7 am through the darshini's open front: low gold sun, shops, the road and its traffic.

const WIRE_Y = 170
const TREE_GREENS = ["#3f6e4c", "#4f8258", "#5f9464", "#77a874"] as const

/**
 * The wide street; on the phone (`tall`) the window shows less of it: no sun rays, no tree, no
 * bike, one auto, one walker (coffee-tall-four.js morningTall).
 */
export function MorningStreet({ tall = false }: { tall?: boolean }): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#b8d0e2" />
      <Band
        points={pts([0, 190, 1600, 180, 1600, 640, 0, 640])}
        fill="#ecdcc8"
        seed={2}
        jitter={8}
      />
      <Band points={pts([0, 300, 1600, 292, 1600, 640, 0, 640])} fill="#f8cf98" seed={3} />
      <Fill d={blob(330, 300, 180, 170, 4, 311, 18)} fill="#ffe0a0" opacity={0.5} />
      <Fill d={blob(330, 302, 58, 58, 1, 312, 20)} fill="#fff2c8" />
      <Roofs y={330} seed={313} colour="#d8c4b8" tank="#8a7c80" h0={40} h1={120} />
      <Shops x0={60} x1={1560} y={480} h={250} seed={314} />
      <rect x="0" y="200" width="1600" height="280" fill="#ffcf8a" opacity=".12" />
      {tall ? null : (
        <Stroke
          d={marks(40, 250, 1500, 230, 10, 315, 260, 0.35, 0.02)}
          stroke="#ffe2a8"
          width={30}
          opacity={0.08}
        />
      )}
      <Fill d={rough(pts([0, 480, 1600, 476, 1600, 496, 0, 500]), 1, 316)} fill="#d2c0a2" />
      <Fill d={wob(pts([0, 496, 1600, 492, 1600, 604, 0, 608]), 3, 317)} fill="#8a8288" />
      <Stroke d="M0 550H1600" stroke="#f4ead6" width={4} dash="70 50" opacity={0.6} />
      <Fill d={rough(pts([0, 604, 1600, 600, 1600, 640, 0, 640]), 1, 318)} fill="#d8c4a4" />
      {tall ? null : (
        <>
          <Stroke d="M1250 600Q1240 480 1262 330" stroke="#5e4a3c" width={34} />
          <Crown x={1280} y={250} rx={230} ry={120} colours={TREE_GREENS} seed={319} count={34} />
        </>
      )}
      <Wires y={WIRE_Y} />
      <Crow x={560} y={crowPerchY(WIRE_Y, 560, 0.8)} scale={0.8} />
      <Crow x={640} y={crowPerchY(WIRE_Y, 640, 0.8)} scale={0.8} />
      {tall ? null : <Crow x={980} y={crowPerchY(WIRE_Y, 980, 0.75)} scale={0.75} />}
      <Drive name="bus" x0={700} y={560} scale={0.95} dir={1} duration={38}>
        <CityBus seed={330} />
      </Drive>
      <Drive name="auto" x0={1180} y={598} scale={1} dir={-1} duration={26}>
        <AutoRick seed={340} />
      </Drive>
      {tall ? null : (
        <>
          <Drive name="bike" x0={360} y={578} scale={1} dir={1} duration={20}>
            <Bike seed={350} shirt="#2f6a9a" />
          </Drive>
          <Drive name="auto" x0={260} y={598} scale={1} dir={-1} duration={30}>
            <AutoRick seed={360} />
          </Drive>
          <Person x={1010} y={632} scale={1.25} shirt="#f2ead6" legs="#4a4a5a" seed={370} />
          <Person x={1080} y={630} scale={1.2} shirt="#c0392b" legs="#3a3a48" seed={375} />
        </>
      )}
      <Person x={560} y={630} scale={1.15} shirt="#3f7a6a" legs="#2e2e3a" seed={380} cup={false} />
    </>
  )
}

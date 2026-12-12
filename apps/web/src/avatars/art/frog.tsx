import type { Character } from "../character"
import { SlitEye } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, DARK, Dot, Fill, Line, LIP } from "../paint"

const SKIN = "#7fa85a"
const BUTTON = "#8a5a2c"

const BULGE_LEFT = oval(28, 30, 15, 15, 501)
const BULGE_RIGHT = oval(72, 30, 15, 15, 502)
const HEAD = oval(50, 60, 40, 30, 503)
const SHADE = outline(
  [50, 30],
  [
    [78, 30, 90, 44, 90, 60],
    [90, 77, 72, 90, 50, 90],
    [70, 82, 82, 70, 80, 56],
    [78, 42, 66, 32, 50, 30],
  ],
  504
)
const CHIN = oval(50, 74, 26, 13, 505)
const WHITE_LEFT = oval(28, 29, 9.5, 9.5, 506)
const WHITE_RIGHT = oval(72, 29, 9.5, 9.5, 507)
const COLLAR = outline(
  [14, 78],
  [
    [50, 104, 86, 78],
    [92, 96],
    [50, 122, 8, 96],
  ],
  508
)

const NOSE = (
  <>
    <Dot x={44} y={50} r={1.8} fill={DARK} />
    <Dot x={56} y={50} r={1.8} fill={DARK} />
  </>
)
const BLUSH = <Blush y={56} />

export const frog: Character = {
  disc: "#c7a9c4",
  shirt: ["#e0b23e", "#c2982f"],
  head: () => (
    <>
      <Fill d={BULGE_LEFT} fill={SKIN} />
      <Fill d={BULGE_RIGHT} fill={SKIN} />
      <Fill d={HEAD} fill={SKIN} />
      <Fill d={SHADE} fill="#6c954b" />
      <Fill d={CHIN} fill="#c9d79a" />
      <Fill d={WHITE_LEFT} fill="#f3eedc" />
      <Fill d={WHITE_RIGHT} fill="#f3eedc" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <SlitEye x={28} y={29} />
        <SlitEye x={72} y={29} />
        <Line d="M32 62 q18 15 36 0" color={LIP} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [28, 72],
    y: 29,
    mouth: { x: 50, y: 66 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={COLLAR} fill="#e0b23e" />
      <Dot x={50} y={98} r={3.5} fill={BUTTON} />
      <Dot x={50} y={108} r={3.5} fill={BUTTON} />
    </>
  ),
  hat: false,
  wearInHead: true,
}

import type { Character } from "../character"
import { AmberEye } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, Dot, Fill, Line } from "../paint"

const BOW = "#c9a05a"

const HEAD = outline(
  [14, 14],
  [
    [34, 26],
    [50, 20, 66, 26],
    [86, 14],
    [84, 42],
    [90, 70, 74, 90, 50, 90],
    [26, 90, 10, 70, 16, 42],
  ],
  401
)
const SHADE = outline(
  [84, 42],
  [
    [90, 70, 74, 90, 50, 90],
    [72, 76, 78, 56, 72, 30],
    [86, 14],
  ],
  402
)
const RING_LEFT = oval(33, 50, 17, 17, 403)
const RING_RIGHT = oval(67, 50, 17, 17, 404)
const BOW_LEFT = outline(
  [50, 96],
  [
    [33, 87],
    [33, 105],
  ],
  405
)
const BOW_RIGHT = outline(
  [50, 96],
  [
    [67, 87],
    [67, 105],
  ],
  406
)

const NOSE = <Fill d="M43 58 h14 l-7 11 Z" fill="#e09a3a" />
const BLUSH = <Blush y={61} />

export const owl: Character = {
  disc: "#e0a98a",
  shirt: ["#4f7a6a", "#41665a"],
  head: () => (
    <>
      <Fill d={HEAD} fill="#8b6f9e" />
      <Fill d={SHADE} fill="#765c89" />
      <Fill d={RING_LEFT} fill="#eee0c8" />
      <Fill d={RING_RIGHT} fill="#eee0c8" />
      <Line d="M40 80 l4 4 4 -4 M52 80 l4 4 4 -4" color="#c9b6d6" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <AmberEye x={33} y={50} />
        <AmberEye x={67} y={50} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [33, 67],
    y: 50,
    mouth: { x: 50, y: 68 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={BOW_LEFT} fill={BOW} />
      <Fill d={BOW_RIGHT} fill={BOW} />
      <Dot x={50} y={96} r={4.5} fill="#a57f3f" />
    </>
  ),
  hat: false,
  wearInHead: true,
}

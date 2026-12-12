import type { Character } from "../character"
import { BigEye, Smile, UpEye } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, Fill } from "../paint"

const FUR = "#d99152"
const FUR_SHADE = "#c97b3d"
const SCARF = "#b5502b"

const EAR_LEFT = outline(
  [19, 48],
  [
    [16, 12],
    [43, 28],
  ],
  101
)
const EAR_RIGHT = outline(
  [81, 48],
  [
    [84, 12],
    [57, 28],
  ],
  102
)
const INNER_LEFT = outline(
  [22, 22],
  [
    [25, 37],
    [36, 29],
  ],
  103
)
const INNER_RIGHT = outline(
  [78, 22],
  [
    [75, 37],
    [64, 29],
  ],
  104
)
const HEAD = outline(
  [50, 25],
  [
    [76, 25, 88, 41, 87, 60],
    [86, 78, 70, 88, 50, 88],
    [30, 88, 14, 78, 13, 60],
    [12, 41, 24, 25, 50, 25],
  ],
  105
)
const SHADE = outline(
  [50, 25],
  [
    [76, 25, 88, 41, 87, 60],
    [86, 78, 70, 88, 50, 88],
    [68, 80, 76, 68, 75, 54],
    [74, 40, 66, 29, 50, 25],
  ],
  106
)
const STRIPE_LEFT = outline(
  [43, 27],
  [
    [48, 41],
    [50, 26],
  ],
  107
)
const STRIPE_RIGHT = outline(
  [55, 27],
  [
    [56, 41],
    [63, 29],
  ],
  108
)
const MUZZLE = oval(50, 73, 16, 11, 109)
const BAND = outline(
  [28, 82],
  [
    [50, 94, 72, 82],
    [70, 92],
    [50, 102, 30, 92],
  ],
  110
)
const TAIL = outline(
  [62, 92],
  [
    [71, 106],
    [58, 104],
  ],
  111
)

const NOSE = <Fill d="M45 66 h10 l-5 5 Z" fill="#8a3f34" />
const BLUSH = <Blush y={69} />

export const cat: Character = {
  disc: "#9fbcae",
  shirt: ["#3f7c7a", "#346866"],
  head: () => (
    <>
      <Fill d={EAR_LEFT} fill={FUR_SHADE} />
      <Fill d={EAR_RIGHT} fill={FUR_SHADE} />
      <Fill d={INNER_LEFT} fill="#e2a089" />
      <Fill d={INNER_RIGHT} fill="#e2a089" />
      <Fill d={HEAD} fill={FUR} />
      <Fill d={SHADE} fill={FUR_SHADE} />
      <Fill d={STRIPE_LEFT} fill="#a85f2c" />
      <Fill d={STRIPE_RIGHT} fill="#a85f2c" />
      <Fill d={MUZZLE} fill="#f4dfc0" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <UpEye x={33} y={58} />
        <BigEye x={67} y={58} />
        <Smile x={50} y={77} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [33, 67],
    y: 58,
    mouth: { x: 50, y: 77 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={BAND} fill={SCARF} />
      <Fill d={TAIL} fill={SCARF} />
    </>
  ),
  hat: false,
  wearInHead: false,
}

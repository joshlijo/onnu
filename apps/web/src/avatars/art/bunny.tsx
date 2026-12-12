import type { Character } from "../character"
import { LashEye, ToothySmile } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, Dot, Fill } from "../paint"

const FUR = "#efe6da"
const INNER = "#dd9d9a"
const BOW = "#b83a35"

const EAR_LEFT = oval(34, 22, 10, 22, 701)
const EAR_RIGHT = oval(66, 22, 10, 22, 702)
const INNER_LEFT = oval(34, 23, 4.5, 15, 703)
const INNER_RIGHT = oval(66, 23, 4.5, 15, 704)
const HEAD = outline(
  [50, 33],
  [
    [75, 33, 86, 47, 85, 63],
    [84, 80, 69, 90, 50, 90],
    [31, 90, 16, 80, 15, 63],
    [14, 47, 25, 33, 50, 33],
  ],
  705
)
const SHADE = outline(
  [50, 33],
  [
    [75, 33, 86, 47, 85, 63],
    [84, 80, 69, 90, 50, 90],
    [68, 83, 75, 72, 74, 60],
    [73, 46, 65, 37, 50, 33],
  ],
  706
)
const BOW_LEFT = outline(
  [72, 30],
  [
    [56, 20],
    [53, 29, 56, 39],
  ],
  707
)
const BOW_RIGHT = outline(
  [72, 30],
  [
    [88, 20],
    [91, 29, 88, 39],
  ],
  708
)

const NOSE = <Fill d="M45 66 h10 l-5 5 Z" fill="#c96a75" />
const BLUSH = <Blush y={69} />

export const bunny: Character = {
  disc: "#d99c9c",
  shirt: ["#8aa06a", "#758a58"],
  head: () => (
    <>
      <Fill d={EAR_LEFT} fill={FUR} turn="rotate(-8 34 16)" />
      <Fill d={EAR_RIGHT} fill={FUR} turn="rotate(8 66 16)" />
      <Fill d={INNER_LEFT} fill={INNER} turn="rotate(-8 34 17)" />
      <Fill d={INNER_RIGHT} fill={INNER} turn="rotate(8 66 17)" />
      <Fill d={HEAD} fill={FUR} />
      <Fill d={SHADE} fill="#ded2c2" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <LashEye x={35} y={58} side={-1} />
        <LashEye x={65} y={58} side={1} />
        <ToothySmile x={50} y={73} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [35, 65],
    y: 58,
    mouth: { x: 50, y: 73 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={BOW_LEFT} fill={BOW} />
      <Fill d={BOW_RIGHT} fill={BOW} />
      <Dot x={72} y={30} r={5} fill="#8f2a26" />
    </>
  ),
  hat: false,
  wearInHead: true,
}

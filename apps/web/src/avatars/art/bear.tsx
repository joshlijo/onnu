import type { Character } from "../character"
import { Smile, TallEye } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, DARK, Dot, Fill } from "../paint"

const FUR = "#a9764c"
const EAR = "#8d5f3c"
const INNER = "#c99a74"

const EAR_LEFT = oval(20, 28, 14, 14, 601)
const EAR_RIGHT = oval(80, 28, 14, 14, 602)
const INNER_LEFT = oval(20, 28, 7, 7, 603)
const INNER_RIGHT = oval(80, 28, 7, 7, 604)
const HEAD = outline(
  [50, 22],
  [
    [76, 22, 89, 40, 88, 59],
    [87, 77, 71, 89, 50, 89],
    [29, 89, 13, 77, 12, 59],
    [11, 40, 24, 22, 50, 22],
  ],
  605
)
const SHADE = outline(
  [50, 22],
  [
    [76, 22, 89, 40, 88, 59],
    [87, 77, 71, 89, 50, 89],
    [70, 81, 78, 68, 77, 53],
    [76, 38, 66, 27, 50, 22],
  ],
  606
)
const MUZZLE = oval(50, 71, 19, 15, 607)
const CROWN = outline([18, 34], [[18, 2, 82, 2, 82, 34]], 608)
const FOLD = outline(
  [15, 30],
  [
    [50, 22, 85, 30],
    [85, 40],
    [50, 32, 15, 40],
  ],
  609
)

const NOSE = <ellipse cx="50" cy="65" rx="7.5" ry="5.5" fill={DARK} />
const BLUSH = <Blush y={63} />

export const bear: Character = {
  disc: "#c9c08a",
  shirt: ["#5a7396", "#4a607f"],
  head: () => (
    <>
      <Fill d={EAR_LEFT} fill={EAR} />
      <Fill d={EAR_RIGHT} fill={EAR} />
      <Fill d={INNER_LEFT} fill={INNER} />
      <Fill d={INNER_RIGHT} fill={INNER} />
      <Fill d={HEAD} fill={FUR} />
      <Fill d={SHADE} fill="#96663f" />
      <Fill d={MUZZLE} fill="#e6cca5" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <TallEye x={34} y={52} />
        <TallEye x={66} y={52} />
        <Smile x={50} y={74} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [34, 66],
    y: 52,
    mouth: { x: 50, y: 74 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={CROWN} fill="#b5502b" />
      <Fill d={FOLD} fill="#8f3d20" />
      <Dot x={50} y={8} r={7} fill="#f4e7c8" />
    </>
  ),
  hat: true,
  wearInHead: true,
}

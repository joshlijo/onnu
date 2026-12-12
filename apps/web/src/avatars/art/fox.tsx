import type { Character } from "../character"
import { AlmondEye } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { Blush, DARK, Fill, Line, LIP } from "../paint"

const CUP = "#3f7c7a"

const EAR_LEFT = outline(
  [16, 50],
  [
    [13, 9],
    [46, 30],
  ],
  301
)
const EAR_RIGHT = outline(
  [84, 50],
  [
    [87, 9],
    [54, 30],
  ],
  302
)
const INNER_LEFT = outline(
  [19, 21],
  [
    [23, 37],
    [34, 30],
  ],
  303
)
const INNER_RIGHT = outline(
  [81, 21],
  [
    [77, 37],
    [66, 30],
  ],
  304
)
const HEAD = outline(
  [50, 25],
  [
    [73, 25, 85, 42, 85, 55],
    [95, 67],
    [78, 70],
    [70, 83, 61, 92, 50, 92],
    [39, 92, 30, 83, 22, 70],
    [5, 67],
    [15, 55],
    [15, 42, 27, 25, 50, 25],
  ],
  305
)
const CHEEKS = outline(
  [5, 67],
  [
    [34, 52, 50, 76],
    [66, 52, 95, 67],
    [78, 70],
    [70, 83, 61, 92, 50, 92],
    [39, 92, 30, 83, 22, 70],
  ],
  306
)
const HEADBAND = outline([15, 50], [[10, 4, 90, 4, 85, 50]], 307, false)
const CUP_LEFT = oval(15, 54, 7, 11, 308)
const CUP_RIGHT = oval(85, 54, 7, 11, 309)

const NOSE = <ellipse cx="50" cy="74" rx="7" ry="5.2" fill={DARK} />
const BLUSH = <Blush y={64} />

export const fox: Character = {
  disc: "#8fa6c4",
  shirt: ["#c9a05a", "#b38a48"],
  head: () => (
    <>
      <Fill d={EAR_LEFT} fill="#b5502b" />
      <Fill d={EAR_RIGHT} fill="#b5502b" />
      <Fill d={INNER_LEFT} fill="#3d2430" />
      <Fill d={INNER_RIGHT} fill="#3d2430" />
      <Fill d={HEAD} fill="#d0643a" />
      <Fill d={CHEEKS} fill="#f1e3cd" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <AlmondEye x={34} y={53} side={-1} />
        <AlmondEye x={66} y={53} side={1} />
        <Line d="M41 81 q4.5 6 9 0 q4.5 6 9 0" color={LIP} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [34, 66],
    y: 53,
    mouth: { x: 50, y: 83 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Line d={HEADBAND} color="#2f2836" width={5} />
      <Fill d={CUP_LEFT} fill={CUP} />
      <Fill d={CUP_RIGHT} fill={CUP} />
    </>
  ),
  hat: false,
  wearInHead: true,
}

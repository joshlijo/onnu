import type { Character } from "../character"
import { BigEye, Blep } from "../face"
import { moodFaces } from "../mood-face"
import { outline, oval } from "../outline"
import { DARK, Fill, PINK } from "../paint"

const HEAD = outline(
  [50, 23],
  [
    [74, 23, 85, 40, 84, 60],
    [83, 78, 68, 90, 50, 90],
    [32, 90, 17, 78, 16, 60],
    [15, 40, 26, 23, 50, 23],
  ],
  201
)
const SHADE = outline(
  [50, 23],
  [
    [74, 23, 85, 40, 84, 60],
    [83, 78, 68, 90, 50, 90],
    [66, 82, 74, 68, 73, 53],
    [72, 38, 64, 28, 50, 23],
  ],
  202
)
const EAR_LEFT = outline(
  [27, 27],
  [
    [8, 26, 2, 52, 10, 70],
    [16, 80, 26, 70, 27, 54],
  ],
  203
)
const EAR_RIGHT = outline(
  [73, 27],
  [
    [92, 26, 98, 52, 90, 70],
    [84, 80, 74, 70, 73, 54],
  ],
  204
)
const MUZZLE = oval(50, 72, 17, 13, 205)
const CAP = outline(
  [20, 36],
  [
    [20, 8, 80, 8, 80, 36],
    [50, 26, 20, 36],
  ],
  206
)
const BRIM = outline(
  [28, 33],
  [
    [50, 24, 72, 33],
    [74, 41],
    [50, 33, 26, 41],
  ],
  207
)

const NOSE = <ellipse cx="50" cy="66" rx="8" ry="6" fill={DARK} />
const BLUSH = (
  <g fill={PINK} opacity="0.5">
    <ellipse cx="32" cy="65" rx="4.8" ry="3.4" />
    <ellipse cx="68" cy="65" rx="4.8" ry="3.4" />
  </g>
)

export const dog: Character = {
  disc: "#a9c1c9",
  shirt: ["#b5654a", "#9c543c"],
  head: () => (
    <>
      <Fill d={HEAD} fill="#e9d3ac" />
      <Fill d={SHADE} fill="#d9c093" />
      <Fill d={EAR_LEFT} fill="#8d5f3c" />
      <Fill d={EAR_RIGHT} fill="#8d5f3c" />
      <Fill d={MUZZLE} fill="#f7ead0" />
    </>
  ),
  rest: () => (
    <>
      {NOSE}
      <g data-part="face">
        <BigEye x={35} y={54} />
        <BigEye x={65} y={54} />
        <Blep x={50} y={77} />
      </g>
      {BLUSH}
    </>
  ),
  moodFace: moodFaces({
    eyes: [35, 65],
    y: 54,
    mouth: { x: 50, y: 77 },
    nose: NOSE,
    blush: BLUSH,
  }),
  wear: () => (
    <>
      <Fill d={CAP} fill="#3f7c7a" />
      <Fill d={BRIM} fill="#2f6362" />
    </>
  ),
  hat: true,
  wearInHead: true,
}

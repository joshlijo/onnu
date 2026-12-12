import type { Character } from "../character"
import { UpwardEye, WideMouth } from "../face"
import { outline, oval } from "../outline"
import { Blush, DARK, Dot, Fill } from "../paint"

const BLACK = "#2f2836"
const PETAL = "#f8f3e8"
const FLOWER = { x: 72, y: 28, reach: 4.4, petal: 3.7, centre: 2.6 }
const PETALS = [0, 72, 144, 216, 288].map((degrees) => {
  const angle = (degrees * Math.PI) / 180
  return {
    degrees,
    x: FLOWER.x + FLOWER.reach * Math.cos(angle),
    y: FLOWER.y + FLOWER.reach * Math.sin(angle),
  }
})

const EAR_LEFT = oval(22, 29, 14, 14, 801)
const EAR_RIGHT = oval(78, 29, 14, 14, 802)
const HEAD = outline(
  [50, 21],
  [
    [77, 21, 90, 40, 89, 58],
    [88, 77, 71, 88, 50, 88],
    [29, 88, 12, 77, 11, 58],
    [10, 40, 23, 21, 50, 21],
  ],
  803
)
const SHADE = outline(
  [50, 21],
  [
    [77, 21, 90, 40, 89, 58],
    [88, 77, 71, 88, 50, 88],
    [70, 80, 79, 68, 78, 53],
    [77, 37, 67, 25, 50, 21],
  ],
  804
)
const PATCH_LEFT = oval(33, 54, 11, 13, 805)
const PATCH_RIGHT = oval(67, 54, 11, 13, 806)

export const panda: Character = {
  disc: "#e3bd7a",
  shirt: ["#7a5b86", "#684c73"],
  head: () => (
    <>
      <Fill d={EAR_LEFT} fill={BLACK} />
      <Fill d={EAR_RIGHT} fill={BLACK} />
      <Fill d={HEAD} fill="#eee6d8" />
      <Fill d={SHADE} fill="#d8cdbd" />
      <Fill d={PATCH_LEFT} fill={BLACK} turn="rotate(32 33 54)" />
      <Fill d={PATCH_RIGHT} fill={BLACK} turn="rotate(-32 67 54)" />
    </>
  ),
  rest: () => (
    <>
      <ellipse cx="50" cy="67" rx="6" ry="4.4" fill={DARK} />
      <g data-part="face">
        <UpwardEye x={36} y={54} />
        <UpwardEye x={64} y={54} />
        <WideMouth x={50} y={76} />
      </g>
      <Blush y={65} />
    </>
  ),
  wear: () => (
    <>
      {PETALS.map((petal) => (
        <Dot key={petal.degrees} x={petal.x} y={petal.y} r={FLOWER.petal} fill={PETAL} />
      ))}
      <Dot x={FLOWER.x} y={FLOWER.y} r={FLOWER.centre} fill="#e8b23a" />
    </>
  ),
  wearInHead: true,
}

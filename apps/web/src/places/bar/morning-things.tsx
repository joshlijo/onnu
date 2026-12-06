import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { rough } from "../draw/paths"
import { xy, type Projector } from "./camera"
import { FlatThing, type Corner } from "./flat-things"

// bar-four.js paper3 and cloth3: what lies on our table at opening time, the morning paper folded
// in half (grey columns and a photo block, nothing readable) and a blue-checked cleaning cloth.

type At = { pr: Projector; X: number; Y: number; seed: number; angle: number }
const line = (C: Corner, u0: number, v0: number, u1: number, v1: number): string =>
  `M${xy(C(u0, v0))}L${xy(C(u1, v1))}`

function PaperPrint({ C, seed }: { C: Corner; seed: number }): ReactNode {
  const columns =
    Array.from({ length: 9 }, (_, i) =>
      line(C, 0.01, 0.11 - i * 0.012, 0.085, 0.11 - i * 0.012)
    ).join("") +
    Array.from({ length: 7 }, (_, i) =>
      line(C, -0.085, 0.02 - i * 0.014, 0.085, 0.02 - i * 0.014)
    ).join("")
  return (
    <>
      <Fill
        d={rough(
          [C(-0.08, 0.04), C(-0.01, 0.04), C(-0.01, 0.11), C(-0.08, 0.11)],
          0.6,
          seed + 3,
          true,
          200
        )}
        fill="#9a968e"
      />
      <Stroke d={columns} stroke="#a8a49c" width={1.4} />
      <Stroke d={line(C, -0.09, 0.125, 0.09, 0.125)} stroke="#3a3a3a" width={2.6} />
    </>
  )
}

export function Paper({ pr, X, Y, seed, angle }: At): ReactNode {
  return (
    <FlatThing
      pr={pr}
      X={X}
      Y={Y}
      w={0.2}
      d={0.28}
      angle={angle}
      fill="#e8e4da"
      seed={seed}
      inner={(C) => <PaperPrint C={C} seed={seed} />}
    />
  )
}

const CHECKS = 5

export function Cloth({ pr, X, Y, seed, angle }: At): ReactNode {
  const checks = (C: Corner): string =>
    Array.from({ length: CHECKS }, (_, i) => {
      const u = -0.06 + i * 0.025 + 0.01
      const v = -0.05 + i * 0.022 + 0.01
      return line(C, u, -0.05, u, 0.05) + line(C, -0.06, v, 0.06, v)
    }).join("")
  return (
    <FlatThing
      pr={pr}
      X={X}
      Y={Y}
      w={0.12}
      d={0.1}
      angle={angle}
      fill="#dfe6ee"
      seed={seed}
      inner={(C) => <Stroke d={checks(C)} stroke="#5a7aa8" width={2} opacity={0.7} />}
    />
  )
}

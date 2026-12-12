import type { ReactNode } from "react"
import { Head, WHITE, lines, type FaceProps } from "./face-parts"

// D203: Kovam has no colour of its own, so the red face is fixed here.
const ANGRY_RED = "#ff8a70"

// D19 Kovam: red-faced, steam puffs, zipped mouth.
export function KovamFace({ ink }: Pick<FaceProps, "ink">): ReactNode {
  return (
    <>
      <g fill={WHITE} stroke={ink} strokeWidth="3">
        <circle cx="12" cy="30" r="6" />
        <circle cx="20" cy="20" r="4.5" />
        <circle cx="88" cy="30" r="6" />
        <circle cx="80" cy="20" r="4.5" />
      </g>
      <Head ink={ink} cx={50} cy={58} r={28} fill={ANGRY_RED} />
      <path d="M33 43l13 6M67 43l-13 6" {...lines(ink, 4.4)} />
      <circle cx="41" cy="55" r="3.8" fill={ink} />
      <circle cx="59" cy="55" r="3.8" fill={ink} />
      <path d="M35 70h28M39 66v8M44 66v8M49 66v8M54 66v8M59 66v8" {...lines(ink, 3)} />
      <rect x="62" y="66" width="7" height="9" rx="2" fill={ink} />
    </>
  )
}

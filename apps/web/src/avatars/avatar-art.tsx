import type { ReactNode } from "react"

// D58: eight flat animals in the card style. Pastel fill, ink outline, no gradients (D18).
export const AVATAR_IDS = ["cat", "dog", "fox", "owl", "frog", "bear", "bunny", "panda"] as const

export type AvatarId = (typeof AVATAR_IDS)[number]

export const INK = "#3a2d57"
const STROKE = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const

function Eyes({ y = 34 }: { y?: number }): ReactNode {
  return (
    <g fill={INK}>
      <circle cx="25" cy={y} r="2.8" />
      <circle cx="39" cy={y} r="2.8" />
    </g>
  )
}

function Smile({ y = 41 }: { y?: number }): ReactNode {
  return <path d={`M28 ${String(y)} q4 4 8 0`} fill="none" {...STROKE} />
}

function Face({ fill }: { fill: string }): ReactNode {
  return <circle cx="32" cy="36" r="20" fill={fill} {...STROKE} />
}

export const AVATAR_ART: Record<AvatarId, () => ReactNode> = {
  cat: () => (
    <>
      <path d="M14 30 L16 10 L28 19 Z M50 30 L48 10 L36 19 Z" fill="#ffd9b0" {...STROKE} />
      <Face fill="#ffd9b0" />
      <Eyes />
      <path d="M30 38 h4 l-2 2 Z" fill={INK} />
      <Smile />
    </>
  ),
  dog: () => (
    <>
      <Face fill="#fff0d9" />
      <path
        d="M14 22 q-6 14 2 22 q6-6 6-18 Z M50 22 q6 14 -2 22 q-6-6 -6-18 Z"
        fill="#d9b48c"
        {...STROKE}
      />
      <Eyes />
      <ellipse cx="32" cy="40" rx="3.5" ry="2.5" fill={INK} />
      <Smile y={44} />
    </>
  ),
  fox: () => (
    <>
      <path d="M13 32 L14 8 L30 20 Z M51 32 L50 8 L34 20 Z" fill="#ffb98a" {...STROKE} />
      <Face fill="#ffb98a" />
      <path d="M18 40 q14 14 28 0 q-6 14 -14 14 q-8 0 -14 -14 Z" fill="#ffffff" {...STROKE} />
      <Eyes />
      <circle cx="32" cy="44" r="2.5" fill={INK} />
    </>
  ),
  owl: () => (
    <>
      <path d="M14 20 L22 24 M50 20 L42 24" fill="none" {...STROKE} />
      <Face fill="#d9cdf5" />
      <circle cx="25" cy="33" r="7" fill="#ffffff" {...STROKE} />
      <circle cx="39" cy="33" r="7" fill="#ffffff" {...STROKE} />
      <Eyes y={33} />
      <path d="M29 40 L35 40 L32 45 Z" fill="#ffb347" {...STROKE} />
    </>
  ),
  frog: () => (
    <>
      <circle cx="22" cy="22" r="8" fill="#cdeec0" {...STROKE} />
      <circle cx="42" cy="22" r="8" fill="#cdeec0" {...STROKE} />
      <ellipse cx="32" cy="38" rx="22" ry="17" fill="#cdeec0" {...STROKE} />
      <Eyes y={22} />
      <path d="M22 40 q10 8 20 0" fill="none" {...STROKE} />
    </>
  ),
  bear: () => (
    <>
      <circle cx="16" cy="20" r="7" fill="#e7c9a9" {...STROKE} />
      <circle cx="48" cy="20" r="7" fill="#e7c9a9" {...STROKE} />
      <Face fill="#e7c9a9" />
      <ellipse cx="32" cy="43" rx="8" ry="6" fill="#fff0d9" {...STROKE} />
      <Eyes />
      <ellipse cx="32" cy="41" rx="3" ry="2" fill={INK} />
    </>
  ),
  bunny: () => (
    <>
      <ellipse cx="24" cy="14" rx="5" ry="12" fill="#ffffff" {...STROKE} />
      <ellipse cx="40" cy="14" rx="5" ry="12" fill="#ffffff" {...STROKE} />
      <Face fill="#ffffff" />
      <Eyes />
      <circle cx="20" cy="41" r="3" fill="#ffd1de" />
      <circle cx="44" cy="41" r="3" fill="#ffd1de" />
      <Smile />
    </>
  ),
  panda: () => (
    <>
      <circle cx="16" cy="20" r="7" fill={INK} {...STROKE} />
      <circle cx="48" cy="20" r="7" fill={INK} {...STROKE} />
      <Face fill="#ffffff" />
      <ellipse cx="25" cy="34" rx="5" ry="6" fill={INK} />
      <ellipse cx="39" cy="34" rx="5" ry="6" fill={INK} />
      <g fill="#ffffff">
        <circle cx="25" cy="33" r="1.6" />
        <circle cx="39" cy="33" r="1.6" />
      </g>
      <ellipse cx="32" cy="42" rx="3" ry="2" fill={INK} />
    </>
  ),
}

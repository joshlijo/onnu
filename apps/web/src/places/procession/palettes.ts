import type { TimeBand } from "../time-band"

/** The colours of one band (proc-parts.js PR, proc4.js PRT). */
export type ProcPalette = {
  sky: string
  sky2: string
  sky3: string
  sun: string
  halo: string
  cloud: string
  far: string
  far2: string
  ground: string
  ground2: string
  dust: string
  ele: string
  eleD: string
  eleL: string
  tusk: string
  gold: string
  goldD: string
  red: string
  skin: string
  mundu: string
  hair: string
  roof: string
  roofD: string
  wallG: string
  wallS: string
  wood: string
  trunk: string
  leaf: string
  brass: string
  lamp: string
  /** Whether the lamp tower and the gate door are lit. */
  lit: boolean
  /** The sun's centre and size on the wide scene; none at night, when the moon is up. */
  sunAt: { x: number; y: number; r: number } | null
}

/** The umbrella silks, one per elephant and more to spare. */
export const UMBRELLAS = ["#c0392b", "#2f8a5a", "#e0a020"] as const

const EVENING: ProcPalette = {
  sky: "#8a6a9e",
  sky2: "#f2a37a",
  sky3: "#fbd29a",
  sun: "#ffbf66",
  halo: "#ffd99a",
  cloud: "#f6b9a6",
  far: "#b07c80",
  far2: "#c48a7e",
  ground: "#c98a5a",
  ground2: "#b27250",
  dust: "#e8b07a",
  ele: "#5e5054",
  eleD: "#4a3e44",
  eleL: "#7a676a",
  tusk: "#f4ead6",
  gold: "#f2c14e",
  goldD: "#c38a2a",
  red: "#b8322a",
  skin: "#8a5a3c",
  mundu: "#f6efe0",
  hair: "#2a1e1a",
  roof: "#9a4a32",
  roofD: "#7a3626",
  wallG: "#efd9b0",
  wallS: "#d9bb8a",
  wood: "#6a3e26",
  trunk: "#5a3e2e",
  leaf: "#3f6a44",
  brass: "#e0a83a",
  lamp: "#ffd36b",
  lit: true,
  sunAt: { x: 1380, y: 470, r: 82 },
}

const MORNING: ProcPalette = {
  ...EVENING,
  sky: "#a8c4dc",
  sky2: "#f4d2b4",
  sky3: "#fbe6c4",
  sun: "#fff2cc",
  halo: "#ffe6bc",
  cloud: "#ffffff",
  far: "#a6b6a6",
  far2: "#b8c6b2",
  ground: "#d4a070",
  ground2: "#c08a60",
  dust: "#ecc89a",
  ele: "#6a5c60",
  eleD: "#544850",
  eleL: "#867478",
  lit: false,
  sunAt: { x: 260, y: 420, r: 70 },
}

const DAY: ProcPalette = {
  ...EVENING,
  sky: "#78bae2",
  sky2: "#b8dcef",
  sky3: "#eaf4f0",
  sun: "#ffffff",
  halo: "#ffffff",
  cloud: "#ffffff",
  far: "#6e9e6c",
  far2: "#8ab482",
  ground: "#e2b67c",
  ground2: "#cf9c68",
  dust: "#f4d6a2",
  ele: "#6e6266",
  eleD: "#584c52",
  eleL: "#8a7a7e",
  lit: false,
  sunAt: { x: 1300, y: 110, r: 52 },
}

const NIGHT: ProcPalette = {
  ...EVENING,
  sky: "#121736",
  sky2: "#1c2350",
  sky3: "#2a2a52",
  far: "#1c2830",
  far2: "#26323a",
  ground: "#3e2c2a",
  ground2: "#302224",
  dust: "#6a4a40",
  ele: "#3e3640",
  eleD: "#2e2830",
  eleL: "#544a54",
  wallG: "#cdb48c",
  wallS: "#a88a66",
  roof: "#6a3428",
  roofD: "#4a241c",
  trunk: "#2a2420",
  leaf: "#1e3424",
  mundu: "#e8dcc4",
  sunAt: null,
}

export const PROC_PALETTES: Record<TimeBand, ProcPalette> = {
  morning: MORNING,
  day: DAY,
  evening: EVENING,
  night: NIGHT,
}

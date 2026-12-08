import type { TimeBand } from "../time-band"

/** The colours of one band (p3.js TMD, TMN; p3b.js TMM, TME). */
export type TemplePalette = {
  /** Whether the stone is floodlit and the arcade glows. */
  lit: boolean
  /** Whether the oil lamps are lit along the wall. */
  lamps: boolean
  sun: { x: number; y: number; r: number; halo: string; fill: string }
  cloud: string
  sky: string
  sky2: string
  stoneLight: string
  stoneDark: string
  dark: string
  dome: string
  base: string
  ground: string
  wall: string
  /** The marks scratched into the courtyard. */
  groundMarks: string
  /** The shadow under the tower at midday. */
  shadow: boolean
}

const MORNING: TemplePalette = {
  lit: false,
  lamps: false,
  sun: { x: 260, y: 470, r: 56, halo: "#fff0c4", fill: "#fff6d8" },
  cloud: "#fff6e0",
  sky: "#f0b98c",
  sky2: "#f8d8aa",
  stoneLight: "#d9b27a",
  stoneDark: "#c49a62",
  dark: "#6e5030",
  dome: "#d3ab6c",
  base: "#a98558",
  ground: "#c9a874",
  wall: "#a98558",
  groundMarks: "#c9a96f",
  shadow: false,
}

const DAY: TemplePalette = {
  ...MORNING,
  sun: { x: 1400, y: 120, r: 44, halo: "#fff", fill: "#fff" },
  cloud: "#fff",
  sky: "#cfe6f0",
  sky2: "#f4f0e0",
  stoneLight: "#ead3a0",
  stoneDark: "#d6b97e",
  dark: "#8a6a40",
  dome: "#e8c884",
  base: "#c4a06a",
  ground: "#e6cc98",
  wall: "#c8a878",
  shadow: true,
}

const EVENING: TemplePalette = {
  ...MORNING,
  lit: true,
  lamps: true,
  sun: { x: 230, y: 470, r: 74, halo: "#ffcf8a", fill: "#ffb356" },
  cloud: "#f2b8a0",
  sky: "#8a5a8a",
  sky2: "#f2a070",
  stoneLight: "#f4bc80",
  stoneDark: "#dc9c62",
  dark: "#6a3a2c",
  dome: "#f6cc86",
  base: "#c88a58",
  ground: "#b8826c",
  wall: "#8a5648",
}

const NIGHT: TemplePalette = {
  ...MORNING,
  lit: true,
  lamps: true,
  cloud: "#fff6e0",
  sky: "#14183a",
  sky2: "#222a58",
  stoneLight: "#e8b66b",
  stoneDark: "#d09550",
  dark: "#4a3220",
  dome: "#f2c97a",
  base: "#c98e4a",
  ground: "#2a2236",
  wall: "#4a3a48",
  groundMarks: "#3a3048",
}

export const TEMPLE_PALETTES: Record<TimeBand, TemplePalette> = {
  morning: MORNING,
  day: DAY,
  evening: EVENING,
  night: NIGHT,
}

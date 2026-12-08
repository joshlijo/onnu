import type { TimeBand } from "../time-band"

/** The colours of one band (p5.js MTD, MTN; p5b.js MTM, MTE). */
export type MetroPalette = {
  /** Whether the skyline's windows and the deck lamps are lit. */
  lit: boolean
  /** How many windows a lit building shows, 1 being a full night. */
  litFraction: number
  sun: { x: number; y: number; r: number; halo: string; fill: string }
  cloud: string
  sky: string
  sky2: string
  far: string
  near: string
  track: string
  pillar: string
  road: string
  train: string
  stripe: string
  window: string
  litWindow: string
  hedgeFar: string
  hedgeNear: string
  flowerA: string
  flowerB: string
}

const MORNING_PALETTE: MetroPalette = {
  lit: false,
  litFraction: 1,
  sun: { x: 300, y: 420, r: 44, halo: "#fff0c4", fill: "#fff8e0" },
  cloud: "#fff6ee",
  sky: "#f4d6c2",
  sky2: "#f8e6d2",
  far: "#d4bcc0",
  near: "#b4a2b0",
  track: "#8a8294",
  pillar: "#a59cae",
  road: "#7a7684",
  train: "#7a3b95",
  stripe: "#d8d0e4",
  window: "#cfe0f0",
  litWindow: "#cfe0f0",
  hedgeFar: "#6fa06a",
  hedgeNear: "#5f8f5a",
  flowerA: "#e89ab0",
  flowerB: "#f2c84a",
}

const DAY_PALETTE: MetroPalette = {
  ...MORNING_PALETTE,
  sun: { x: 1350, y: 110, r: 40, halo: "#fff", fill: "#fff" },
  cloud: "#fff",
  sky: "#bcdcf0",
  sky2: "#eaf4f6",
  far: "#c4d2e0",
  near: "#aebccc",
  track: "#7a7488",
  pillar: "#98a0ae",
  road: "#8a8694",
  stripe: "#e4dcf0",
  window: "#d8ecf8",
  hedgeFar: "#5fb06a",
  hedgeNear: "#4a9a56",
  flowerA: "#e87aa8",
}

const EVENING_PALETTE: MetroPalette = {
  ...MORNING_PALETTE,
  lit: true,
  litFraction: 0.35,
  sun: { x: 300, y: 455, r: 70, halo: "#ffcf8a", fill: "#ffb356" },
  cloud: "#f2b0a0",
  sky: "#8a6aa8",
  sky2: "#f4a878",
  far: "#a8708a",
  near: "#7a5078",
  track: "#5a4668",
  pillar: "#6a5278",
  road: "#5a4a60",
  train: "#8a3ba8",
  stripe: "#f4d8c8",
  window: "#ffe3a0",
  litWindow: "#ffd36b",
  hedgeFar: "#4a6a5a",
  hedgeNear: "#385248",
  flowerA: "#f0a0b8",
}

const NIGHT_PALETTE: MetroPalette = {
  ...MORNING_PALETTE,
  lit: true,
  cloud: "#fff6ee",
  sky: "#1a1740",
  sky2: "#3b2f70",
  far: "#2e2458",
  near: "#241c48",
  track: "#3a3260",
  pillar: "#2b2350",
  road: "#1c1a30",
  train: "#5b2a78",
  stripe: "#9a88c0",
  window: "#ffe3a0",
  litWindow: "#ffd36b",
  hedgeFar: "#14222c",
  hedgeNear: "#0e1a24",
  flowerA: "#2b2458",
  flowerB: "#2b2458",
}

export const METRO_PALETTES: Record<TimeBand, MetroPalette> = {
  morning: MORNING_PALETTE,
  day: DAY_PALETTE,
  evening: EVENING_PALETTE,
  night: NIGHT_PALETTE,
}

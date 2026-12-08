import type { TimeBand } from "../time-band"

/** The colours of one band (p2.js THD, THN; p2b.js THM, THE). */
export type TeaPalette = {
  /** Whether the hut's window glows and the door stands dark. */
  lit: boolean
  /** How thick the drifting mist is, 0 for none. */
  mistOpacity: number
  sun: { x: number; y: number; r: number; halo: string; fill: string }
  cloud: string
  sky: string
  sky2: string
  /** The five ridges, far to near. */
  hills: readonly [string, string, string, string, string]
  row: string
  mist: string
  wall: string
  roof: string
  /** The door by day, the window's glow when lit. */
  win: string
  tree: string
}

const MORNING: TeaPalette = {
  lit: false,
  mistOpacity: 0.92,
  sun: { x: 1250, y: 330, r: 64, halo: "#ffc8a8", fill: "#ffe0b0" },
  cloud: "#fff",
  sky: "#d6dcea",
  sky2: "#f4dcd2",
  hills: ["#b7d2c6", "#9cc2b0", "#7fb097", "#5f9a7c", "#3f8264"],
  row: "#9fd1ae",
  mist: "#fff",
  wall: "#e7d3b0",
  roof: "#b4503c",
  win: "#6b4a2e",
  tree: "#2f5a45",
}

const DAY: TeaPalette = {
  ...MORNING,
  mistOpacity: 0,
  sun: { x: 1400, y: 120, r: 44, halo: "#fff", fill: "#fff" },
  sky: "#8ccbea",
  sky2: "#cfeaf2",
  hills: ["#9ccfae", "#7cc296", "#5cb080", "#3f9c66", "#25844f"],
  row: "#b0e4b4",
  wall: "#f0e0c0",
  roof: "#c4503a",
  tree: "#2f6a48",
}

const EVENING: TeaPalette = {
  ...MORNING,
  lit: true,
  mistOpacity: 0.35,
  sun: { x: 1250, y: 445, r: 70, halo: "#ffcf8a", fill: "#ffb356" },
  cloud: "#f2b0a0",
  sky: "#8a6aa0",
  sky2: "#f0a878",
  hills: ["#c9a0a8", "#ad8590", "#8a6a7c", "#664f6a", "#403c5c"],
  row: "#d0a878",
  mist: "#f6c8a0",
  wall: "#e0b890",
  roof: "#a04a3a",
  win: "#ffcf6b",
  tree: "#2a2a44",
}

const NIGHT: TeaPalette = {
  ...MORNING,
  lit: true,
  mistOpacity: 0.16,
  sun: { x: 0, y: 0, r: 0, halo: "#fff", fill: "#fffbea" },
  cloud: "#fff",
  sky: "#0d1634",
  sky2: "#1d2f5c",
  hills: ["#223564", "#1b2c58", "#152349", "#101c3c", "#0b152e"],
  row: "#2f4f7a",
  mist: "#9fb8e8",
  wall: "#2a2f4a",
  roof: "#1a2038",
  win: "#ffcf6b",
  tree: "#0a1226",
}

export const TEA_PALETTES: Record<TimeBand, TeaPalette> = {
  morning: MORNING,
  day: DAY,
  evening: EVENING,
  night: NIGHT,
}

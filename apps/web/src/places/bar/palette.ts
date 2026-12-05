// The bar's colours (bar-parts.js BAR): brick, octagon tiles, the backlit bar, marble, iron.
export const BAR = {
  wall: "#3e2620",
  ceil: "#24160f",
  wood: "#5a3420",
  woodLt: "#8a5432",
  woodDk: "#33190f",
  glow: "#f6c46c",
  glow2: "#ffe2a4",
  brick: "#9a4430",
  brickLt: "#b85e40",
  mortar: "#6a2c20",
  marble: "#eee8e0",
  marbleSh: "#c9c0b8",
  vein: "#b4aca6",
  iron: "#1c1819",
  tile: "#e2d6c2",
  tileDk: "#1e1a1a",
  grout: "#b4a690",
  yellow: "#f2c230",
} as const

export const SKINS = ["#8a5a3c", "#a8704a", "#6e4630", "#c08a60", "#7a4e34"] as const
export const SHIRTS = [
  "#2f6a9a",
  "#c0392b",
  "#e8c46a",
  "#2f8a5a",
  "#ece6da",
  "#8e3a8a",
  "#3a3a46",
  "#d87a4a",
  "#5a8ab0",
  "#b8466a",
  "#46505a",
  "#e0a020",
] as const
export const SHELF = [
  "#6a3a1a",
  "#2f5a3a",
  "#c8963a",
  "#8a2a2a",
  "#d8d4c0",
  "#4a3a5a",
  "#b06a2a",
  "#3a2a1a",
  "#7a8a3a",
] as const

/** The item at a 0..1 draw, as the mockups' `list[Math.floor(r() * list.length)]`. */
export function pick(list: readonly string[], draw: number): string {
  return list[Math.floor(draw * list.length)] ?? ""
}

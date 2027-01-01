import { isWild, type Card, type Colour } from "@onnu/rules"
import { WORDS } from "../content/words"

export const COLOUR_NAME: Record<Colour, string> = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
}

// The card names are rule identifiers already (D51), so they stay on the cards.
export const POWER_NAME: Record<Exclude<Card["kind"], "number">, string> = {
  poda: "Poda",
  thirumbu: "Thirumbu",
  konjo: "Konjo",
  kovam: "Kovam",
  "rainbow-da": "Rainbow da",
  neraiya: "Neraiya",
  "addi-venuma": "Addi venuma",
  unmaiya: WORDS.unmaiyaName,
  swap: WORDS.swapName,
}

// "Red 5", "Blue Poda", "Neraiya".
export function cardLabel(card: Card): string {
  if (card.kind === "number") return `${COLOUR_NAME[card.colour]} ${String(card.value)}`
  if (isWild(card)) return POWER_NAME[card.kind]
  return `${COLOUR_NAME[card.colour]} ${POWER_NAME[card.kind]}`
}

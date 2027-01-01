import { COLOURS } from "./constants"

export type Colour = (typeof COLOURS)[number]
export type CardId = string

export type NumberCard = { id: CardId; kind: "number"; colour: Colour; value: number }

export type ColouredPowerKind = "poda" | "thirumbu" | "konjo"
export type ColouredPowerCard = { id: CardId; kind: ColouredPowerKind; colour: Colour }

export type WildKind = "rainbow-da" | "neraiya" | "addi-venuma" | "kovam" | "unmaiya" | "swap"
export type WildCard = { id: CardId; kind: WildKind }

export type Card = NumberCard | ColouredPowerCard | WildCard

export function isWild(card: Card): card is WildCard {
  return !("colour" in card)
}

export function isColour(value: unknown): value is Colour {
  return COLOURS.some((colour) => colour === value)
}

// D11: the host's room toggles.
export type RoomRules = { stacking: boolean; catchPenalty: 2 | 4; signatureCards: boolean }

export const DEFAULT_ROOM_RULES: RoomRules = {
  stacking: true,
  catchPenalty: 4,
  signatureCards: true,
}

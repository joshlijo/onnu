import { isWild, type Card, type Colour, type WildKind } from "@onnu/rules"

// D56: red, yellow, green, blue, then wilds.
const COLOUR_ORDER: Record<Colour, number> = { red: 0, yellow: 1, green: 2, blue: 3 }
const WILD_GROUP = 4

// Within a colour, numbers (0-9) come first, then the power cards in this order.
const NUMBER_SLOTS = 10
const POWER_ORDER: Record<"poda" | "thirumbu" | "konjo" | "kovam", number> = {
  poda: NUMBER_SLOTS,
  thirumbu: NUMBER_SLOTS + 1,
  konjo: NUMBER_SLOTS + 2,
  kovam: NUMBER_SLOTS + 3,
}
const WILD_ORDER: Record<WildKind, number> = {
  "rainbow-da": 0,
  neraiya: 1,
  "addi-venuma": 2,
  unmaiya: 3,
}

function sortKey(card: Card): [group: number, rank: number] {
  if (isWild(card)) return [WILD_GROUP, WILD_ORDER[card.kind]]
  const rank = card.kind === "number" ? card.value : POWER_ORDER[card.kind]
  return [COLOUR_ORDER[card.colour], rank]
}

// A new array; toSorted is stable, so equal cards keep their input order.
export function sortHand(hand: Card[]): Card[] {
  return hand.toSorted((left, right) => {
    const [leftGroup, leftRank] = sortKey(left)
    const [rightGroup, rightRank] = sortKey(right)
    return leftGroup - rightGroup || leftRank - rightRank
  })
}

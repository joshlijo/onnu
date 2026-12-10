import { COLOURS } from "./constants"
import { isRecord } from "./json-shape"

// D210: before A49 there was one Kovam per colour. Each reads as one of the four wild ones.
function upgradeCard(card: unknown): unknown {
  if (!isRecord(card) || card.kind !== "kovam") return card
  const copy = COLOURS.findIndex((colour) => card.id === `${colour}-kovam-1`)
  return copy === -1 ? card : { id: `kovam-${String(copy + 1)}`, kind: "kovam" }
}

function upgradeCards(cards: unknown): unknown {
  return Array.isArray(cards) ? cards.map(upgradeCard) : cards
}

function upgradePlayer(player: unknown): unknown {
  return isRecord(player) ? { ...player, hand: upgradeCards(player.hand) } : player
}

// Brings a game saved by an older build to today's shape. Anything else passes through
// unchanged, for the parser to refuse.
export function upgradeSaved(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { players, drawPile, discardPile } = saved
  return {
    // D159: a game saved before the Neraiya flag existed has no such key; it reads as null.
    neraiyaBluff: null,
    // D210: and one saved before A49 has no waiting take and no notices.
    take: null,
    notices: [],
    ...saved,
    players: Array.isArray(players) ? players.map(upgradePlayer) : players,
    drawPile: upgradeCards(drawPile),
    discardPile: upgradeCards(discardPile),
  }
}

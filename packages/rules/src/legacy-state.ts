import { COLOURS } from "./constants"
import { isRecord } from "./json-shape"
import { emptyTallies } from "./tally"

// D210: before A49 there was one Kovam per colour. Each reads as one of the four wild ones.
function upgradeId(id: unknown): unknown {
  const copy = COLOURS.findIndex((colour) => id === `${colour}-kovam-1`)
  return copy === -1 ? id : `kovam-${String(copy + 1)}`
}

function upgradeCard(card: unknown): unknown {
  if (!isRecord(card) || card.kind !== "kovam") return card
  const id = upgradeId(card.id)
  return id === card.id ? card : { id, kind: "kovam" }
}

function upgradeCards(cards: unknown): unknown {
  return Array.isArray(cards) ? cards.map(upgradeCard) : cards
}

function upgradePlayer(player: unknown): unknown {
  return isRecord(player) ? { ...player, hand: upgradeCards(player.hand) } : player
}

// The ids the saved seats claim; a bad seat is left for the parser to refuse.
function savedIds(players: unknown): string[] {
  if (!Array.isArray(players)) return []
  return players.flatMap((player) =>
    isRecord(player) && typeof player.id === "string" ? [player.id] : []
  )
}

// Brings a game saved by an older build to today's shape. Anything else passes through
// unchanged, for the parser to refuse.
export function upgradeSaved(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { players, drawPile, discardPile, drawnCardId } = saved
  return {
    // D159: a game saved before the Neraiya flag existed has no such key; it reads as null.
    neraiyaBluff: null,
    // D210: and one saved before A49 has no waiting take and no notices.
    take: null,
    notices: [],
    // D214: and one saved before A50 has counted nothing yet.
    tallies: emptyTallies(savedIds(players)),
    ...saved,
    players: Array.isArray(players) ? players.map(upgradePlayer) : players,
    drawPile: upgradeCards(drawPile),
    discardPile: upgradeCards(discardPile),
    drawnCardId: upgradeId(drawnCardId),
  }
}

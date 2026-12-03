import type { Card, PlayerId } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"

// D100: where a card flies from or to. Each place marks itself with data-anchor.
export type Anchor =
  { kind: "seat"; playerId: PlayerId } | { kind: "hand" } | { kind: "deck" } | { kind: "pile" }

// `card: null` is a back.
export type Flight = { from: Anchor; to: Anchor; card: Card | null; count: number }

export const FLIGHT_MS = 450
export const FLIGHT_STAGGER_MS = 60
// Half of a card's turn-over: the back narrows to nothing, then the face widens again.
export const TURN_OVER_MS = 100

// D116: when the index-th drawn card has landed and turned over, so its slot may show it.
export function arrivalMs(index: number): number {
  return index * FLIGHT_STAGGER_MS + FLIGHT_MS + 2 * TURN_OVER_MS
}

export function cardSelector(cardId: string): string {
  return `[data-card-id="${cardId}"]`
}

export function anchorName(anchor: Anchor): string {
  return anchor.kind === "seat" ? `seat:${anchor.playerId}` : anchor.kind
}

export function anchorSelector(anchor: Anchor): string {
  return `[data-anchor="${anchorName(anchor)}"]`
}

// A seat of mine is my hand; anyone else (or a spectator's view of anyone) is their box.
function seatAnchor(playerId: PlayerId, viewer: PlayerId | null): Anchor {
  return playerId === viewer ? { kind: "hand" } : { kind: "seat", playerId }
}

function drawFlight(to: PlayerId, count: number, viewer: PlayerId | null): Flight[] {
  return [{ from: { kind: "deck" }, to: seatAnchor(to, viewer), card: null, count }]
}

// What flies for a live frame. A resync has no event, so nothing flies.
export function flightsFor(event: GameEvent | null, viewer: PlayerId | null): Flight[] {
  if (event === null) return []
  switch (event.kind) {
    case "played":
      return [
        { from: seatAnchor(event.by, viewer), to: { kind: "pile" }, card: event.card, count: 1 },
      ]
    case "drew":
    case "took-stack":
      return drawFlight(event.by, event.count, viewer)
    case "caught":
      return drawFlight(event.target, event.count, viewer)
    case "dealt":
    case "passed":
    case "called-onnu":
      return []
  }
}

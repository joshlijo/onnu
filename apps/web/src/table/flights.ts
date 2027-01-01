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

// D120: the pace of two or more cards arriving together, in ms. Claude's numbers, tuned by eye.
export const GROUP_FLY_MS = 350
export const GROUP_TURN_MS = 150
const GROUP_HOLD_MS = 400
export const GROUP_SLIDE_MS = 250
const GROUP_GAP_MAX_MS = 175
// The gaps between cards add at most this much at the fly-in, and again at the slide.
const GROUP_GAP_BUDGET_MS = 175
export const ROW_SCALE = 1.5
export const ROW_MARGIN_PX = 16

export function gapMs(count: number): number {
  return count < 2 ? 0 : Math.min(GROUP_GAP_MAX_MS, GROUP_GAP_BUDGET_MS / (count - 1))
}

type GroupTimes = { flyAt: number; turnAt: number; slideAt: number; landedAt: number }

// D120: when card `index` of `count` leaves the deck, turns over, leaves the row and lands.
export function groupTimes(index: number, count: number): GroupTimes {
  const gap = gapMs(count)
  const turnAt = (count - 1) * gap + GROUP_FLY_MS
  const slideAt = turnAt + GROUP_TURN_MS + GROUP_HOLD_MS + index * gap
  return { flyAt: index * gap, turnAt, slideAt, landedAt: slideAt + GROUP_SLIDE_MS }
}

// D116, D120: when the index-th of `count` new cards has landed, so its slot may show it.
export function arrivalMs(index: number, count: number): number {
  if (count >= 2) return groupTimes(index, count).landedAt
  return index * FLIGHT_STAGGER_MS + FLIGHT_MS + 2 * TURN_OVER_MS
}

// D119: two or more of my own cards from one draw arrive as a group. If the faces and the flight
// disagree about how many, there is no safe row, so each back flies to its own slot as before.
export function isGroupDraw(flight: Flight, faces: readonly Card[]): boolean {
  return (
    flight.to.kind === "hand" &&
    flight.card === null &&
    faces.length >= 2 &&
    faces.length === flight.count
  )
}

// D285: a back-out curve. A played card overshoots a little, then settles, as a small bounce.
export const PILE_LANDING_EASE = [0.34, 1.18, 0.64, 1] as const

// D285: a flying card is laid out at the pile card's size, so it lands at full sharpness and the
// right size. This is how far it is shrunk to match the card it leaves. 1 when there is nothing
// to measure: a winning hand is empty, or there is no layout yet.
export function startScale(sourceWidth: number | null, pileWidth: number): number {
  if (sourceWidth === null || sourceWidth <= 0 || pileWidth <= 0) return 1
  return sourceWidth / pileWidth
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

// D225: a Kovam's throw goes to the next seat, so the thrower is the one before the taker. The
// direction cannot change in between: the taker has to take first.
export function throwerOf(
  taker: PlayerId,
  players: readonly { id: PlayerId }[],
  direction: 1 | -1
): PlayerId | null {
  const seat = players.findIndex((player) => player.id === taker)
  return players[(seat - direction + players.length) % players.length]?.id ?? null
}

// What flies for a live frame. A resync has no event, so nothing flies.
export function flightsFor(
  event: GameEvent | null,
  viewer: PlayerId | null,
  thrower: PlayerId | null = null
): Flight[] {
  if (event === null) return []
  switch (event.kind) {
    case "played":
      return [
        { from: seatAnchor(event.by, viewer), to: { kind: "pile" }, card: event.card, count: 1 },
      ]
    case "drew":
    case "took-stack":
      return drawFlight(event.by, event.count, viewer)
    case "took": {
      const drawn = drawFlight(event.by, event.count, viewer)
      if (event.reason !== "kovam" || thrower === null) return drawn
      return drawn.map((flight) => ({ ...flight, from: seatAnchor(thrower, viewer) }))
    }
    case "caught":
      return drawFlight(event.target, event.count, viewer)
    case "challenged":
      return [
        { from: seatAnchor(event.by, viewer), to: { kind: "pile" }, card: event.card, count: 1 },
        ...(event.count === 0
          ? []
          : drawFlight(event.bluff ? event.target : event.by, event.count, viewer)),
      ]
    // D274: the card lands on the pile while the two hands cross. Each bundle is as big as the
    // hand it carries, which is the new hand of whoever it flies to.
    case "swapped": {
      const mover = seatAnchor(event.by, viewer)
      const target = seatAnchor(event.target, viewer)
      return [
        { from: mover, to: { kind: "pile" }, card: event.card, count: 1 },
        { from: mover, to: target, card: null, count: event.targetCount },
        { from: target, to: mover, card: null, count: event.byCount },
      ]
    }
    case "dealt":
    case "passed":
    case "called-onnu":
      return []
  }
}

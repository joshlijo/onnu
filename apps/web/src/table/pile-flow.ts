import type { Card } from "@onnu/rules"
import type { Flight } from "./flights"
import { MAX_UNDER_CARDS } from "./pile-memory"

// D100, D286: what the pile shows, and which played cards are still in the air. Pure, so the
// order of overlapping moves can be tested without a screen.

// `key` is the seq of the frame that brought the card, so it is unique for each play.
export type PileCard = { key: number; card: Card }
export type PileFlight = PileCard & { flight: Flight }

export type PileFlow = {
  game: number
  seq: number
  // The id of the last top card sent, which may still be in the air.
  newest: string
  top: PileCard
  // Newest last. Only tops this screen was sent (D29).
  under: readonly PileCard[]
  // Oldest first.
  flying: readonly PileFlight[]
}

export type PileFrame = {
  game: number
  seq: number
  topCard: Card
  // The played card's flight to the pile, or null when nothing flies there.
  flight: Flight | null
  hasEvent: boolean
}

export function startPile({ game, seq, topCard }: PileFrame): PileFlow {
  return {
    game,
    seq,
    newest: topCard.id,
    top: { key: seq, card: topCard },
    under: [],
    flying: [],
  }
}

function cover(flow: PileFlow, next: PileCard): PileFlow {
  return { ...flow, top: next, under: [...flow.under, flow.top].slice(-MAX_UNDER_CARDS) }
}

/** Lands the card with this key and every older one, so the pile never goes out of order. */
export function landPile(flow: PileFlow, key: number): PileFlow {
  const landing = flow.flying.filter((entry) => entry.key <= key)
  if (landing.length === 0) return flow
  const landed = landing.reduce((pile, entry) => cover(pile, entry), flow)
  return { ...landed, flying: flow.flying.filter((entry) => entry.key > key) }
}

export function settlePile(flow: PileFlow): PileFlow {
  return landPile(flow, Infinity)
}

/** The pile after a frame. The same object comes back when the frame changes nothing. */
export function nextPile(flow: PileFlow, frame: PileFrame): PileFlow {
  const { game, seq, topCard, flight, hasEvent } = frame
  if (game !== flow.game) return startPile(frame)
  const repeated = seq === flow.seq
  if (repeated && hasEvent) return flow
  const newest = topCard.id
  if (flight !== null) {
    const entry: PileFlight = { key: seq, card: topCard, flight }
    return { ...flow, seq, newest, flying: [...flow.flying, entry] }
  }
  if (newest !== flow.newest) {
    return { ...cover(settlePile(flow), { key: seq, card: topCard }), seq, newest }
  }
  // A frame with no event that repeats the seq is a resync. A new seq with the same top is a
  // draw, a pass or a read notice (D198), and leaves a card in the air.
  return repeated ? settlePile(flow) : { ...flow, seq }
}

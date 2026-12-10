import {
  DEFAULT_ROOM_RULES,
  type Card,
  type CardId,
  type Colour,
  type RoomRules,
} from "../src/cards"
import { buildDeck } from "../src/deck"
import type { GameState, OnnuWindow, PlayerId, StackState } from "../src/state"
import { emptyTallies } from "../src/tally"

export type StateSpec = {
  hands: Record<PlayerId, CardId[]> // seat order is key order
  top: CardId
  activeColour?: Colour // required when `top` is a wild
  drawPile?: CardId[] // bottom to top; when left out, every unplaced card in deck order
  turn?: PlayerId
  direction?: 1 | -1
  stack?: StackState
  silenced?: PlayerId
  drawnCardId?: CardId
  onnu?: OnnuWindow
  emptyDraws?: number
  neraiyaBluff?: boolean // D152: set when a fresh Neraiya faces the turn player
  rules?: Partial<RoomRules>
}

// Builds a full-deck state by card id. Unplaced cards go under the top card when a
// draw pile is given. Throws on a bad spec, because it is test code.
export function stateWith(spec: StateSpec): GameState {
  const rules: RoomRules = { ...DEFAULT_ROOM_RULES, ...spec.rules }
  const deck = buildDeck(rules)
  const placed = new Set<CardId>()
  const take = (id: CardId): Card => {
    const card = deck.find((candidate) => candidate.id === id)
    if (card === undefined) throw new Error(`unknown card id ${id}`)
    if (placed.has(id)) throw new Error(`card id ${id} used twice`)
    placed.add(id)
    return card
  }

  const players = Object.entries(spec.hands).map(([id, ids]) => ({ id, hand: ids.map(take) }))
  const top = take(spec.top)
  const given = spec.drawPile?.map(take)
  const unplaced = deck.filter((card) => !placed.has(card.id))
  const activeColour = spec.activeColour ?? ("colour" in top ? top.colour : undefined)
  if (activeColour === undefined) throw new Error("activeColour is required on a wild top card")
  const firstSeat = players[0]?.id
  if (firstSeat === undefined) throw new Error("a state needs at least one seat")

  return {
    rules,
    players,
    drawPile: given ?? unplaced,
    discardPile: given === undefined ? [top] : [...unplaced, top],
    activeColour,
    turn: spec.turn ?? firstSeat,
    direction: spec.direction ?? 1,
    stack: spec.stack ?? null,
    take: null,
    notices: [],
    tallies: emptyTallies(players.map((player) => player.id)),
    silenced: spec.silenced ?? null,
    drawnCardId: spec.drawnCardId ?? null,
    onnu: spec.onnu ?? null,
    emptyDraws: spec.emptyDraws ?? 0,
    neraiyaBluff: spec.neraiyaBluff ?? null,
    status: "playing",
    winner: null,
    endReason: null,
  }
}

export function allIds(state: GameState): CardId[] {
  return [
    ...state.players.flatMap((player) => player.hand),
    ...state.drawPile,
    ...state.discardPile,
    ...(state.take?.held ?? []),
  ].map((card) => card.id)
}

export function cardCount(state: GameState): number {
  return allIds(state).length
}

import { DEFAULT_ROOM_RULES, type Card, type Colour, type RoomRules } from "./cards"
import { HAND_SIZE, MAX_PLAYERS, MIN_PLAYERS } from "./constants"
import { buildDeck } from "./deck"
import type { CreateGameResult, SetupErrorCode } from "./errors"
import { shuffle, type Rng } from "./rng"
import type { GameState, PlayerId } from "./state"
import { emptyTallies } from "./tally"

// Who goes first is the server's call (the loser in a rematch, D15).
export type CreateGameInput = { playerIds: PlayerId[]; firstPlayerId: PlayerId; rules?: RoomRules }

function validate(input: CreateGameInput): SetupErrorCode | null {
  const count = input.playerIds.length
  if (count < MIN_PLAYERS || count > MAX_PLAYERS) return "invalid_player_count"
  if (new Set(input.playerIds).size !== count) return "duplicate_player"
  if (!input.playerIds.includes(input.firstPlayerId)) return "first_player_not_seated"
  return null
}

// D4: flip the top card; while it is not a number, put it back at a random place and flip again.
function flipStartCard(pile: Card[], rng: Rng): { card: Card; colour: Colour } {
  for (;;) {
    const card = pile.pop()
    // Unreachable for a built deck: at most 42 of its 76 or more number cards are dealt.
    if (card === undefined) throw new Error("the deck has no number card to start on")
    if (card.kind === "number") return { card, colour: card.colour }
    pile.splice(Math.floor(rng() * (pile.length + 1)), 0, card)
  }
}

// Deals from an already ordered deck; the end of the array is the top of the pile.
export function setupGame(orderedDeck: Card[], input: CreateGameInput, rng: Rng): CreateGameResult {
  const error = validate(input)
  if (error !== null) return { ok: false, error }

  const pile = [...orderedDeck]
  const players = input.playerIds.map((id) => ({ id, hand: new Array<Card>() }))
  for (let round = 0; round < HAND_SIZE; round += 1) {
    for (const player of players) {
      const card = pile.pop()
      if (card !== undefined) player.hand.push(card)
    }
  }
  const start = flipStartCard(pile, rng)

  const state: GameState = {
    // A copy, so changing one game's rules can never change the shared defaults.
    rules: { ...(input.rules ?? DEFAULT_ROOM_RULES) },
    players,
    drawPile: pile,
    discardPile: [start.card],
    activeColour: start.colour,
    turn: input.firstPlayerId,
    direction: 1,
    stack: null,
    take: null,
    notices: [],
    tallies: emptyTallies(input.playerIds),
    silenced: null,
    drawnCardId: null,
    onnu: null,
    emptyDraws: 0,
    neraiyaBluff: null,
    status: "playing",
    winner: null,
    endReason: null,
  }
  return { ok: true, state }
}

export function createGame(input: CreateGameInput, rng: Rng): CreateGameResult {
  const rules = input.rules ?? DEFAULT_ROOM_RULES
  return setupGame(shuffle(buildDeck(rules), rng), input, rng)
}

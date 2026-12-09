import { isColour, type Card } from "./cards"
import { MAX_PLAYERS, MIN_PLAYERS, NERAIYA_DRAW } from "./constants"
import { hasExactKeys, isNonNegativeInteger, isRecord } from "./json-shape"
import { cardChecker, parseCards, type CardChecker } from "./parse-card"
import { parseRoomRules } from "./parse-rules"
import type { EndReason, GameState, OnnuWindow, PlayerId, StackState } from "./state"

const STATE_KEYS: readonly string[] = [
  "rules",
  "players",
  "drawPile",
  "discardPile",
  "activeColour",
  "turn",
  "direction",
  "stack",
  "silenced",
  "drawnCardId",
  "onnu",
  "emptyDraws",
  "neraiyaBluff",
  "status",
  "winner",
  "endReason",
]
const PLAYER_KEYS: readonly string[] = ["id", "hand"]
const STACK_KEYS: readonly string[] = ["count", "from", "bounced"]
const ONNU_KEYS: readonly string[] = ["playerId", "called"]

// Marks a field that failed its check; null is a valid value for many fields.
const INVALID = Symbol("invalid")
type Parsed<T> = T | typeof INVALID

type Seat = { id: PlayerId; hand: Card[] }

function parsePlayers(input: unknown, checker: CardChecker): Seat[] | null {
  if (!Array.isArray(input) || input.length < MIN_PLAYERS || input.length > MAX_PLAYERS) {
    return null
  }
  const players: Seat[] = []
  for (const item of input) {
    if (!isRecord(item) || !hasExactKeys(item, PLAYER_KEYS) || typeof item.id !== "string") {
      return null
    }
    const hand = parseCards(item.hand, checker)
    if (hand === null) return null
    players.push({ id: item.id, hand })
  }
  return new Set(players.map((player) => player.id)).size === players.length ? players : null
}

function seated(value: unknown, seats: readonly PlayerId[]): Parsed<PlayerId> {
  return typeof value === "string" && seats.includes(value) ? value : INVALID
}

function seatedOrNull(value: unknown, seats: readonly PlayerId[]): Parsed<PlayerId | null> {
  return value === null ? null : seated(value, seats)
}

function parseStack(input: unknown, seats: readonly PlayerId[]): Parsed<StackState | null> {
  if (input === null) return null
  if (!isRecord(input) || !hasExactKeys(input, STACK_KEYS)) return INVALID
  const from = seated(input.from, seats)
  const { count, bounced } = input
  if (from === INVALID || !isNonNegativeInteger(count) || typeof bounced !== "boolean") {
    return INVALID
  }
  return { count, from, bounced }
}

function parseOnnu(input: unknown, seats: readonly PlayerId[]): Parsed<OnnuWindow | null> {
  if (input === null) return null
  if (!isRecord(input) || !hasExactKeys(input, ONNU_KEYS)) return INVALID
  const playerId = seated(input.playerId, seats)
  if (playerId === INVALID || typeof input.called !== "boolean") return INVALID
  return { playerId, called: input.called }
}

function parseDirection(input: unknown): Parsed<1 | -1> {
  if (input === 1 || input === -1) return input
  return INVALID
}

function parseStatus(input: unknown): Parsed<GameState["status"]> {
  if (input === "playing" || input === "finished") return input
  return INVALID
}

function parseEndReason(input: unknown): Parsed<EndReason | null> {
  if (
    input === null ||
    input === "won" ||
    input === "dead" ||
    input === "expired" ||
    input === "ended"
  )
    return input
  return INVALID
}

// D152: the stored answer exists only while a fresh Neraiya (4, not bounced) faces the turn.
function backsNeraiyaFlag(stack: StackState | null, top: Card | undefined): boolean {
  return stack !== null && !stack.bounced && stack.count === NERAIYA_DRAW && top?.kind === "neraiya"
}

// D42: every read from storage goes through here, so a bad row is refused, never cast.
export function parseGameState(saved: unknown): GameState | null {
  // D159: a game saved before the Neraiya flag existed has no such key; it reads as null.
  const input =
    isRecord(saved) && !("neraiyaBluff" in saved) ? { ...saved, neraiyaBluff: null } : saved
  if (!isRecord(input) || !hasExactKeys(input, STATE_KEYS)) return null
  const rules = parseRoomRules(input.rules)
  if (rules === null) return null
  const checker = cardChecker(rules)
  const players = parsePlayers(input.players, checker)
  const drawPile = parseCards(input.drawPile, checker)
  const discardPile = parseCards(input.discardPile, checker)
  if (players === null || drawPile === null || discardPile === null) return null

  const seats = players.map((player) => player.id)
  // Separate consts: an object literal would widen INVALID to symbol and lose the narrowing.
  const turn = seated(input.turn, seats)
  const direction = parseDirection(input.direction)
  const stack = parseStack(input.stack, seats)
  const silenced = seatedOrNull(input.silenced, seats)
  const onnu = parseOnnu(input.onnu, seats)
  const status = parseStatus(input.status)
  const winner = seatedOrNull(input.winner, seats)
  const endReason = parseEndReason(input.endReason)
  const { activeColour, drawnCardId, emptyDraws, neraiyaBluff } = input
  if (
    turn === INVALID ||
    direction === INVALID ||
    stack === INVALID ||
    silenced === INVALID ||
    onnu === INVALID ||
    status === INVALID ||
    winner === INVALID ||
    endReason === INVALID ||
    !isColour(activeColour) ||
    !(drawnCardId === null || typeof drawnCardId === "string") ||
    !isNonNegativeInteger(emptyDraws) ||
    !(neraiyaBluff === null || typeof neraiyaBluff === "boolean")
  ) {
    return null
  }
  if (neraiyaBluff !== null && !backsNeraiyaFlag(stack, discardPile.at(-1))) return null
  return {
    rules,
    players,
    drawPile,
    discardPile,
    activeColour,
    turn,
    direction,
    stack,
    silenced,
    drawnCardId,
    onnu,
    emptyDraws,
    neraiyaBluff,
    status,
    winner,
    endReason,
  }
}

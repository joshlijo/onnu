import type { Card, CardId } from "./cards"
import { KONJO_DRAW, NERAIYA_DRAW, SMACK_DRAW, UNMAIYA_EXTRA_DRAW } from "./constants"
import { drawCards } from "./draw-pile"
import { deliverTake, drawWithNotice } from "./forced-take"
import type { Rng } from "./rng"
import type { ForcedReason, GameState, PlayerId } from "./state"
import { applySwap } from "./swap"
import { noteStackDealt } from "./tally"
import { endTurn, seatAfter } from "./turn-order"

// What a play names beyond its card and colour: a Kovam's throw, a swap's target.
export type PlayExtras = { throwId?: CardId | undefined; swapWith?: PlayerId | undefined }

// D197: the turn moves to the target, who has to tap Take before anything else.
function forceTake(
  draft: GameState,
  target: PlayerId,
  reason: ForcedReason,
  count: number,
  keepsTurn: boolean
): void {
  endTurn(draft, target)
  draft.take = { playerId: target, reason, count, held: [], keepsTurn }
}

// D5, D11: a Konjo or Neraiya grows the stack, or with stacking off hits the next seat, who
// loses their turn.
function applyDrawCard(draft: GameState, playerId: PlayerId, reason: "konjo" | "neraiya"): void {
  const amount = reason === "konjo" ? KONJO_DRAW : NERAIYA_DRAW
  if (draft.rules.stacking) {
    draft.stack = { count: (draft.stack?.count ?? 0) + amount, from: playerId, bounced: false }
    endTurn(draft, seatAfter(draft, playerId, 1))
    return
  }
  noteStackDealt(draft, playerId, amount)
  forceTake(draft, seatAfter(draft, playerId, 1), reason, amount, false)
}

// D8, A1: facing a stack it bounces back to whoever sent it; otherwise the next seat takes 1
// and still has their turn.
function applyAddiVenuma(draft: GameState, playerId: PlayerId): void {
  if (draft.stack !== null) {
    const target = draft.stack.from
    draft.stack = { count: draft.stack.count, from: playerId, bounced: true }
    endTurn(draft, target)
    return
  }
  forceTake(draft, seatAfter(draft, playerId, 1), "addi-venuma", SMACK_DRAW, true)
}

// D153, D154: a caught bluff makes the Neraiya player draw the stack; an honest Neraiya makes the
// caller draw it and more. Either way the stack is gone and the seat after the caller plays.
function applyUnmaiya(draft: GameState, playerId: PlayerId, rng: Rng): void {
  const stack = draft.stack
  if (stack !== null) {
    if (draft.neraiyaBluff === true) {
      drawWithNotice(draft, stack.from, "bluff-caught", stack.count, rng)
    } else {
      drawWithNotice(draft, playerId, "honest-call", stack.count + UNMAIYA_EXTRA_DRAW, rng)
    }
  }
  draft.stack = null
  endTurn(draft, seatAfter(draft, playerId, 1))
}

// D9, D204, D205: the thrown card waits for the next player, who then has one turn of
// numbers only; endTurn clears the silence.
function applyKovam(draft: GameState, playerId: PlayerId, throwId: CardId | undefined): void {
  const next = seatAfter(draft, playerId, 1)
  const hand = draft.players.find((player) => player.id === playerId)?.hand ?? []
  const index = hand.findIndex((card) => card.id === throwId)
  endTurn(draft, next)
  if (index !== -1) {
    const held = hand.splice(index, 1)
    draft.take = { playerId: next, reason: "kovam", count: held.length, held, keepsTurn: true }
  }
  draft.silenced = next
}

function applyEffect(
  draft: GameState,
  playerId: PlayerId,
  card: Card,
  rng: Rng,
  extras: PlayExtras
): void {
  switch (card.kind) {
    case "poda":
      endTurn(draft, seatAfter(draft, playerId, 2))
      return
    case "thirumbu": {
      draft.direction = draft.direction === 1 ? -1 : 1
      // With two players a reverse hands the turn straight back, so it acts as Poda.
      const steps = draft.players.length === 2 ? 2 : 1
      endTurn(draft, seatAfter(draft, playerId, steps))
      return
    }
    case "konjo":
    case "neraiya":
      applyDrawCard(draft, playerId, card.kind)
      return
    case "addi-venuma":
      applyAddiVenuma(draft, playerId)
      return
    case "unmaiya":
      applyUnmaiya(draft, playerId, rng)
      return
    case "kovam":
      applyKovam(draft, playerId, extras.throwId)
      return
    case "swap":
      applySwap(draft, playerId, extras.swapWith)
      return
    default:
      endTurn(draft, seatAfter(draft, playerId, 1))
  }
}

// D10, D199, A3: a winning card still does its damage. Whatever it leaves to be taken goes
// into that player's hand at once, with no tap.
function finishGame(draft: GameState, playerId: PlayerId, rng: Rng): void {
  if (draft.stack !== null) {
    drawCards(draft, draft.turn, draft.stack.count, rng)
    noteStackDealt(draft, draft.stack.from, draft.stack.count)
    draft.stack = null
  }
  deliverTake(draft, rng)
  // D199: nothing is left to read once the game is won.
  draft.notices = []
  draft.silenced = null
  draft.drawnCardId = null
  draft.status = "finished"
  draft.winner = playerId
  draft.endReason = "won"
}

// Mutates the draft after `card` has gone on the discard pile.
export function applyCardEffect(
  draft: GameState,
  playerId: PlayerId,
  card: Card,
  rng: Rng,
  extras: PlayExtras = {}
): void {
  // D154: calling an honest Neraiya a lie can never win the game.
  const honestCall = card.kind === "unmaiya" && draft.neraiyaBluff === false
  applyEffect(draft, playerId, card, rng, extras)
  const cardsLeft = draft.players.find((player) => player.id === playerId)?.hand.length
  if (cardsLeft === 0 && !honestCall) finishGame(draft, playerId, rng)
  else if (cardsLeft === 1) draft.onnu = { playerId, called: false }
}

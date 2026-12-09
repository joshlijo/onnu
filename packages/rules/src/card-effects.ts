import type { Card } from "./cards"
import { KONJO_DRAW, NERAIYA_DRAW, SMACK_DRAW, UNMAIYA_EXTRA_DRAW } from "./constants"
import { drawCards } from "./draw-pile"
import type { Rng } from "./rng"
import type { GameState, PlayerId } from "./state"
import { endTurn, seatAfter } from "./turn-order"

// D5, D11: a Konjo or Neraiya grows the stack, or with stacking off hits the next seat at once.
function applyDrawCard(draft: GameState, playerId: PlayerId, amount: number, rng: Rng): void {
  if (draft.rules.stacking) {
    draft.stack = { count: (draft.stack?.count ?? 0) + amount, from: playerId, bounced: false }
    endTurn(draft, seatAfter(draft, playerId, 1))
    return
  }
  drawCards(draft, seatAfter(draft, playerId, 1), amount, rng)
  endTurn(draft, seatAfter(draft, playerId, 2))
}

// D8, A1: facing a stack it bounces back to whoever sent it; otherwise the next seat draws 1
// and still takes their turn.
function applyAddiVenuma(draft: GameState, playerId: PlayerId, rng: Rng): void {
  if (draft.stack !== null) {
    const target = draft.stack.from
    draft.stack = { count: draft.stack.count, from: playerId, bounced: true }
    endTurn(draft, target)
    return
  }
  const next = seatAfter(draft, playerId, 1)
  drawCards(draft, next, SMACK_DRAW, rng)
  endTurn(draft, next)
}

// D153, D154: a caught bluff makes the Neraiya player draw the stack; an honest Neraiya makes the
// caller draw it and more. Either way the stack is gone and the seat after the caller plays.
function applyUnmaiya(draft: GameState, playerId: PlayerId, rng: Rng): void {
  const stack = draft.stack
  if (stack !== null) {
    if (draft.neraiyaBluff === true) drawCards(draft, stack.from, stack.count, rng)
    else drawCards(draft, playerId, stack.count + UNMAIYA_EXTRA_DRAW, rng)
  }
  draft.stack = null
  endTurn(draft, seatAfter(draft, playerId, 1))
}

function applyEffect(draft: GameState, playerId: PlayerId, card: Card, rng: Rng): void {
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
      applyDrawCard(draft, playerId, KONJO_DRAW, rng)
      return
    case "neraiya":
      applyDrawCard(draft, playerId, NERAIYA_DRAW, rng)
      return
    case "addi-venuma":
      applyAddiVenuma(draft, playerId, rng)
      return
    case "unmaiya":
      applyUnmaiya(draft, playerId, rng)
      return
    case "kovam": {
      // D9: the silence lasts for the next player's one turn; endTurn clears it.
      const next = seatAfter(draft, playerId, 1)
      endTurn(draft, next)
      draft.silenced = next
      return
    }
    default:
      endTurn(draft, seatAfter(draft, playerId, 1))
  }
}

// D10, A3: a winning card still does its damage. Any stack it leaves is drawn at once by
// the player it now faces.
function finishGame(draft: GameState, playerId: PlayerId, rng: Rng): void {
  if (draft.stack !== null) {
    drawCards(draft, draft.turn, draft.stack.count, rng)
    draft.stack = null
  }
  draft.silenced = null
  draft.drawnCardId = null
  draft.status = "finished"
  draft.winner = playerId
  draft.endReason = "won"
}

// Mutates the draft after `card` has gone on the discard pile.
export function applyCardEffect(draft: GameState, playerId: PlayerId, card: Card, rng: Rng): void {
  // D154: calling an honest Neraiya a lie can never win the game.
  const honestCall = card.kind === "unmaiya" && draft.neraiyaBluff === false
  applyEffect(draft, playerId, card, rng)
  const cardsLeft = draft.players.find((player) => player.id === playerId)?.hand.length
  if (cardsLeft === 0 && !honestCall) finishGame(draft, playerId, rng)
  else if (cardsLeft === 1) draft.onnu = { playerId, called: false }
}

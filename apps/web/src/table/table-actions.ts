import type { Card, PlayerId, PlayerView } from "@onnu/rules"
import { soleSwapTarget } from "./play-steps"

const ARMABLE_HAND_SIZE = 2

export type TableActions = {
  myTurn: boolean
  canDraw: boolean
  canPass: boolean
  canTakeStack: boolean
  canTake: boolean
  canArmCall: boolean
  showCallLastCard: boolean
  showCatch: boolean
}

function holdsOneCard(view: PlayerView, playerId: PlayerId | null): boolean {
  return view.players.some((player) => player.id === playerId && player.cardCount === 1)
}

// D273: with two players there is no list to hold the toggle, so the action bar offers it when a
// swap I can play would leave me on their one card.
function canSwapIntoOneCard(view: PlayerView): boolean {
  return view.hand.some(
    (card) =>
      view.playableCardIds.includes(card.id) && holdsOneCard(view, soleSwapTarget(card, view))
  )
}

// D118, D273: an armed call goes out only with a play that can leave me on one card. Sent with any
// other, the rules would refuse the whole play.
export function armedCallRides(card: Card, view: PlayerView): boolean {
  if (card.kind === "swap") return holdsOneCard(view, soleSwapTarget(card, view))
  return view.hand.length === ARMABLE_HAND_SIZE
}

// D1, D5, D7: which controls the view allows. The server still judges every move.
export function tableActions(view: PlayerView): TableActions {
  const myTurn = view.status === "playing" && view.turn === view.me
  const { onnu } = view
  const canTake = myTurn && view.take?.playerId === view.me
  return {
    myTurn,
    canDraw: myTurn && !canTake && view.stack === null && view.drawnCardId === null,
    canPass: myTurn && view.drawnCardId !== null,
    canTakeStack: myTurn && view.stack !== null,
    canTake,
    // D118: the Onnu! toggle shows while I hold exactly two cards on my turn and can play one.
    // D273: and with two players, when a swap can take their one card.
    canArmCall:
      myTurn &&
      ((view.hand.length === ARMABLE_HAND_SIZE && view.playableCardIds.length > 0) ||
        canSwapIntoOneCard(view)),
    showCallLastCard: onnu !== null && onnu.playerId === view.me && !onnu.called,
    showCatch: onnu !== null && onnu.playerId !== view.me && !onnu.called,
  }
}

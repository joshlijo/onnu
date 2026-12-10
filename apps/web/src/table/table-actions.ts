import type { PlayerView } from "@onnu/rules"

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
    canArmCall: myTurn && view.hand.length === ARMABLE_HAND_SIZE && view.playableCardIds.length > 0,
    showCallLastCard: onnu !== null && onnu.playerId === view.me && !onnu.called,
    showCatch: onnu !== null && onnu.playerId !== view.me && !onnu.called,
  }
}

import type { PlayerView } from "@onnu/rules"

export type TableActions = {
  myTurn: boolean
  canDraw: boolean
  canPass: boolean
  canTakeStack: boolean
  showCallLastCard: boolean
  showCatch: boolean
}

// D1, D5, D7: which controls the view allows. The server still judges every move.
export function tableActions(view: PlayerView): TableActions {
  const myTurn = view.status === "playing" && view.turn === view.me
  const { onnu } = view
  return {
    myTurn,
    canDraw: myTurn && view.stack === null && view.drawnCardId === null,
    canPass: myTurn && view.drawnCardId !== null,
    canTakeStack: myTurn && view.stack !== null,
    showCallLastCard: onnu !== null && onnu.playerId === view.me && !onnu.called,
    showCatch: onnu !== null && onnu.playerId !== view.me && !onnu.called,
  }
}

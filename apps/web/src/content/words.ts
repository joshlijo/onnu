// D51: the only place in-game labels live. Plan 3 holds neutral placeholders; Phase 3 puts the
// D24 words in these same keys.
export const WORDS = {
  callLastCard: "Last card!",
  cancel: "Cancel",
  catch: "Catch!",
  endGame: "End game",
  endGameNote: "Nobody wins. You can play again straight after.",
  endGameQuestion: "End this game for everyone?",
  ended: "Game ended",
  expired: "Game expired",
  home: "Home",
  menu: "Menu",
  noGames: "No games yet",
  rematch: "Play again",
  theirTurnMarker: "Their turn",
  waitingToStart: "Waiting to start",
  watching: "Watching",
  wins: "wins",
  youWin: "You win",
  yourGames: "Your games",
  yourTurn: "Your turn",
} as const

// D92: the status line of a game whose turn is someone else's.
export function theirTurn(name: string): string {
  return `${name}'s turn`
}

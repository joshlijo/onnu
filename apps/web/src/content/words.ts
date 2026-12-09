import type { PlaceId } from "../places/place-ids"
import type { TimeBand } from "../places/time-band"

// D51: the only place in-game labels live. The call and catch keys hold their D24 words (A26,
// D115); every other key is still a placeholder until Phase 3 puts the D24 words in these keys.
export const WORDS = {
  callLastCard: "Onnu!",
  cancel: "Cancel",
  catch: "Deiiii!",
  endGame: "End game",
  endGameNote: "Nobody wins. You can play again straight after.",
  endGameQuestion: "End this game for everyone?",
  ended: "Game ended",
  expired: "Game expired",
  home: "Home",
  menu: "Menu",
  noGames: "No games yet",
  rematch: "Play again",
  sleeping: "z z",
  theirTurnMarker: "Their turn",
  unmaiyaBluff: "Kallam!",
  unmaiyaHonest: "Sathyam!",
  unmaiyaName: "Unmaiya?",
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

// D121: the seven weekday places' names (A32). Neutral until Joshua changes them.
export const WEEK_PLACE_NAMES: Record<PlaceId, string> = {
  metro: "Metro",
  "big-temple": "Big Temple",
  "tea-hills": "Tea hills",
  "filter-coffee": "Filter coffee",
  procession: "Procession",
  bar: "The bar",
  beach: "The beach",
}

// D122: the four bands' names, for the scene check page (D128).
export const BAND_NAMES: Record<TimeBand, string> = {
  morning: "Morning",
  day: "Day",
  evening: "Evening",
  night: "Night",
}

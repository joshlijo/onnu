import type { PlaceId as WeekPlaceId } from "../places/place-ids"
import type { TimeBand } from "../places/time-band"
import type { PlaceId } from "../scene/place-id"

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

// D105: the six places' names, read out for a Home row's picture (D108).
export const PLACE_NAMES: Record<PlaceId, string> = {
  palms: "Palms",
  lighthouse: "Lighthouse",
  backwater: "Backwater",
  "tea-hills": "Tea hills",
  "jungle-elephant": "Jungle elephant",
  "paddy-fields": "Paddy fields",
}

// D121: the seven weekday places' names (A32). Neutral until Joshua changes them.
export const WEEK_PLACE_NAMES: Record<WeekPlaceId, string> = {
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

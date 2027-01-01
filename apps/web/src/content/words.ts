import type { NoticeReason } from "@onnu/rules"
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
  ok: "OK",
  rematch: "Play again",
  sleeping: "z z",
  swapHeading: "Swap with?",
  swapName: "Maathu",
  theirTurnMarker: "Their turn",
  throwCard: "Throw",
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

// D197: the pill over a hand with cards waiting.
export function forcedPill(card: string, count: number): string {
  return `${card}! Take ${cards(count)}`
}

// D289: the line over the hand when holding this many Unmaiya? lets one go as a wild.
export function pairWild(count: number): string {
  return `${String(count)} ${WORDS.unmaiyaName}: play one as a wild`
}

// D200: what everyone else sees meanwhile.
export function hasToTake(name: string, count: number): string {
  return `${name} has to take ${String(count)}`
}

// D198: the heading of the pop-up for cards that arrived while your turn was not next.
export const NOTICE_HEADINGS: Record<NoticeReason, string> = {
  caught: "You got caught!",
  "bluff-caught": "Your bluff was caught!",
  "honest-call": "It wasn't a bluff!",
}

function cards(count: number): string {
  return `${String(count)} ${count === 1 ? "card" : "cards"}`
}

export function pickedUp(count: number): string {
  return `You picked up ${cards(count)}`
}

// D61: the same, for the line under the piles.
export function pickedUpLine(who: string, count: number): string {
  return `${who} picked up ${count === 0 ? "nothing" : cards(count)}`
}

// D274: the line under the piles after a trade. "You" and "you" are the viewer.
export function swappedWith(who: string, target: string): string {
  return `${who} swapped with ${target}`
}

// D272: how a screen reader says one row of the "whom to swap with" list.
export function swapTargetLabel(name: string, count: number): string {
  return `${name}, ${cards(count)}`
}

// D206: the pop-up for picking the card a Kovam throws.
export function throwHeading(name: string): string {
  return `Throw a card at ${name}`
}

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

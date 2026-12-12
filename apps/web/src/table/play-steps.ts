import {
  HAND_SIZE_THAT_THROWS,
  isWild,
  type Card,
  type PlayerId,
  type PlayerView,
} from "@onnu/rules"

// D208: every wild asks for a colour, except one that wins. Unmaiya? answering a Neraiya
// still asks, because whether it wins is secret until it is played.
export function needsColour(card: Card, view: PlayerView): boolean {
  if (!isWild(card)) return false
  const wins = view.hand.length === 1 && !(card.kind === "unmaiya" && view.stack !== null)
  return !wins
}

export function needsThrow(card: Card, view: PlayerView): boolean {
  return card.kind === "kovam" && view.hand.length >= HAND_SIZE_THAT_THROWS
}

// D205: the next seat in the direction of play.
export function throwTarget(view: PlayerView): PlayerId {
  const seats = view.players.length
  const mine = view.players.findIndex((player) => player.id === view.me)
  return view.players[(mine + view.direction + seats) % seats]?.id ?? view.me
}

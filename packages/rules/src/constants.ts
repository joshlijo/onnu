export const COLOURS = ["red", "yellow", "green", "blue"] as const

export const HAND_SIZE = 7
export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 6

export const KONJO_DRAW = 2
export const NERAIYA_DRAW = 4
export const SMACK_DRAW = 1
// D154: an honest Neraiya costs the caller the 4 and these on top.
export const UNMAIYA_EXTRA_DRAW = 4

export const FULL_DECK_SIZE = 124
export const CLASSIC_DECK_SIZE = 108
// With Kovam gone you keep at least one card, so a throw needs two others (D204).
export const HAND_SIZE_THAT_THROWS = 3
// D258: with no other card in hand there is nothing to trade, so a last swap is a plain wild.
export const HAND_SIZE_THAT_TRADES = 2

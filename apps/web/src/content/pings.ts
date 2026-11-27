// D51, D71: the words on a ping. Neutral placeholders until Phase 3 fills these same keys.
export const PING_WORDS = {
  title: "Onnu",
  turn: "Your turn",
  turnBy: (name: string) => `${name} played. Your turn`,
  reminder: "Still your turn",
  ending: (time: string) => `The game ends at ${time}`,
} as const

// D72: the pings button.
export const PINGS_BUTTON = {
  turnOn: "Turn on pings",
  on: "Pings on",
  blocked: "Pings are blocked in this browser's settings",
} as const

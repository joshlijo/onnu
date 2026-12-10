// D51, D71: the words on a ping. Neutral placeholders until Phase 3 fills these same keys.
export const PING_WORDS = {
  title: "Onnu",
  turn: "Your turn",
  turnBy: (name: string) => `${name} played. Your turn`,
  // D201: a turn that starts with cards waiting.
  forced: (card: string, count: number) =>
    `${card}! You have ${String(count)} ${count === 1 ? "card" : "cards"} to take`,
  forcedBy: {
    "addi-venuma": "Addi venuma",
    konjo: "Konjo",
    neraiya: "Neraiya",
    kovam: "Kovam",
  },
  reminder: "Still your turn",
  ending: (time: string) => `The game ends at ${time}`,
} as const

// D72, D189: the pings button. On screen the word is "notifications".
export const PINGS_BUTTON = {
  turnOn: "Turn on notifications",
  on: "Notifications on",
  blocked: "Notifications are blocked in this browser's settings",
} as const

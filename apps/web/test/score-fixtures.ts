import type { Score, ScoreCard } from "@onnu/protocol"

const player = (id: string, name: string, wins: number) => ({ id, name, avatar: "cat", wins })

// Midday, so no time zone moves the day. 6 Dec of this year, or of an earlier one.
export function sixthOfDecember(yearsAgo = 0): number {
  return new Date(new Date().getFullYear() - yearsAgo, 11, 6, 12).getTime()
}

export const PAIR_CARD: ScoreCard = {
  players: [player("a", "Player A", 7), { ...player("b", "Player B", 5), avatar: "fox" }],
  streak: 3,
  since: sixthOfDecember(),
}

export const GROUP_CARD: ScoreCard = {
  players: [
    player("a", "Player A", 4),
    player("b", "Player B", 2),
    player("c", "Player C", 6),
    player("d", "Player D", 4),
  ],
  streak: 0,
  since: sixthOfDecember(),
}

export function scoreOf(...cards: ScoreCard[]): Score {
  return {
    cards,
    stats: { biggestStack: 12, mostDrawn: 8, timesCaught: 2 },
    partnerAvatar: null,
  }
}

// D230, D231: how a character feels, and which feeling wins.
export type Mood = "waiting" | "eager" | "crying" | "asleep" | "party"

type Facts = { won: boolean; crying: boolean; away: boolean; turn: boolean }

export function moodFor({ won, crying, away, turn }: Facts): Mood {
  if (won) return "party"
  if (crying) return "crying"
  if (away) return "asleep"
  return turn ? "eager" : "waiting"
}

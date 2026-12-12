const AND = " and "

// "Anu", "Anu and Ravi", "Anu, Ravi and Meera".
function listed(names: readonly string[]): string {
  const last = names.at(-1) ?? ""
  return names.length < 2 ? last : `${names.slice(0, -1).join(", ")}${AND}${last}`
}

// D179, D215-D217: the Score screen and its tile.
export const SCORE = {
  title: "Score",
  you: "You",
  versus: (name: string) => `You vs ${name}`,
  group: (names: readonly string[]) => `With ${listed(names)}`,
  streak: (count: number) => `You have won ${String(count)} in a row`,
  since: (date: string) => `playing since ${date}`,
  biggestStack: "biggest stack",
  mostDrawn: "most drawn",
  timesCaught: "times caught",
  empty: "Finish a game and the score shows up here.",
  tileWith: (name: string) => `with ${name}`,
  tileYourWins: "your wins",
  tileSpoken: (mine: number, theirs: number) => `${String(mine)} to ${String(theirs)}`,
  tileNone: "No games yet",
  tileWaiting: "See who's winning",
} as const

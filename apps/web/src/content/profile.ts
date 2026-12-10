import type { Card } from "@onnu/rules"

// D170: the profile and the way into it.
export const PROFILE = {
  // D167: the tag at the top of Home.
  tag: "Onnu",
  title: "You",
  open: (name: string) => `${name}, your profile`,
  newGame: "New game",
  // D187: the phone Home's way to the rest of your games.
  allGames: (total: number) => `All ${String(total)} games`,
  moreYourTurn: (count: number) => `${String(count)} more your turn`,
  // D178: shown only to the one who was written to.
  note: "A note",
  noteNote: "Read it again",
  album: "Card album",
  albumNote: "8 cards",
  rules: "How to play",
  rulesNote: "The rules",
  addToHome: "Add to home screen",
  // D170: the pet names, as each of the pair calls the other.
  petLine: (youCall: string, theyCall: string) => `${youCall} calls you ${theyCall}`,
  back: "Back",
} as const

// D174: editing yourself.
export const EDIT = {
  title: "Edit",
  open: "Edit",
  name: "Your name",
  petName: (partnerName: string) => `What you call ${partnerName}`,
  avatar: "Your avatar",
  save: "Save",
} as const

// D172: one line per signature card.
export const CARD_LINES: Record<Exclude<Card["kind"], "number">, string> = {
  poda: "Skips the next player",
  thirumbu: "Turns play around",
  konjo: "Next player draws 2",
  kovam: "Throw a card at them; next turn they play numbers only",
  "rainbow-da": "Choose the colour",
  neraiya: "Choose the colour; next player draws 4",
  "addi-venuma": "Bounces a pile back, or makes the next player draw 1",
  unmaiya: "Calls a +4 bluff",
}

// D173: checked against D1, D5, D7, D8 and D10.
export const RULES: readonly { title: string; text: string }[] = [
  { title: "Match it", text: "Same colour, number or symbol. No match? Draw one." },
  {
    title: "Stack it",
    text: "Answer a +2 with a +2 or +4, a +4 with a +4, or take the whole pile.",
  },
  { title: "Bounce it", text: "Addi venuma sends the pile back to whoever sent it." },
  { title: "Call it", text: "Down to one card? Tap Onnu! before someone catches you." },
  { title: "Win it", text: "Empty your hand first." },
]

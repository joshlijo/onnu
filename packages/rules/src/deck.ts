import type { Card, ColouredPowerKind, RoomRules, WildKind } from "./cards"
import { COLOURS } from "./constants"

const HIGHEST_NUMBER = 9
const COPIES_OF_ZERO = 1
const COPIES_OF_OTHER_NUMBERS = 2
const WILD_COPIES: readonly { kind: WildKind; copies: number }[] = [
  { kind: "rainbow-da", copies: 4 },
  { kind: "neraiya", copies: 4 },
  { kind: "addi-venuma", copies: 4 },
  { kind: "kovam", copies: 4 },
  { kind: "unmaiya", copies: 4 },
  { kind: "swap", copies: 4 },
]

const COLOURED_POWER_COPIES: readonly { kind: ColouredPowerKind; copies: number }[] = [
  { kind: "poda", copies: 2 },
  { kind: "thirumbu", copies: 2 },
  { kind: "konjo", copies: 2 },
]

// D3, D11, D157, D259: Kovam, Addi venuma, Unmaiya? and the swap card are the signature cards.
const SIGNATURE_KINDS: readonly Card["kind"][] = ["kovam", "addi-venuma", "unmaiya", "swap"]

// Card ids are <colour>-<value>-<copy>, <colour>-<kind>-<copy> or <kind>-<copy>.
export function buildDeck(rules: RoomRules): Card[] {
  const deck: Card[] = []
  for (const colour of COLOURS) {
    for (let value = 0; value <= HIGHEST_NUMBER; value += 1) {
      const copies = value === 0 ? COPIES_OF_ZERO : COPIES_OF_OTHER_NUMBERS
      for (let copy = 1; copy <= copies; copy += 1) {
        deck.push({
          id: `${colour}-${String(value)}-${String(copy)}`,
          kind: "number",
          colour,
          value,
        })
      }
    }
    for (const { kind, copies } of COLOURED_POWER_COPIES) {
      for (let copy = 1; copy <= copies; copy += 1) {
        deck.push({ id: `${colour}-${kind}-${String(copy)}`, kind, colour })
      }
    }
  }
  for (const { kind, copies } of WILD_COPIES) {
    for (let copy = 1; copy <= copies; copy += 1) {
      deck.push({ id: `${kind}-${String(copy)}`, kind })
    }
  }
  return rules.signatureCards ? deck : deck.filter((card) => !SIGNATURE_KINDS.includes(card.kind))
}

export type Point = { x: number; y: number }

// The middle of the place a selector names, or null when this table has no such place (a
// spectator has no hand; a seat may have left). `within` is the box the point is measured in:
// the window for the flight layer, the table for pieces that scroll with it.
export function anchorCentre(selector: string, within?: Element): Point | null {
  const element = document.querySelector(selector)
  if (element === null) return null
  const rect = element.getBoundingClientRect()
  const origin = within?.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2 - (origin?.left ?? 0),
    y: rect.top + rect.height / 2 - (origin?.top ?? 0),
  }
}

// The chappal stands tucked into the top right corner of a seat's box (so it is never cut off at
// the top of a phone), and at the top left of the hand (D103).
const HAND_INSET_PX = 28
const SEAT_INSET_X_PX = 14
const SEAT_INSET_Y_PX = 26

export function standingPoint(selector: string, atHand: boolean, table: Element): Point | null {
  const target = document.querySelector(selector)
  if (target === null) return null
  const rect = target.getBoundingClientRect()
  const origin = table.getBoundingClientRect()
  const x = atHand ? rect.left + HAND_INSET_PX : rect.right - SEAT_INSET_X_PX
  const y = atHand ? rect.top : rect.top + SEAT_INSET_Y_PX
  return { x: x - origin.left, y: y - origin.top }
}

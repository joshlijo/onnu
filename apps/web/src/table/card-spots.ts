import { anchorCentre, type Point } from "./seat-anchors"

// D295: where a card stands on the table, how wide it is there and how it is tilted, so that a
// flying card can leave and land as that card.

export type Spot = Point & { width: number | null; tilt: number }

/** D294: the card just tapped, and where it stood once lifted. */
export type Lifted = Spot & { cardId: string }

// The part of a place where its cards are: the deck without the count under it, and the row of
// backs in a player's box. Anywhere else the place is its own middle.
const INNER = [".deck", ".backs"] as const

// A card's laid-out width, or null with no such card. Never its box on screen: a fanned hand card
// is tilted, and its box is wider than the card.
export function cardWidth(card: Element | null): number | null {
  if (card === null) return null
  const width = parseFloat(getComputedStyle(card).width)
  return Number.isFinite(width) ? width : null
}

// A phone hides the backs of two or more opponents (D255), and a hidden element has no box.
function isShown(selector: string): boolean {
  return (document.querySelector(selector)?.getBoundingClientRect().width ?? 0) > 0
}

/** `within` is the box the spot is measured in, as for `anchorCentre`. */
export function cardSpot(selector: string, within?: Element): Spot | null {
  const inner = INNER.map((part) => `${selector} ${part}`).find(isShown)
  const centre = anchorCentre(inner ?? selector, within)
  const place = document.querySelector(selector)
  if (centre === null || place === null) return null
  const tilt = place.matches(".hand-card") ? parseFloat(getComputedStyle(place).rotate) : 0
  return {
    ...centre,
    width: cardWidth(place.querySelector(".discard-top .card") ?? place.querySelector(".card")),
    tilt: Number.isFinite(tilt) ? tilt : 0,
  }
}

type Sizes = { width: number | null; start: number; end: number }

// The width to lay a flying card out at, and its scale at each end. The larger of the two widths,
// because a card scaled up from a smaller one looks soft.
export function sizesBetween(from: number | null, to: number | null): Sizes {
  const start = from ?? to
  const end = to ?? from
  if (start === null || end === null || start <= 0 || end <= 0) {
    return { width: null, start: 1, end: 1 }
  }
  const width = Math.max(start, end)
  return { width, start: start / width, end: end / width }
}

export function setWidth(element: HTMLElement, width: number | null): void {
  if (width !== null) element.style.width = `${String(width)}px`
}

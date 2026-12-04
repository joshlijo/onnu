import { ROW_MARGIN_PX } from "./flights"
import type { Point } from "./seat-anchors"

type Rect = { left: number; top: number; width: number; height: number }

// How far the row's cards stand above the top of the hand.
const ROW_LIFT_PX = 12

// D119: the centres of the show-off row. One card wide at most between neighbours, closer when the
// screen is too narrow, and shifted so the whole row stays inside the screen's margins.
export function rowPoints(
  handRect: Rect,
  count: number,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number
): Point[] {
  if (count <= 0) return []
  const room = viewportWidth - 2 * ROW_MARGIN_PX - cardWidth
  const step = count === 1 ? 0 : Math.max(0, Math.min(cardWidth, room / (count - 1)))
  const span = (count - 1) * step
  const wanted = handRect.left + handRect.width / 2 - span / 2
  const first = Math.max(
    ROW_MARGIN_PX + cardWidth / 2,
    Math.min(wanted, viewportWidth - ROW_MARGIN_PX - cardWidth / 2 - span)
  )
  const y = handRect.top - ROW_LIFT_PX - cardHeight / 2
  return Array.from({ length: count }, (_, index) => ({ x: first + index * step, y }))
}

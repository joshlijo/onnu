import { useEffectEvent, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react"
import { animate } from "motion/react"
import type { Card as CardData, PlayerId } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"
import { Chappal } from "./chappal"
import { cardSpot, setWidth, sizesBetween, type Spot } from "./card-spots"
import { CARD_FLIGHT_MS, dealGapMs } from "./deal-order"
import { anchorSelector, type Anchor } from "./flights"
import { HOP_MS } from "./chappal-marker"
import { standingPoint } from "./seat-anchors"
import { seenUntilLanded } from "./seen-until-landed"

const MS_PER_SECOND = 1000
const CARD_FLIGHT_S = CARD_FLIGHT_MS / MS_PER_SECOND
const TURN_OVER_S = 0.22
const FADE_S = 0.1
const TOP_CARD_S = 0.4
const HOP_LIFT_PX = 70
const DECK = anchorSelector({ kind: "deck" })
const PILE = anchorSelector({ kind: "pile" })

// Every piece is invisible (CSS) until its anchors are read after layout, then flies on the
// table's own coordinates. Reading the anchors needs the layer's own box, so a piece reads its
// parent. A missing anchor (a spectator has no hand) leaves the piece invisible.
function useAnchors(
  ref: RefObject<HTMLDivElement | null>,
  selectors: readonly string[],
  run: (element: HTMLDivElement, spots: Spot[], layer: Element) => void
): void {
  const key = selectors.join("|")
  const play = useEffectEvent(run)
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    const layer = element.parentElement
    if (layer === null) return
    const spots = key.split("|").map((selector) => cardSpot(selector, layer))
    const found = spots.filter((spot) => spot !== null)
    if (found.length === spots.length) play(element, found, layer)
  }, [key, ref])
}

type BackProps = { toSelector: string; delayS: number; mine: boolean; turnOverAtS: number }

// A face-down card leaves the deck for a seat. Mine pile up in the hand and turn over together.
function DealBack({ toSelector, delayS, mine, turnOverAtS }: BackProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useAnchors(ref, [DECK, toSelector], (element, [from, to]) => {
    if (from === undefined || to === undefined) return
    const { width, start, end } = sizesBetween(from.width, to.width)
    setWidth(element, width)
    const move = { x: [from.x, to.x], y: [from.y, to.y], scale: [start, end] }
    const timing = { duration: CARD_FLIGHT_S, delay: delayS, ease: "easeOut" } as const
    if (mine) {
      animate(element, { ...move, opacity: [1, 1] }, timing)
      animate(element, { scaleX: [1, 0] }, { duration: TURN_OVER_S, delay: turnOverAtS })
      return
    }
    const seen = seenUntilLanded(delayS, CARD_FLIGHT_S, FADE_S)
    animate(element, { ...move, opacity: seen.opacity }, { ...timing, opacity: seen.transition })
  })
  return (
    <div ref={ref} className="deal-piece">
      <CardBack />
    </div>
  )
}

// The top card turns up from the deck onto the pile.
function DealTopCard({ card, atS }: { card: CardData; atS: number }): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  useAnchors(ref, [DECK, PILE], (element, [from, to]) => {
    if (from === undefined || to === undefined) return
    setWidth(element, to.width ?? from.width)
    animate(
      element,
      { x: [from.x, to.x], y: [from.y, to.y], scaleX: [0, 1], opacity: [1, 1] },
      { duration: TOP_CARD_S, delay: atS, ease: "easeOut" }
    )
  })
  return (
    <div ref={ref} className="deal-piece">
      <Card card={card} size="pile" />
    </div>
  )
}

type ChappalProps = { turn: Anchor | null; flicks: number; gapS: number; hopAtS: number }

// The chappal flicks cards out, then hops to whoever's turn it is and hands over to the marker.
function DealChappal({ turn, flicks, gapS, hopAtS }: ChappalProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const spinner = useRef<HTMLDivElement>(null)
  const selector = turn === null ? DECK : anchorSelector(turn)
  const atHand = turn?.kind === "hand"
  useAnchors(ref, [DECK], (element, [deck], layer) => {
    if (deck === undefined) return
    animate(element, { x: deck.x, y: deck.y, opacity: 1 }, { duration: 0 })
    if (spinner.current !== null) {
      animate(
        spinner.current,
        { rotate: [-14, 14] },
        { duration: gapS, repeat: flicks, repeatType: "reverse" }
      )
    }
    const end = standingPoint(selector, atHand, layer)
    if (end === null) return
    animate(
      element,
      {
        x: [deck.x, (deck.x + end.x) / 2, end.x],
        y: [deck.y, Math.min(deck.y, end.y) - HOP_LIFT_PX, end.y],
      },
      { duration: HOP_MS / MS_PER_SECOND, delay: hopAtS, ease: "easeInOut" }
    )
  })
  return (
    <div ref={ref} className="deal-piece deal-chappal">
      <div ref={spinner}>
        <Chappal />
      </div>
    </div>
  )
}

type Props = {
  order: readonly PlayerId[]
  viewer: PlayerId | null
  topCard: CardData
  turn: Anchor | null
}

// D102: the chappal deals from the deck round the table; the viewer's cards turn over together,
// the top card turns up, and the chappal hops to the turn. The table removes this layer when the
// deal ends. A spectator is dealt to the seats only (D113).
export function DealLayer({ order, viewer, topCard, turn }: Props): ReactNode {
  const gapS = dealGapMs(order.length) / MS_PER_SECOND
  const landedS = order.length * gapS + CARD_FLIGHT_S
  return (
    <div className="deal-layer" aria-hidden="true" data-testid="deal-layer">
      {order.map((playerId, index) => {
        const mine = playerId === viewer
        const to: Anchor = mine ? { kind: "hand" } : { kind: "seat", playerId }
        return (
          <DealBack
            key={index}
            toSelector={anchorSelector(to)}
            delayS={index * gapS}
            mine={mine}
            turnOverAtS={landedS}
          />
        )
      })}
      <DealTopCard card={topCard} atS={landedS + TURN_OVER_S} />
      <DealChappal
        turn={turn}
        flicks={order.length}
        gapS={gapS}
        hopAtS={landedS + TURN_OVER_S + TOP_CARD_S}
      />
    </div>
  )
}

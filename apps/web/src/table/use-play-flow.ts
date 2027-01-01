import { useState } from "react"
import type { Card, CardId, Colour, PlayerId, PlayerView } from "@onnu/rules"
import type { MoveIntent } from "@onnu/protocol"
import { needsColour, needsSwapTarget, needsThrow, soleSwapTarget } from "./play-steps"
import { armedCallRides, type TableActions } from "./table-actions"

// What a tapped card still has to be told: a colour (D57), then for some cards the card to throw
// (D206) or the player to swap with (D272).
type Step = { kind: "colour"; card: Card } | { kind: "throw" | "swap"; card: Card; colour: Colour }

type PlayExtras = { colour?: Colour; throwId?: CardId; swapWith?: PlayerId; call?: boolean }

type PlayFlow = {
  step: Step | null
  callArmed: boolean
  toggleCall: () => void
  tapCard: (card: Card) => void
  pickColour: (colour: Colour) => void
  /** Sends the play the last pop-up completes. */
  finish: (extras: PlayExtras) => void
  /** Takes back the whole play. */
  cancel: () => void
}

// One play from the tap to the move, through whichever pop-ups it needs.
export function usePlayFlow(
  view: PlayerView,
  actions: TableActions,
  onMove: (move: MoveIntent) => void
): PlayFlow {
  const [step, setStep] = useState<Step | null>(null)
  const [callArmed, setCallArmed] = useState(false)
  // D118: a hand that no longer allows the call, or a turn that left, drops the arming.
  if (callArmed && !actions.canArmCall) setCallArmed(false)
  // A pop-up left open when the turn or the game ends would only send a refused play.
  if (step !== null && !actions.myTurn) setStep(null)

  // D118: an armed toggle rides on the next play that can leave one card, unless a pop-up with
  // its own toggle has answered. It is not cleared here, so a refused play keeps it. An accepted
  // one drops it above when the turn moves on; a turn that comes straight back may keep it.
  function play(card: Card, { colour, throwId, swapWith, call }: PlayExtras = {}): void {
    const intent: Extract<MoveIntent, { type: "play" }> = { type: "play", cardId: card.id }
    if (colour !== undefined) intent.colour = colour
    if (throwId !== undefined) intent.throwId = throwId
    if (swapWith !== undefined) intent.swapWith = swapWith
    if (call ?? (callArmed && armedCallRides(card, view))) intent.call = true
    onMove(intent)
  }

  function pickColour(colour: Colour): void {
    if (step === null) return
    const { card } = step
    if (needsThrow(card, view)) setStep({ kind: "throw", card, colour })
    else if (needsSwapTarget(card, view)) setStep({ kind: "swap", card, colour })
    else {
      setStep(null)
      const swapWith = soleSwapTarget(card, view)
      play(card, swapWith === null ? { colour } : { colour, swapWith })
    }
  }

  return {
    step,
    callArmed,
    toggleCall: () => {
      setCallArmed((armed) => !armed)
    },
    tapCard: (card) => {
      if (needsColour(card, view)) setStep({ kind: "colour", card })
      else play(card)
    },
    pickColour,
    finish: (extras) => {
      if (step === null || step.kind === "colour") return
      setStep(null)
      play(step.card, { ...extras, colour: step.colour })
    },
    cancel: () => {
      setStep(null)
    },
  }
}

import { screen, within } from "@testing-library/react"
import type { ReactNode } from "react"
import type { Card } from "@onnu/rules"
import type { ClientFrame, StateFrame } from "@onnu/protocol"
import { TableScreen } from "../src/table/table-screen"
import { ME_A, PLAYER_A, PLAYER_B, playerView, roomFrame } from "./frames"
import { ROOM_ID } from "./dealt"

export const PLAYER_C = { id: "c", name: "Player C", avatar: "fox", here: false }
export const RED_7: Card = { id: "red-7-1", kind: "number", colour: "red", value: 7 }
export const RAINBOW: Card = { id: "rainbow-da-1", kind: "rainbow-da" }

export const myHand = playerView({
  hand: [RED_7, RAINBOW],
  playableCardIds: [RED_7.id, RAINBOW.id],
  players: [
    { id: "a", cardCount: 2 },
    { id: "b", cardCount: 3 },
    { id: "c", cardCount: 4 },
  ],
})

// Player A at a three-seat table in the playing phase.
export function tableOf(
  state: StateFrame,
  send: (frame: ClientFrame) => void = () => undefined
): ReactNode {
  return (
    <TableScreen
      roomId={ROOM_ID}
      room={roomFrame({ phase: "playing", seats: [PLAYER_A, PLAYER_B, PLAYER_C] })}
      state={state}
      me={ME_A}
      send={send}
      pending={false}
    />
  )
}

export function handCard(cardId: string): HTMLElement {
  const card = within(screen.getByTestId("hand"))
    .getAllByRole("button")
    .find((button) => button.getAttribute("data-card-id") === cardId)
  if (card === undefined) throw new Error(`no card ${cardId}`)
  return card
}

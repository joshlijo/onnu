import { markDealt } from "../src/table/dealt-games"

export const ROOM_ID = "room-1"

// Most table tests are about the board, not the deal: this device has seen the game dealt.
export function alreadyDealt(game = 1): void {
  markDealt(window.localStorage, ROOM_ID, game)
}

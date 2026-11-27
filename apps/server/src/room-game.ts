import { applyMove, type GameState, type PlayerId } from "@onnu/rules"
import type { MoveIntent } from "@onnu/protocol"
import { toMove } from "./client-frames"
import { eventFor } from "./game-event"
import type { ActionError, RoomDeps } from "./room-lobby"
import { sendRoom, sendState } from "./room-send"
import type { ResultRow } from "./room-results"
import { setKeyFor } from "./set-key"

async function resultOf(game: GameState): Promise<ResultRow> {
  const seatIds = game.players.map((player) => player.id)
  return {
    setKey: await setKeyFor(seatIds),
    seatIds,
    winner: game.winner,
    cardsLeft: Object.fromEntries(game.players.map((player) => [player.id, player.hand.length])),
    endReason: game.endReason ?? "won",
    finishedAt: Date.now(),
  }
}

// D29: every move is checked by the engine; an illegal one reaches only its sender and stores
// nothing. Inside blockConcurrencyWhile, because a finish awaits a hash and the Directory,
// and no other move may read the game in between.
export function handleMove(
  deps: RoomDeps,
  intent: MoveIntent,
  playerId: PlayerId
): Promise<ActionError | null> {
  return deps.ctx.blockConcurrencyWhile(async () => {
    const room = deps.store.readRoom()
    const game = deps.store.readGame()
    if (room === null) return { code: "room_not_found" }
    if (room.phase !== "playing" || game === null) return { code: "wrong_phase" }
    if (!game.players.some((player) => player.id === playerId)) return { code: "not_seated" }
    const move = toMove(intent, playerId)
    if (move === null) return { code: "bad_message" }
    const result = applyMove(game, move, deps.rng)
    if (!result.ok) return { code: result.error }

    const after = result.state
    const event = eventFor(game, after, move)
    if (after.status !== "finished") {
      deps.store.commit({ game: after })
      sendState(deps.ctx, deps.store, event)
      return null
    }
    // D37: the game, its phase and its result row land in one commit.
    const resultRow = await resultOf(after)
    deps.store.commit({ game: after, phase: "finished", result: resultRow })
    sendRoom(deps.ctx, deps.store)
    sendState(deps.ctx, deps.store, event)
    // A8: a release that fails leaves the claim held, which D43 already tolerates.
    await deps.directory.releaseSet(resultRow.setKey, room.roomId).catch(() => undefined)
    return null
  })
}

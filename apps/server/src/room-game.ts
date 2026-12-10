import { applyMove, type PlayerId } from "@onnu/rules"
import type { MoveIntent } from "@onnu/protocol"
import { toMove } from "./client-frames"
import { eventFor } from "./game-event"
import type { ActionError, RoomDeps } from "./room-lobby"
import { sendRoom, sendState } from "./room-send"
import { resultOf } from "./room-results"
import { stopTimers, timersAfterMove } from "./room-timers"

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
      // D198: an OK changes only its reader's view. A frame to the others would wipe the
      // line under their piles (D61) just when it says what happened.
      sendState(deps.ctx, deps.store, event, move.type === "ok" ? playerId : undefined)
      await timersAfterMove(deps, room.roomId, after.turn, playerId)
      return null
    }
    // D37: the game, its phase and its result row land in one commit.
    const resultRow = await resultOf(after, deps.now())
    deps.store.commit({ game: after, phase: "finished", result: resultRow })
    await stopTimers(deps)
    sendRoom(deps.ctx, deps.store, deps.now())
    sendState(deps.ctx, deps.store, event)
    // A8: a release that fails leaves the claim held, which D43 already tolerates.
    await deps.directory.releaseSet(resultRow.setKey, room.roomId).catch(() => undefined)
    return null
  })
}

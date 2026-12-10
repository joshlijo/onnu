import { endWithoutWinner, type NoWinnerReason, type PlayerId } from "@onnu/rules"
import type { PingPayload } from "@onnu/protocol"
import { resultOf } from "./room-results"
import type { RoomDeps } from "./room-lobby"
import { herePlayers } from "./room-presence"
import { sendRoom, sendState } from "./room-send"
import { afterDeal, afterMove, afterPresence, atAlarm, nextDue } from "./schedule/ping-schedule"
import type { Ping, Seen, Step } from "./schedule/timer-facts"

// D65: what the schedule sees now. The seats are the game's, in seat order.
export function seenNow(deps: RoomDeps, closing?: WebSocket): Seen {
  const seats = deps.store.readGame()?.players.map((player) => player.id) ?? []
  return { seats, here: herePlayers(deps.ctx, deps.now(), closing), now: deps.now() }
}

// D201: read at send time, so a ping held through quiet hours says what still waits.
function waitingFor(deps: RoomDeps, ping: Ping): PingPayload["take"] {
  const take = deps.store.readGame()?.take
  if (ping.kind !== "turn" || take?.playerId !== ping.playerId) return null
  return { reason: take.reason, count: take.count }
}

// D69: best effort. A Directory or push failure, thrown or rejected, never reaches the move.
function sendPing(deps: RoomDeps, roomId: string, ping: Ping): void {
  const { playerId, kind, actorName, actorId, expiresAt } = ping
  try {
    const payload = { kind, roomId, actorName, expiresAt, take: waitingFor(deps, ping) }
    const sent = deps.directory.ping(playerId, payload, actorId)
    deps.ctx.waitUntil(sent.catch(() => undefined))
  } catch {
    // Dropped: a ping is never worth failing the action that caused it.
  }
}

// D65: store the facts, re-arm the one alarm at the earliest due time, then send.
export async function applyStep(deps: RoomDeps, roomId: string, step: Step): Promise<void> {
  if (step.expire) {
    await finishWithoutWinner(deps, "expired")
    return
  }
  deps.store.saveTimers(step.facts)
  const seats = deps.store.readGame()?.players.map((player) => player.id) ?? []
  await deps.ctx.storage.setAlarm(nextDue(step.facts, deps.now(), seats))
  for (const ping of step.pings) sendPing(deps, roomId, ping)
}

// No open game, no timers: a stale alarm has nothing to do.
export async function stopTimers(deps: RoomDeps): Promise<void> {
  deps.store.saveTimers(null)
  await deps.ctx.storage.deleteAlarm()
}

export function timersAfterDeal(deps: RoomDeps, roomId: string, first: PlayerId): Promise<void> {
  return applyStep(deps, roomId, afterDeal(first, seenNow(deps)))
}

// The actor's name is the mover's member name (D71). A game with no facts yet (dealt before
// timers existed) starts them as if just dealt.
export function timersAfterMove(
  deps: RoomDeps,
  roomId: string,
  turnPlayer: PlayerId,
  moverId: PlayerId
): Promise<void> {
  const facts = deps.store.readTimers()
  const seen = seenNow(deps)
  if (facts === null) return applyStep(deps, roomId, afterDeal(turnPlayer, seen))
  const name = deps.store.members().find((member) => member.id === moverId)?.name ?? ""
  return applyStep(deps, roomId, afterMove(facts, turnPlayer, { id: moverId, name }, seen))
}

// D67: someone arrived or left; owed pings go to whoever is now away.
export function timersAfterPresence(deps: RoomDeps, closing?: WebSocket): Promise<void> {
  return deps.ctx.blockConcurrencyWhile(async () => {
    const room = deps.store.readRoom()
    const facts = deps.store.readTimers()
    if (room?.phase !== "playing" || facts === null) return
    await applyStep(deps, room.roomId, afterPresence(facts, seenNow(deps, closing)))
  })
}

// D66, D87, D88: no winner, a results row, the claim released, and the result card for
// everyone. Used by the alarm (expired) and by the host's End game (ended).
export async function finishWithoutWinner(deps: RoomDeps, reason: NoWinnerReason): Promise<void> {
  const room = deps.store.readRoom()
  const game = deps.store.readGame()
  // Every caller checks the phase first; this keeps a finished game to one results row anyway.
  if (room?.phase !== "playing" || game === null) return
  const finished = endWithoutWinner(game, reason)
  const result = await resultOf(finished, deps.now())
  deps.store.commit({ game: finished, phase: "finished", result })
  await stopTimers(deps)
  sendRoom(deps.ctx, deps.store, deps.now())
  sendState(deps.ctx, deps.store, null)
  await deps.directory.releaseSet(result.setKey, room.roomId).catch(() => undefined)
}

// D65: one alarm per Room. Running it twice for the same time leaves the same result,
// because sent pings are recorded in the facts before the next run reads them.
export function runAlarm(deps: RoomDeps): Promise<void> {
  return deps.ctx.blockConcurrencyWhile(async () => {
    const room = deps.store.readRoom()
    const facts = deps.store.readTimers()
    if (room?.phase !== "playing" || facts === null) {
      await stopTimers(deps)
      return
    }
    await applyStep(deps, room.roomId, atAlarm(facts, seenNow(deps)))
  })
}

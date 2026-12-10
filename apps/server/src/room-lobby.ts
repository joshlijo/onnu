import {
  createGame,
  MAX_PLAYERS,
  MIN_PLAYERS,
  type PlayerId,
  type Rng,
  type RoomRules,
} from "@onnu/rules"
import type { DirectoryCalls } from "./directory-calls"
import { firstPlayerFor, type LastResult } from "./first-player"
import { sendRoom, sendState } from "./room-send"
import type { RoomStore } from "./room-store"
import type { ErrorFrame, Phase } from "@onnu/protocol"
import { setKeyFor } from "./set-key"
import { finishWithoutWinner, timersAfterDeal } from "./room-timers"

export type RoomDeps = {
  ctx: DurableObjectState
  directory: DirectoryCalls
  store: RoomStore
  rng: Rng
  // D65: injected like rng, so tests move time.
  now: () => number
}

export type ActionError = { code: ErrorFrame["code"]; roomId?: string }

type DealPlan = { seatIds: PlayerId[]; promote: PlayerId[]; lastResult: LastResult | null }

// D11, D43: only the host, only in the lobby. The rules were parsed with the frame.
export function setRules(deps: RoomDeps, playerId: PlayerId, rules: RoomRules): ActionError | null {
  const room = deps.store.readRoom()
  if (room === null) return { code: "room_not_found" }
  if (room.hostId !== playerId) return { code: "not_host" }
  if (room.phase !== "lobby") return { code: "wrong_phase" }
  deps.store.commit({ rules })
  sendRoom(deps.ctx, deps.store, deps.now())
  return null
}

// D36, D38, D43: claim the set, deal and tell everyone. It awaits the Directory, so it runs
// inside blockConcurrencyWhile and re-checks the phase: a second Start or rematch that
// arrives meanwhile waits, then sees the new phase and gets wrong_phase.
export function deal(
  deps: RoomDeps,
  fromPhase: Phase,
  planFor: () => DealPlan
): Promise<ActionError | null> {
  return deps.ctx.blockConcurrencyWhile(async () => {
    const room = deps.store.readRoom()
    if (room === null) return { code: "room_not_found" }
    if (room.phase !== fromPhase) return { code: "wrong_phase" }
    const { seatIds, promote, lastResult } = planFor()
    if (seatIds.length < MIN_PLAYERS) return { code: "not_enough_players" }

    const firstPlayerId = firstPlayerFor(seatIds, lastResult, deps.rng)
    if (firstPlayerId === null) return { code: "not_enough_players" }
    // D43: the engine trusts this input, so the seats and rules here are already checked.
    const created = createGame({ playerIds: seatIds, firstPlayerId, rules: room.rules }, deps.rng)
    if (!created.ok) return { code: created.error }

    // D36: the claim is the last step that can fail, so a refused deal never holds one.
    // A8: a Directory that fails costs a retry, never the room.
    const setKey = await setKeyFor(seatIds)
    const claim = await deps.directory.claimSet(setKey, room.roomId).catch(() => null)
    if (claim === null) return { code: "try_again" }
    if (!claim.ok) return { code: "game_already_open", roomId: claim.roomId }

    deps.store.commit({ game: created.state, phase: "playing", promote })
    sendRoom(deps.ctx, deps.store, deps.now())
    sendState(deps.ctx, deps.store, { kind: "dealt", firstPlayerId })
    await timersAfterDeal(deps, room.roomId, firstPlayerId)
    return null
  })
}

function seatIdsOf(store: RoomStore): PlayerId[] {
  return store
    .members()
    .filter((member) => member.role === "seat")
    .map((member) => member.id)
}

export async function start(deps: RoomDeps, playerId: PlayerId): Promise<ActionError | null> {
  const room = deps.store.readRoom()
  if (room === null) return { code: "room_not_found" }
  if (room.hostId !== playerId) return { code: "not_host" }
  return deal(deps, "lobby", () => ({
    seatIds: seatIdsOf(deps.store),
    promote: [],
    lastResult: null,
  }))
}

// D15, D39: any seat deals the next game at once. Seats keep their order; waiting members
// join in join order while seats remain.
export async function rematch(deps: RoomDeps, playerId: PlayerId): Promise<ActionError | null> {
  const seated = deps.store
    .members()
    .some((member) => member.id === playerId && member.role === "seat")
  if (!seated) return { code: "not_seated" }
  return deal(deps, "finished", () => {
    const members = deps.store.members()
    const seatIds = members.filter((member) => member.role === "seat").map((member) => member.id)
    const promote = members
      .filter((member) => member.role === "waiting")
      .slice(0, Math.max(0, MAX_PLAYERS - seatIds.length))
      .map((member) => member.id)
    return { seatIds: [...seatIds, ...promote], promote, lastResult: deps.store.lastResult() }
  })
}

// D87: only the host, only while a game is being played. Inside blockConcurrencyWhile, as
// the alarm is, so an alarm or a second End game waits, then sees the finished phase.
export function endGame(deps: RoomDeps, playerId: PlayerId): Promise<ActionError | null> {
  return deps.ctx.blockConcurrencyWhile(async () => {
    const room = deps.store.readRoom()
    if (room === null) return { code: "room_not_found" }
    if (room.hostId !== playerId) return { code: "not_host" }
    if (room.phase !== "playing") return { code: "wrong_phase" }
    await finishWithoutWinner(deps, "ended")
    return null
  })
}

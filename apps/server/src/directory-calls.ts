import { DIRECTORY_NAME } from "./constants"
import { sha256Hex } from "./crypto"
import type { Player } from "./directory"
import type { ClaimResult } from "./directory-claims"
import type { Phase, PingPayload } from "@onnu/protocol"

// What a Room asks of the Directory. A field on Room holds it, so tests can swap in one
// that fails (A8).
export type DirectoryCalls = {
  findPlayer(tokenHash: string): Promise<Player | null>
  enterRoom(tokenHash: string, roomId: string, phase: Phase): Promise<Player | null>
  claimSet(setKey: string, roomId: string): Promise<ClaimResult>
  releaseSet(setKey: string, roomId: string): Promise<void>
  ping(playerId: string, payload: PingPayload, actorId: string | null): Promise<void>
}

export function directory(env: Env) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

export function directoryCalls(env: Env): DirectoryCalls {
  const stub = directory(env)
  return {
    findPlayer: (tokenHash) => stub.findPlayer(tokenHash),
    enterRoom: (tokenHash, roomId, phase) => stub.enterRoom(tokenHash, roomId, phase),
    claimSet: (setKey, roomId) => stub.claimSet(setKey, roomId),
    releaseSet: (setKey, roomId) => stub.releaseSet(setKey, roomId),
    ping: (playerId, payload, actorId) => stub.ping(playerId, payload, actorId),
  }
}

// D35: a token is looked up only by its hash.
export async function playerFor(token: string, calls: DirectoryCalls): Promise<Player | null> {
  return calls.findPlayer(await sha256Hex(token))
}

// D89: a Room's hello finds its player and records the membership in one call.
export async function enterRoomAs(
  token: string,
  roomId: string,
  phase: Phase,
  calls: DirectoryCalls
): Promise<Player | null> {
  return calls.enterRoom(await sha256Hex(token), roomId, phase)
}

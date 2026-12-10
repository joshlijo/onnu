import type { Score } from "@onnu/protocol"
import { directory } from "./directory-calls"
import { caller, fail, HTTP_OK, HTTP_UNAUTHORIZED, json } from "./http-common"
import { addUp } from "./score"

// D180, D212: every dealt room is asked at once. Unlike "Your games", one that fails fails
// the whole request, which the caller above turns into try_again.
export async function readScore(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const { roomIds, since, partner } = await directory(env).scoreRooms(player.id)
  const rooms = await Promise.all(
    roomIds.map((roomId) => env.ROOM.get(env.ROOM.idFromName(roomId)).scoreFor(player.id, since))
  )
  const score = addUp(player.id, partner?.id ?? null, rooms)
  return json(HTTP_OK, { ...score, partnerAvatar: partner?.avatar ?? null } satisfies Score)
}

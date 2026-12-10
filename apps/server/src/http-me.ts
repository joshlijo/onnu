import type { Me } from "@onnu/protocol"
import type { Player } from "./directory"
import { directory } from "./directory-calls"
import { parseEditBody } from "./http-bodies"
import {
  caller,
  fail,
  HTTP_BAD_REQUEST,
  HTTP_OK,
  HTTP_UNAUTHORIZED,
  json,
  readJson,
} from "./http-common"

async function meOf(env: Env, player: Player): Promise<Me> {
  return { ...player, pair: await directory(env).pairFor(player.id) }
}

export async function readMe(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  return player === null
    ? fail(HTTP_UNAUTHORIZED, "unknown_token")
    : json(HTTP_OK, await meOf(env, player))
}

// D174: a room that fails to answer is left; it takes the change at the next hello.
async function tellRooms(env: Env, roomIds: string[], player: Player): Promise<void> {
  await Promise.allSettled(
    roomIds.map((roomId) => env.ROOM.get(env.ROOM.idFromName(roomId)).updateMember(player))
  )
}

export async function updateMe(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const body = await readJson(request)
  if (body === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const parsed = parseEditBody(body.value)
  if (typeof parsed === "string") return fail(HTTP_BAD_REQUEST, parsed)
  const { name, avatar, petName } = parsed
  const edited = { id: player.id, name, avatar }
  const roomIds = await directory(env).editPlayer(player.id, name, avatar, petName)
  await tellRooms(env, roomIds, edited)
  return json(HTTP_OK, await meOf(env, edited))
}

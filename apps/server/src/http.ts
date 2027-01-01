import { ID_BYTES, ROOM_ID_PATTERN } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import { directory } from "./directory-calls"
import type { GamesList, LinkCode, PlayerCreated, PushKey, RoomCreated } from "@onnu/protocol"
import { gamesFor } from "./http-games"
import { readScore } from "./http-score"
import {
  caller,
  fail,
  HTTP_BAD_REQUEST,
  HTTP_CREATED,
  HTTP_NO_CONTENT,
  HTTP_NOT_FOUND,
  HTTP_OK,
  HTTP_SERVICE_UNAVAILABLE,
  HTTP_UNAUTHORIZED,
  json,
  readJson,
} from "./http-common"
import { saveFrames } from "./http-frames"
import { readMe, updateMe } from "./http-me"
import { acceptWelcomeLink, checkWelcomeLink, createWelcomeLink } from "./http-welcome"
import { bearerToken, parseDeviceBody, parsePlayerBody, parsePushBody } from "./http-bodies"

const ROOM_SOCKET_PATH = /^\/api\/rooms\/([^/]+)\/ws$/

async function createPlayer(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  if (body === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const parsed = parsePlayerBody(body.value)
  if (typeof parsed === "string") return fail(HTTP_BAD_REQUEST, parsed)
  const created = await directory(env).createPlayer(parsed.name, parsed.avatar)
  return json(HTTP_CREATED, created satisfies PlayerCreated)
}

// D36: a random room id the caller hosts. Only a room made here accepts sockets.
async function createRoom(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const roomId = randomId(ID_BYTES)
  await env.ROOM.get(env.ROOM.idFromName(roomId)).create(roomId, player.id)
  return json(HTTP_CREATED, { roomId } satisfies RoomCreated)
}

// D76: a link code for a second device of the caller.
async function createLinkCode(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const code = await directory(env).createLinkCode(player.id)
  return json(HTTP_CREATED, code satisfies LinkCode)
}

// D76, D77: the new device swaps a code for its own token. No bearer: it has none yet.
async function linkDevice(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  const parsed = body === null ? null : parseDeviceBody(body.value)
  if (parsed === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const linked = await directory(env).redeemLinkCode(parsed.code)
  if (linked === null) return fail(HTTP_BAD_REQUEST, "invalid_code")
  return json(HTTP_CREATED, linked satisfies PlayerCreated)
}

// D91: a failing Room only drops its own row.
async function readGames(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  return json(HTTP_OK, { games: await gamesFor(player, env) } satisfies GamesList)
}

// D72, A13: the VAPID public key, from the Directory that holds the push config.
async function readPushKey(env: Env): Promise<Response> {
  const key = await directory(env).pushKey()
  return key === null ? fail(HTTP_NOT_FOUND, "not_found") : json(HTTP_OK, key satisfies PushKey)
}

// D70, D77: the caller's device, by its token's hash, once the token is known to be real.
async function callerDevice(request: Request, env: Env): Promise<string | null> {
  const token = bearerToken(request)
  if (token === null) return null
  const tokenHash = await sha256Hex(token)
  return (await directory(env).findPlayer(tokenHash)) === null ? null : tokenHash
}

async function savePush(request: Request, env: Env): Promise<Response> {
  const tokenHash = await callerDevice(request, env)
  if (tokenHash === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const body = await readJson(request)
  const subscription = body === null ? null : parsePushBody(body.value)
  if (subscription === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  await directory(env).savePush(tokenHash, subscription)
  return new Response(null, { status: HTTP_NO_CONTENT })
}

async function deletePush(request: Request, env: Env): Promise<Response> {
  const tokenHash = await callerDevice(request, env)
  if (tokenHash === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  await directory(env).deletePush(tokenHash)
  return new Response(null, { status: HTTP_NO_CONTENT })
}

function openRoomSocket(request: Request, env: Env, roomId: string): Promise<Response> | Response {
  const isUpgrade = request.headers.get("upgrade")?.toLowerCase() === "websocket"
  if (!isUpgrade || !ROOM_ID_PATTERN.test(roomId)) return fail(HTTP_NOT_FOUND, "not_found")
  return env.ROOM.get(env.ROOM.idFromName(roomId)).fetch(request)
}

// A8: a Directory or Room that fails costs a retry on every route, never a bare 500.
export async function handleApi(request: Request, env: Env): Promise<Response> {
  try {
    return await routeApi(request, env)
  } catch {
    return fail(HTTP_SERVICE_UNAVAILABLE, "try_again")
  }
}

// D34: the Worker only routes. JSON in and out; same origin as the web app, so no CORS.
function routeApi(request: Request, env: Env): Promise<Response> | Response {
  const { pathname } = new URL(request.url)
  const route = `${request.method} ${pathname}`
  if (route === "POST /api/players") return createPlayer(request, env)
  if (route === "GET /api/me") return readMe(request, env)
  if (route === "PUT /api/me") return updateMe(request, env)
  if (route === "POST /api/rooms") return createRoom(request, env)
  if (route === "GET /api/games") return readGames(request, env)
  if (route === "GET /api/score") return readScore(request, env)
  if (route === "GET /api/push-key") return readPushKey(env)
  if (route === "POST /api/link-codes") return createLinkCode(request, env)
  if (route === "POST /api/devices") return linkDevice(request, env)
  if (route === "PUT /api/push") return savePush(request, env)
  if (route === "POST /api/welcome") return createWelcomeLink(request, env)
  if (route === "POST /api/welcome/check") return checkWelcomeLink(request, env)
  if (route === "POST /api/welcome/accept") return acceptWelcomeLink(request, env)
  if (route === "POST /api/frames") return saveFrames(request, env)
  if (route === "DELETE /api/push") return deletePush(request, env)
  const socketRoom = request.method === "GET" ? ROOM_SOCKET_PATH.exec(pathname)?.[1] : undefined
  if (socketRoom !== undefined) return openRoomSocket(request, env, socketRoom)
  return fail(HTTP_NOT_FOUND, "not_found")
}

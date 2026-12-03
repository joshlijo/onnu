import { ID_BYTES, MAX_BODY_BYTES, ROOM_ID_PATTERN } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import { directory, directoryCalls, playerFor, type Player } from "./directory"
import type {
  GamesList,
  HttpError,
  LinkCode,
  Me,
  PlayerCreated,
  PushKey,
  RoomCreated,
  ServerErrorCode,
} from "@onnu/protocol"
import { gamesFor } from "./http-games"
import { bearerToken, parseDeviceBody, parsePlayerBody, parsePushBody } from "./http-bodies"

const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_NO_CONTENT = 204
const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_NOT_FOUND = 404
const HTTP_SERVICE_UNAVAILABLE = 503

const ROOM_SOCKET_PATH = /^\/api\/rooms\/([^/]+)\/ws$/

function json(status: number, body: unknown): Response {
  return Response.json(body, { status })
}

function fail(status: number, code: ServerErrorCode): Response {
  return json(status, { code } satisfies HttpError)
}

// The body's bytes, or null past MAX_BODY_BYTES. Stops reading there, so a large body is
// never buffered whole.
async function readCapped(request: Request): Promise<Uint8Array | null> {
  const declared = Number(request.headers.get("content-length") ?? "0")
  if (declared > MAX_BODY_BYTES || request.body === null) {
    return declared > MAX_BODY_BYTES ? null : new Uint8Array()
  }
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const result: ReadableStreamReadResult<unknown> = await reader.read()
    if (result.done) break
    const value = result.value
    if (!(value instanceof Uint8Array)) return null
    size += value.length
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}

// Null for a body over MAX_BODY_BYTES or one that is not JSON.
async function readJson(request: Request): Promise<{ value: unknown } | null> {
  const bytes = await readCapped(request)
  if (bytes === null) return null
  const text = new TextDecoder().decode(bytes)
  try {
    const value: unknown = JSON.parse(text)
    return { value }
  } catch {
    return null
  }
}

async function caller(request: Request, env: Env): Promise<Player | null> {
  const token = bearerToken(request)
  return token === null ? null : playerFor(token, directoryCalls(env))
}

async function createPlayer(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  if (body === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const parsed = parsePlayerBody(body.value)
  if (typeof parsed === "string") return fail(HTTP_BAD_REQUEST, parsed)
  const created = await directory(env).createPlayer(parsed.name, parsed.avatar)
  return json(HTTP_CREATED, created satisfies PlayerCreated)
}

async function readMe(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  return player === null
    ? fail(HTTP_UNAUTHORIZED, "unknown_token")
    : json(HTTP_OK, player satisfies Me)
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
  if (route === "POST /api/rooms") return createRoom(request, env)
  if (route === "GET /api/games") return readGames(request, env)
  if (route === "GET /api/push-key") return readPushKey(env)
  if (route === "POST /api/link-codes") return createLinkCode(request, env)
  if (route === "POST /api/devices") return linkDevice(request, env)
  if (route === "PUT /api/push") return savePush(request, env)
  if (route === "DELETE /api/push") return deletePush(request, env)
  const socketRoom = request.method === "GET" ? ROOM_SOCKET_PATH.exec(pathname)?.[1] : undefined
  if (socketRoom !== undefined) return openRoomSocket(request, env, socketRoom)
  return fail(HTTP_NOT_FOUND, "not_found")
}

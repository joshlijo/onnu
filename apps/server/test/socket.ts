import { env, exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { isRecord } from "@onnu/rules"
import { seededRng } from "@onnu/rules/testing"
import { directoryCalls } from "../src/directory-calls"

const ORIGIN = "https://onnu.test"

export type Frame = Record<string, unknown>

export type TestSocket = {
  send(frame: unknown): void
  sendRaw(text: string): void
  // The first frame of this type not yet taken, waiting for one if none has arrived.
  next(type: string): Promise<Frame>
  // Every frame received so far, in order, for leak scans.
  log: Frame[]
  closed: Promise<number>
  close(): void
}

// A field deep inside a frame, or undefined. Keeps the tests free of casts.
export function field(value: unknown, ...path: string[]): unknown {
  let current = value
  for (const key of path) current = isRecord(current) ? current[key] : undefined
  return current
}

// An array field as unknown items, or an empty list.
export function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function playOf(view: unknown, cardId: string): Frame {
  const hand = list(field(view, "hand"))
  const card = hand.find((held) => field(held, "id") === cardId)
  if (field(card, "colour") !== undefined) return { type: "play", cardId }
  const wild = { type: "play", cardId, colour: "red" }
  // D257: a swap with another card in hand trades with someone else at the table.
  if (field(card, "kind") === "swap") {
    if (hand.length < 2) return { type: "play", cardId }
    const me = field(view, "me")
    const target = list(field(view, "players")).find((player) => field(player, "id") !== me)
    return { ...wild, swapWith: field(target, "id") }
  }
  // D204: a Kovam with two or more other cards held throws one of them.
  if (field(card, "kind") !== "kovam" || hand.length < 3) return wild
  const other = hand.find((held) => field(held, "id") !== cardId)
  return { ...wild, throwId: field(other, "id") }
}

// What a careful player would do with this view: take waiting cards, else play the first
// playable card, else answer a stack, else pass a kept card, else draw.
export function moveFrom(view: unknown): Frame {
  if (field(view, "take") !== null) return { type: "take" }
  const [first] = list(field(view, "playableCardIds"))
  if (typeof first === "string") return playOf(view, first)
  if (field(view, "stack") !== null) return { type: "take-stack" }
  if (field(view, "drawnCardId") !== null) return { type: "pass" }
  return { type: "draw" }
}

async function postJson(path: string, body: string, token?: string): Promise<unknown> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  const response = await exports.default.fetch(`${ORIGIN}${path}`, {
    method: "POST",
    headers,
    body,
  })
  return response.json()
}

function text(value: unknown): string {
  if (typeof value !== "string") throw new Error("expected a string")
  return value
}

export async function createPlayer(name: string): Promise<{ playerId: string; token: string }> {
  const body = await postJson("/api/players", JSON.stringify({ name, avatar: "cat" }))
  return { playerId: text(field(body, "playerId")), token: text(field(body, "token")) }
}

export async function createRoom(token: string): Promise<string> {
  return text(field(await postJson("/api/rooms", "", token), "roomId"))
}

export async function openSocket(roomId: string): Promise<TestSocket> {
  const response = await exports.default.fetch(`${ORIGIN}/api/rooms/${roomId}/ws`, {
    headers: { upgrade: "websocket" },
  })
  const socket = response.webSocket
  if (socket === null) throw new Error(`expected a WebSocket, got ${String(response.status)}`)
  socket.accept()

  const inbox: Frame[] = []
  const log: Frame[] = []
  const waiters: { type: string; resolve: (frame: Frame) => void }[] = []
  socket.addEventListener("message", (event) => {
    const parsed: unknown = typeof event.data === "string" ? JSON.parse(event.data) : null
    if (!isRecord(parsed)) return
    log.push(parsed)
    const waiter = waiters.findIndex((candidate) => candidate.type === parsed.type)
    const [found] = waiter >= 0 ? waiters.splice(waiter, 1) : []
    if (found === undefined) inbox.push(parsed)
    else found.resolve(parsed)
  })
  const closed = new Promise<number>((resolve) => {
    socket.addEventListener("close", (event) => {
      resolve(event.code)
    })
  })

  return {
    send: (frame) => {
      socket.send(JSON.stringify(frame))
    },
    sendRaw: (raw) => {
      socket.send(raw)
    },
    next: (type) => {
      const index = inbox.findIndex((frame) => frame.type === type)
      const [ready] = index >= 0 ? inbox.splice(index, 1) : []
      if (ready !== undefined) return Promise.resolve(ready)
      return new Promise((resolve) => waiters.push({ type, resolve }))
    },
    log,
    closed,
    close: () => {
      socket.close()
    },
  }
}

export type JoinedSocket = TestSocket & { joinedRoom: Frame }

// A socket that has said hello, with the room frame it got for joining.
export async function joinRoom(roomId: string, token: string): Promise<JoinedSocket> {
  const socket = await openSocket(roomId)
  socket.send({ type: "hello", token })
  return { ...socket, joinedRoom: await socket.next("room") }
}

export function roomStub(roomId: string) {
  return env.ROOM.get(env.ROOM.idFromName(roomId))
}

// A Directory whose every call fails, as an overloaded or unreachable one would.
const unreachable = (): Promise<never> => Promise.reject(new Error("directory unreachable"))
const failingDirectory = {
  findPlayer: unreachable,
  enterRoom: unreachable,
  claimSet: unreachable,
  releaseSet: unreachable,
  ping: unreachable,
}

// Swaps the Room's Directory for one that fails, or back to the real one.
export async function breakDirectory(roomId: string, broken: boolean): Promise<void> {
  await runInDurableObject(roomStub(roomId), (room) => {
    room.directory = broken ? () => failingDirectory : directoryCalls
  })
}

// D29: tests swap the Room's crypto rng for a seeded one; no message or binding can.
export async function seedRoom(roomId: string, seed: number): Promise<void> {
  await runInDurableObject(roomStub(roomId), (room) => {
    room.rng = seededRng(seed)
  })
}

// D65: tests move the Room's clock; no message or binding can.
export async function setRoomClock(roomId: string, now: number): Promise<void> {
  await runInDurableObject(roomStub(roomId), (room) => {
    room.now = () => now
  })
}

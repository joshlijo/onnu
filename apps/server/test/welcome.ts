import { exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { randomId } from "../src/crypto"
import { TEST_ORIGIN, theDirectory } from "./push"
import { createPlayer, field } from "./socket"

export const TEST_KEY = "test-welcome-key"
const ID_BYTES = 16

export async function setWelcomeKey(key: string | null): Promise<void> {
  await runInDurableObject(theDirectory(), (directory) => {
    directory.welcomeKey = () => key
  })
}

export function post(path: string, body: unknown, token?: string): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  return exports.default.fetch(`${TEST_ORIGIN}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })
}

export async function get(path: string, token: string): Promise<unknown> {
  const response = await exports.default.fetch(`${TEST_ORIGIN}${path}`, {
    headers: { authorization: `Bearer ${token}` },
  })
  return response.json()
}

export function text(value: unknown): string {
  if (typeof value !== "string") throw new Error("expected a string")
  return value
}

export async function linkCodeFor(token: string): Promise<string> {
  return text(field(await (await post("/api/link-codes", {}, token)).json(), "code"))
}

export const newClaim = (): string => randomId(ID_BYTES)

// A link made for a new sender, as Joshua's command would.
export async function newLink(senderName = "Player A") {
  await setWelcomeKey(TEST_KEY)
  const sender = await createPlayer(senderName)
  const code = await linkCodeFor(sender.token)
  const response = await post("/api/welcome", { key: TEST_KEY, code })
  const path = text(field(await response.json(), "path"))
  return { sender, token: path.slice("/hi#".length), path }
}

export function acceptBody(token: string, claim: string) {
  return {
    token,
    claim,
    name: "Player B",
    avatar: "fox",
    senderCalls: "Pet B",
    guestCalls: "Pet A",
  }
}

export async function accept(token: string, claim: string) {
  const response = await post("/api/welcome/accept", acceptBody(token, claim))
  const body: unknown = await response.json()
  return { status: response.status, body }
}

export async function acceptedGuest(token: string) {
  const { body } = await accept(token, newClaim())
  return {
    playerId: text(field(body, "playerId")),
    token: text(field(body, "token")),
    roomId: text(field(body, "roomId")),
  }
}

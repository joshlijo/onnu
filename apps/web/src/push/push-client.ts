import type { PushSubscriptionBody } from "@onnu/protocol"
import { deletePush, readPushKey, savePush } from "../api"
import type { PushPlatform, PushSubscriptionLike } from "../platform"

export type PingsState = "unsupported" | "install" | "off" | "on" | "blocked"

// What pingsState needs to check a subscription against the server.
type Sync = { token: string; fetchFn: typeof fetch }

function sameBytes(first: ArrayBuffer | null, second: Uint8Array): boolean {
  if (first === null) return false
  const bytes = new Uint8Array(first)
  return bytes.length === second.length && bytes.every((byte, index) => second[index] === byte)
}

// A subscription made with an old server key can never be pushed to, and the browser refuses
// a new one until it is gone. One that still matches is saved again, so the server agrees.
async function checkWithServer(
  subscription: PushSubscriptionLike,
  sync: Sync
): Promise<PingsState> {
  const key = await readPushKey(sync.fetchFn)
  if (!key.ok) return "on"
  if (!sameBytes(subscription.options.applicationServerKey, base64urlBytes(key.value.publicKey))) {
    await subscription.unsubscribe().catch(() => false)
    return "off"
  }
  const body = bodyOf(subscription)
  if (body !== null) await savePush(sync.token, body, sync.fetchFn)
  return "on"
}

// D72: the iOS check comes first, because Safari outside the home-screen app has no
// PushManager yet must still lead to the install steps.
export async function pingsState(platform: PushPlatform, sync?: Sync): Promise<PingsState> {
  if (platform.ios && !platform.standalone) return "install"
  if (!platform.hasPushManager) return "unsupported"
  const registration = await platform.registration()
  if (registration === undefined) return "unsupported"
  if (platform.permission() === "denied") return "blocked"
  const subscription = await registration.pushManager.getSubscription()
  if (subscription === null) return "off"
  return sync === undefined ? "on" : checkWithServer(subscription, sync)
}

function base64urlBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"))
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index)
  return bytes
}

function bodyOf(subscription: PushSubscriptionLike): PushSubscriptionBody | null {
  const { endpoint, keys } = subscription.toJSON()
  const p256dh = keys?.p256dh
  const auth = keys?.auth
  if (endpoint === undefined || p256dh === undefined || auth === undefined) return null
  return { endpoint, keys: { p256dh, auth } }
}

// D72: permission is asked only here, on the tap. Anything that fails leaves pings off.
export async function turnOnPings(
  token: string,
  platform: PushPlatform,
  fetchFn: typeof fetch
): Promise<PingsState> {
  const permission = await platform.requestPermission()
  if (permission === "denied") return "blocked"
  if (permission !== "granted") return "off"
  const [key, registration] = await Promise.all([readPushKey(fetchFn), platform.registration()])
  if (!key.ok || registration === undefined) return "unsupported"
  let subscription: PushSubscriptionLike
  try {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64urlBytes(key.value.publicKey),
    })
  } catch {
    return "off"
  }
  const body = bodyOf(subscription)
  const saved = body === null ? null : await savePush(token, body, fetchFn)
  if (saved?.ok === true) return "on"
  await subscription.unsubscribe().catch(() => false)
  return "off"
}

// D72: the off switch: this device's subscription goes, here and on the server.
export async function turnOffPings(
  token: string,
  platform: PushPlatform,
  fetchFn: typeof fetch
): Promise<PingsState> {
  const registration = await platform.registration()
  const subscription = await registration?.pushManager.getSubscription()
  await subscription?.unsubscribe().catch(() => false)
  await deletePush(token, fetchFn)
  return "off"
}

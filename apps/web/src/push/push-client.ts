import type { PushSubscriptionBody } from "@onnu/protocol"
import { deletePush, readPushKey, savePush } from "../api"
import type { PushPlatform, PushSubscriptionLike } from "../platform"

export type PingsState = "unsupported" | "install" | "off" | "on" | "blocked"

// D72: the iOS check comes first, because Safari outside the home-screen app has no
// PushManager yet must still lead to the install steps.
export async function pingsState(platform: PushPlatform): Promise<PingsState> {
  if (platform.ios && !platform.standalone) return "install"
  if (!platform.hasPushManager) return "unsupported"
  const registration = await platform.registration()
  if (registration === undefined) return "unsupported"
  if (platform.permission() === "denied") return "blocked"
  return (await registration.pushManager.getSubscription()) === null ? "off" : "on"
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

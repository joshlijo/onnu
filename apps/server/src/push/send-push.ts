import type { PingPayload } from "@onnu/protocol"
import { base64urlDecode } from "../crypto"
import { encryptPayload } from "./encrypt"
import { vapidAuthorization, type VapidKeys } from "./vapid"

// D69: a ping older than 12 hours is stale; the push service drops it instead.
export const PUSH_TTL_S = 12 * 3600
// RFC 8030: the push service no longer knows this subscription.
const GONE_STATUSES: ReadonlySet<number> = new Set([404, 410])

// A subscription as the Directory stores it: base64url keys.
export type StoredSubscription = { endpoint: string; p256dh: string; auth: string }

export type PushDeps = { keys: VapidKeys; subject: string; now: number; fetchFn: typeof fetch }

export type PushOutcome = "sent" | "gone" | "failed"

// D83: the status is null when no response came back (bad keys, or the fetch threw).
type PushResult = { outcome: PushOutcome; status: number | null }

const NO_RESPONSE: PushResult = { outcome: "failed", status: null }

// Best effort (D69): every failure is an outcome, never a throw.
export async function sendPush(
  subscription: StoredSubscription,
  payload: PingPayload,
  deps: PushDeps
): Promise<PushResult> {
  const p256dh = base64urlDecode(subscription.p256dh)
  const auth = base64urlDecode(subscription.auth)
  if (p256dh === null || auth === null) return NO_RESPONSE
  try {
    const body = await encryptPayload(new TextEncoder().encode(JSON.stringify(payload)), {
      p256dh,
      auth,
    })
    const response = await deps.fetchFn(subscription.endpoint, {
      method: "POST",
      // D70: only allowlisted hosts are posted to, so a redirect is never followed elsewhere.
      redirect: "manual",
      headers: {
        authorization: await vapidAuthorization(
          subscription.endpoint,
          deps.keys,
          deps.subject,
          deps.now
        ),
        "content-encoding": "aes128gcm",
        "content-type": "application/octet-stream",
        ttl: String(PUSH_TTL_S),
        urgency: payload.kind === "turn" ? "high" : "normal",
      },
      body,
    })
    const { status } = response
    if (response.ok) return { outcome: "sent", status }
    return { outcome: GONE_STATUSES.has(status) ? "gone" : "failed", status }
  } catch {
    return NO_RESPONSE
  }
}

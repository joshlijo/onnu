import type { PingPayload, PushSubscriptionBody } from "@onnu/protocol"
import type { DeviceSend } from "./push/push-log"
import { sendPush, type PushDeps, type StoredSubscription } from "./push/send-push"
import { vapidKeysFrom, type VapidKeys } from "./push/vapid"

// D69: pings need both keys and the site's https origin (the VAPID sub). Until the first
// deploy sets them, pings are off.
export type PushConfig = { keys: VapidKeys; subject: string }

type PushVars = { VAPID_PRIVATE_KEY?: unknown; VAPID_PUBLIC_KEY?: unknown; PUBLIC_ORIGIN?: unknown }

export function pushConfigFrom(vars: PushVars): PushConfig | null {
  const keys = vapidKeysFrom(vars)
  const subject = vars.PUBLIC_ORIGIN
  if (keys === null || typeof subject !== "string" || !subject.startsWith("https://")) return null
  return { keys, subject }
}

// D70: one subscription per device; a second save replaces the first.
export function savePush(
  sql: SqlStorage,
  tokenHash: string,
  body: PushSubscriptionBody,
  now: number
) {
  sql.exec(
    `INSERT INTO push_subscriptions (token_hash, endpoint, p256dh, auth, created_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (token_hash) DO UPDATE SET endpoint = excluded.endpoint,
        p256dh = excluded.p256dh, auth = excluded.auth, created_at = excluded.created_at`,
    tokenHash,
    body.endpoint,
    body.keys.p256dh,
    body.keys.auth,
    now
  )
}

export function deletePush(sql: SqlStorage, tokenHash: string): void {
  sql.exec("DELETE FROM push_subscriptions WHERE token_hash = ?", tokenHash)
}

type DeviceSubscription = StoredSubscription & { token_hash: string }

// D70: every device of the player gets the ping; a subscription the push service no longer
// knows is deleted, and anything else that goes wrong is only reported back (D83).
export async function pingPlayer(
  sql: SqlStorage,
  playerId: string,
  payload: PingPayload,
  deps: PushDeps
): Promise<DeviceSend[]> {
  const subscriptions = sql
    .exec<DeviceSubscription>(
      `SELECT push_subscriptions.token_hash, endpoint, p256dh, auth FROM push_subscriptions
        JOIN devices ON devices.token_hash = push_subscriptions.token_hash
        WHERE devices.player_id = ?`,
      playerId
    )
    .toArray()
  const sends = await Promise.all(
    subscriptions.map(async (subscription) => ({
      subscription,
      result: await sendPush(subscription, payload, deps),
    }))
  )
  // Only the endpoint that is gone: the device may have saved a new one meanwhile.
  for (const { subscription, result } of sends) {
    if (result.outcome !== "gone") continue
    sql.exec(
      "DELETE FROM push_subscriptions WHERE token_hash = ? AND endpoint = ?",
      subscription.token_hash,
      subscription.endpoint
    )
  }
  return sends.map(({ subscription, result }) => ({ endpoint: subscription.endpoint, ...result }))
}

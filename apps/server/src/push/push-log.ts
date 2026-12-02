import type { PingKind } from "@onnu/protocol"
import type { PushOutcome } from "./send-push"

// D83: what one device's send came to. status is null when no response came back.
export type DeviceSend = { endpoint: string; outcome: PushOutcome; status: number | null }

// The endpoint's path is a capability URL, so only its host is logged (D83).
function hostOf(endpoint: string): string {
  return URL.canParse(endpoint) ? new URL(endpoint).host : "invalid"
}

// D83: one line per Directory ping. null sends means pings are not set up (D69).
export function pushLogLine(kind: PingKind, sends: readonly DeviceSend[] | null): string {
  if (sends === null) return JSON.stringify({ event: "push", kind, pings: "off" })
  return JSON.stringify({
    event: "push",
    kind,
    pings: "on",
    devices: sends.length,
    results: sends.map(({ endpoint, outcome, status }) => ({
      outcome,
      status,
      host: hostOf(endpoint),
    })),
  })
}

// C10: the one place in the server allowed to write to the Workers log.
export function logPush(line: string): void {
  console.log(line)
}

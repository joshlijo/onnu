import { describe, expect, it } from "vitest"
import { pushLogLine } from "../src/push/push-log"

const FCM_ENDPOINT = "https://fcm.googleapis.com/fcm/send/device-secret-path"

describe("D83 the push log line", () => {
  it("says pings are off when they are not set up", () => {
    expect(JSON.parse(pushLogLine("reminder", null))).toEqual({
      event: "push",
      kind: "reminder",
      pings: "off",
    })
  })

  it("counts zero devices when the player has no subscription", () => {
    expect(JSON.parse(pushLogLine("reminder", []))).toEqual({
      event: "push",
      kind: "reminder",
      pings: "on",
      devices: 0,
      results: [],
    })
  })

  it("gives each device's outcome, status and host", () => {
    const line = pushLogLine("turn", [
      { endpoint: FCM_ENDPOINT, outcome: "sent", status: 201 },
      { endpoint: "https://web.push.apple.com/abc", outcome: "failed", status: null },
    ])
    expect(JSON.parse(line)).toEqual({
      event: "push",
      kind: "turn",
      pings: "on",
      devices: 2,
      results: [
        { outcome: "sent", status: 201, host: "fcm.googleapis.com" },
        { outcome: "failed", status: null, host: "web.push.apple.com" },
      ],
    })
  })

  it("never carries the endpoint's path", () => {
    const line = pushLogLine("turn", [{ endpoint: FCM_ENDPOINT, outcome: "gone", status: 410 }])
    expect(line).not.toContain("device-secret-path")
  })

  it("names an endpoint that is not a URL as invalid", () => {
    const line = pushLogLine("ending", [{ endpoint: "not a url", outcome: "failed", status: null }])
    expect(JSON.parse(line)).toMatchObject({ results: [{ host: "invalid" }] })
  })
})

import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { stateWith } from "@onnu/rules/testing"
import { sha256Hex } from "../src/crypto"
import { directoryCalls } from "../src/directory-calls"
import { RoomStore } from "../src/room-store"
import { HOUR_MS } from "../src/schedule/timer-facts"
import { ist } from "./ist"
import {
  FCM,
  fakePushService,
  recordPushLogs,
  testSubscription,
  theDirectory,
  type SentPush,
} from "./push"
import {
  createPlayer,
  createRoom,
  joinRoom,
  roomStub,
  seedRoom,
  setRoomClock,
  type JoinedSocket,
} from "./socket"

// D84: the A8 timeline of 28 Nov 2026. B passes the turn to A at T0 while A's phone is in
// the background; at T0 + 4 h, A gets the reminder. The clock reads a year on, because the
// runtime runs an alarm set in the past at once.
const DEAL = ist("2027-11-28 12:00")
const T0 = DEAL + HOUR_MS
const REMINDER_DUE = T0 + 4 * HOUR_MS
const APP_OPENED = T0 + 2 * HOUR_MS
const APP_HIDDEN = APP_OPENED + 5 * 60_000

type SentPing = { playerId: string; payload: PingPayload }
type Dealt = {
  roomId: string
  a: string
  aToken: string
  phone: JoinedSocket
  laptop: JoinedSocket
}

const alarmAt = (roomId: string) =>
  runInDurableObject(roomStub(roomId), (_room, state) => state.storage.getAlarm())

// R1-R3 stand in for the Directory, so they read what the Room asked it to send.
async function recordRoomPings(roomId: string): Promise<SentPing[]> {
  const sent: SentPing[] = []
  await runInDurableObject(roomStub(roomId), (room) => {
    room.directory = (roomEnv) => ({
      ...directoryCalls(roomEnv),
      ping: (playerId, payload) => {
        sent.push({ playerId, payload })
        return Promise.resolve()
      },
    })
  })
  return sent
}

// A on the phone, B on the laptop. B holds the turn, then plays at T0 with A's page hidden.
async function dealThenPassToA(
  record: (roomId: string, aToken: string) => Promise<void>
): Promise<Dealt> {
  const a = await createPlayer("Player A")
  const b = await createPlayer("Player B")
  const roomId = await createRoom(a.token)
  await seedRoom(roomId, 7)
  await setRoomClock(roomId, DEAL)
  await record(roomId, a.token)
  const phone = await joinRoom(roomId, a.token)
  const laptop = await joinRoom(roomId, b.token)
  for (const socket of [phone, laptop]) {
    socket.send({ type: "presence", visible: true })
    await phone.next("room")
    await laptop.next("room")
  }
  phone.send({ type: "start" })
  await phone.next("state")
  await laptop.next("state")
  await runInDurableObject(roomStub(roomId), (_room, state) => {
    const hands = { [b.playerId]: ["red-1-1", "red-2-1"], [a.playerId]: ["green-1-1", "blue-2-1"] }
    const store = new RoomStore(state.storage)
    store.commit({ game: stateWith({ hands, top: "red-7-1", turn: b.playerId }) })
    // The timer facts must agree with the seeded turn, or B's move looks like A keeping it.
    const facts = store.readTimers()
    if (facts === null) throw new Error("no timer facts after the deal")
    store.saveTimers({ ...facts, turnPlayer: b.playerId, turnStartedAt: DEAL })
  })
  phone.send({ type: "presence", visible: false })
  await laptop.next("room")
  await setRoomClock(roomId, T0)
  laptop.send({ type: "move", move: { type: "play", cardId: "red-1-1" } })
  await laptop.next("state")
  await phone.next("state")
  expect(await alarmAt(roomId)).toBe(REMINDER_DUE)
  return { roomId, a: a.playerId, aToken: a.token, phone, laptop }
}

async function dealWithRecordedPings() {
  let sent: SentPing[] = []
  const dealt = await dealThenPassToA(async (roomId) => {
    sent = await recordRoomPings(roomId)
  })
  expect(sent.map((ping) => [ping.playerId, ping.payload.kind])).toEqual([[dealt.a, "turn"]])
  sent.length = 0
  return { ...dealt, sent }
}

async function runReminderAlarm(roomId: string) {
  expect(await alarmAt(roomId)).toBe(REMINDER_DUE)
  await setRoomClock(roomId, REMINDER_DUE)
  await runDurableObjectAlarm(roomStub(roomId))
}

const kindsSent = (sent: SentPing[]) => sent.map((ping) => [ping.playerId, ping.payload.kind])

describe("D84 the A8 reminder replay", () => {
  it("R1 reminds A after the phone shows the page at 2 h, then hides it", async () => {
    const { roomId, a, phone, laptop, sent } = await dealWithRecordedPings()
    await setRoomClock(roomId, APP_OPENED)
    phone.send({ type: "presence", visible: true })
    await laptop.next("room")
    await setRoomClock(roomId, APP_HIDDEN)
    phone.send({ type: "presence", visible: false })
    await laptop.next("room")
    await runReminderAlarm(roomId)
    expect(kindsSent(sent)).toEqual([[a, "reminder"]])
  })

  it("R2 reminds A after the app opens a new socket at 2 h, then closes it", async () => {
    const { roomId, a, aToken, laptop, sent } = await dealWithRecordedPings()
    await setRoomClock(roomId, APP_OPENED)
    const app = await joinRoom(roomId, aToken)
    app.send({ type: "presence", visible: true })
    await laptop.next("room")
    await setRoomClock(roomId, APP_HIDDEN)
    app.close()
    await laptop.next("room")
    await runReminderAlarm(roomId)
    expect(kindsSent(sent)).toEqual([[a, "reminder"]])
  })

  it("R3 reminds A after the app opens a socket at 2 h and is killed with no close", async () => {
    const { roomId, a, aToken, laptop, sent } = await dealWithRecordedPings()
    await setRoomClock(roomId, APP_OPENED)
    const app = await joinRoom(roomId, aToken)
    app.send({ type: "presence", visible: true })
    await laptop.next("room")
    await runReminderAlarm(roomId)
    expect(kindsSent(sent)).toEqual([[a, "reminder"]])
  })

  it("R4 the alarm's reminder reaches A's phone through the real Directory", async () => {
    const phoneEndpoint = `${FCM}r4-phone`
    let pushes: SentPush[] = []
    let lines: unknown[] = []
    const { roomId, phone, laptop } = await dealThenPassToA(async (_roomId, aToken) => {
      pushes = await fakePushService(() => 201)
      lines = await recordPushLogs()
      await theDirectory().savePush(await sha256Hex(aToken), await testSubscription(phoneEndpoint))
    })
    // Nobody is connected when the alarm runs, as on 28 Nov with the phone asleep.
    phone.close()
    laptop.close()
    await expect
      .poll(() => runInDurableObject(roomStub(roomId), (_room, state) => state.getWebSockets()))
      .toHaveLength(0)
    await runReminderAlarm(roomId)
    await expect.poll(() => pushes.length).toBe(2)
    expect(pushes.map((push) => [push.url, push.headers.get("urgency")])).toEqual([
      [phoneEndpoint, "high"],
      [phoneEndpoint, "normal"],
    ])
    expect(lines).toEqual(
      ["turn", "reminder"].map((kind) => ({
        event: "push",
        kind,
        pings: "on",
        devices: 1,
        results: [{ outcome: "sent", status: 201, host: "fcm.googleapis.com" }],
      }))
    )
  })
})

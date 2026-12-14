import { describe, expect, it } from "vitest"
import { RoomConnection } from "../src/room/room-connection"
import {
  PENDING_TIMEOUT_MS,
  RECONNECT_FIRST_MS,
  RECONNECT_MAX_MS,
  TRY_AGAIN_MS,
  HEARTBEAT_MS,
  PONG_TIMEOUT_MS,
  roomSocketUrl,
} from "../src/room/room-socket"
import { FakeSocket, ManualScheduler } from "./fake-socket"
import { errorFrame, roomFrame, stateFrame } from "./frames"

const ROOM_ID = "abcdefghijklmnopqrstuv"
const TOKEN = "test-token"
const HELLO = { type: "hello", token: TOKEN }
const DRAW = { type: "move", move: { type: "draw" } } as const

function setUp() {
  const sockets: FakeSocket[] = []
  const scheduler = new ManualScheduler()
  const page = { visible: true }
  const connection = new RoomConnection({
    roomId: ROOM_ID,
    token: TOKEN,
    visible: () => page.visible,
    url: roomSocketUrl({ protocol: "http:", host: "localhost:5173" }, ROOM_ID),
    schedule: scheduler.schedule,
    openSocket: (url) => {
      const socket = new FakeSocket(url)
      sockets.push(socket)
      return socket
    },
  })
  connection.connect()
  function latest(): FakeSocket {
    const socket = sockets.at(-1)
    if (socket === undefined) throw new Error("no socket opened")
    return socket
  }
  return { connection, sockets, scheduler, latest, page }
}

function openWithState(seq: number) {
  const setup = setUp()
  setup.latest().emit("open")
  setup.latest().receive(stateFrame(seq))
  return setup
}

describe("D48 roomSocketUrl", () => {
  it("uses ws under http and wss under https", () => {
    expect(roomSocketUrl({ protocol: "http:", host: "localhost:5173" }, ROOM_ID)).toBe(
      `ws://localhost:5173/api/rooms/${ROOM_ID}/ws`
    )
    expect(roomSocketUrl({ protocol: "https:", host: "onnu.example" }, ROOM_ID)).toBe(
      `wss://onnu.example/api/rooms/${ROOM_ID}/ws`
    )
  })
})

describe("D48 RoomConnection", () => {
  it("sends hello with the token on open", () => {
    const { connection, latest } = setUp()
    expect(connection.getModel().status).toBe("connecting")
    latest().emit("open")
    expect(latest().sent).toEqual([HELLO])
    expect(connection.getModel().status).toBe("open")
  })

  it("reconnects after an unexpected close and says hello again", () => {
    const { connection, sockets, scheduler, latest } = setUp()
    const delays: (number | undefined)[] = []
    for (let attempt = 0; attempt < 6; attempt++) {
      latest().emit("close", { code: 1006 })
      expect(connection.getModel().status).toBe("reconnecting")
      delays.push(scheduler.runNext())
    }
    expect(delays).toEqual([500, 1000, 2000, 4000, 8000, 8000])
    expect(RECONNECT_FIRST_MS).toBe(500)
    expect(RECONNECT_MAX_MS).toBe(8000)
    latest().emit("open")
    expect(latest().sent).toEqual([HELLO])
    expect(sockets).toHaveLength(7)
    latest().emit("close", { code: 1006 })
    expect(scheduler.runNext()).toBe(RECONNECT_FIRST_MS)
  })

  it("stops on close 4401 with status unknown-token", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("open")
    latest().emit("close", { code: 4401 })
    expect(connection.getModel().status).toBe("unknown-token")
    expect(scheduler.pending()).toHaveLength(0)
  })

  it("stops on close 4404 with status room-not-found", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("close", { code: 4404 })
    expect(connection.getModel().status).toBe("room-not-found")
    expect(scheduler.pending()).toHaveLength(0)
  })

  it("D87 locks End game until the answer arrives, so a double tap sends it once", () => {
    const { connection, latest } = openWithState(5)
    connection.send({ type: "end-game" })
    connection.send({ type: "end-game" })
    expect(latest().sent).toEqual([HELLO, { type: "end-game" }])
    expect(connection.getModel().pending).toBe(true)
  })

  it("locks moves until a newer state or an error arrives", () => {
    const { connection, latest } = openWithState(5)
    connection.send(DRAW)
    connection.send(DRAW)
    expect(latest().sent).toEqual([HELLO, DRAW])
    expect(connection.getModel().pending).toBe(true)
    latest().receive(stateFrame(6))
    expect(connection.getModel().pending).toBe(false)
    connection.send(DRAW)
    latest().receive(errorFrame("not_your_turn"))
    expect(connection.getModel().pending).toBe(false)
    connection.send(DRAW)
    expect(latest().sent).toEqual([HELLO, DRAW, DRAW, DRAW])
  })

  it("does not resend a move after a reconnect", () => {
    const { connection, scheduler, latest } = openWithState(5)
    connection.send(DRAW)
    latest().emit("close", { code: 1006 })
    scheduler.runNext()
    latest().emit("open")
    expect(latest().sent).toEqual([HELLO])
    latest().receive(stateFrame(5))
    expect(connection.getModel().pending).toBe(false)
  })

  it("a frame lost to a dropped socket does not stay locked", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.send({ type: "start" })
    latest().emit("close", { code: 1006 })
    expect(connection.getModel().pending).toBe(false)
    scheduler.runNext()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.send({ type: "start" })
    expect(latest().sent).toContainEqual({ type: "start" })
  })

  it("sends nothing while the socket is not open", () => {
    const { connection, latest } = setUp()
    connection.send(DRAW)
    expect(latest().sent).toEqual([])
    expect(connection.getModel().pending).toBe(false)
  })

  it("re-sends a frame once after try_again, then keeps the error", () => {
    const { connection, scheduler, latest } = openWithState(5)
    connection.send({ type: "start" })
    latest().receive(errorFrame("try_again"))
    expect(connection.getModel().error).toBeNull()
    expect(scheduler.runDelay(TRY_AGAIN_MS)).toBe(true)
    expect(latest().sent).toEqual([HELLO, { type: "start" }, { type: "start" }])
    latest().receive(errorFrame("try_again"))
    expect(connection.getModel().error).toEqual(errorFrame("try_again"))
    expect(connection.getModel().pending).toBe(false)
    expect(scheduler.pending()).toHaveLength(0)
  })

  it("re-sends the hello after try_again on hello", () => {
    const { scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(errorFrame("try_again"))
    scheduler.runNext()
    expect(latest().sent).toEqual([HELLO, HELLO])
  })

  it("tells subscribers about each change", () => {
    const { connection, latest } = setUp()
    let calls = 0
    const unsubscribe = connection.subscribe(() => {
      calls++
    })
    latest().emit("open")
    latest().receive(stateFrame(1))
    unsubscribe()
    latest().receive(stateFrame(2))
    expect(calls).toBe(2)
  })

  it("a set-rules answer (a room frame) unlocks the lobby", () => {
    const { connection, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.send({
      type: "set-rules",
      rules: { stacking: false, catchPenalty: 4, signatureCards: true },
    })
    expect(connection.getModel().pending).toBe(true)
    latest().receive(
      roomFrame({ rules: { stacking: false, catchPenalty: 4, signatureCards: true } })
    )
    expect(connection.getModel().pending).toBe(false)
  })

  it("someone else's room frame does not unlock a move", () => {
    const { connection, latest } = openWithState(5)
    connection.send(DRAW)
    latest().receive(roomFrame())
    expect(connection.getModel().pending).toBe(true)
  })

  it("a frame left unanswered reconnects and says hello again (D48 dead socket)", () => {
    const { connection, scheduler, sockets, latest } = openWithState(5)
    connection.send(DRAW)
    expect(scheduler.runNext()).toBe(PENDING_TIMEOUT_MS)
    expect(sockets[0]?.closed).toBe(true)
    expect(connection.getModel().status).toBe("reconnecting")
    expect(connection.getModel().pending).toBe(false)
    scheduler.runNext()
    latest().emit("open")
    expect(latest().sent).toEqual([HELLO])
  })

  it("an answer in time cancels the watchdog", () => {
    const { connection, scheduler, latest } = openWithState(5)
    connection.send(DRAW)
    latest().receive(stateFrame(6))
    expect(scheduler.pending()).toHaveLength(0)
  })

  it("waking with a frame waiting reconnects at once; with nothing waiting it does nothing", () => {
    const idle = openWithState(5)
    idle.connection.wake()
    expect(idle.connection.getModel().status).toBe("open")
    const waiting = openWithState(5)
    waiting.connection.send(DRAW)
    waiting.connection.wake()
    expect(waiting.sockets[0]?.closed).toBe(true)
    expect(waiting.connection.getModel().status).toBe("reconnecting")
  })

  it("a second try_again on hello reconnects with backoff instead of waiting for ever", () => {
    const { connection, scheduler, sockets, latest } = setUp()
    latest().emit("open")
    latest().receive(errorFrame("try_again"))
    scheduler.runNext()
    latest().receive(errorFrame("try_again"))
    expect(sockets[0]?.closed).toBe(true)
    expect(connection.getModel().status).toBe("reconnecting")
    expect(scheduler.runNext()).toBe(RECONNECT_FIRST_MS)
    expect(sockets).toHaveLength(2)
  })

  it("dispose closes the socket and cancels any retry", () => {
    const { connection, sockets, scheduler, latest } = setUp()
    latest().emit("close", { code: 1006 })
    connection.dispose()
    expect(scheduler.pending()).toHaveLength(0)
    const open = setUp()
    open.latest().emit("open")
    open.connection.dispose()
    expect(open.latest().closed).toBe(true)
    open.latest().emit("close", { code: 1006 })
    expect(open.scheduler.pending()).toHaveLength(0)
    expect(sockets).toHaveLength(1)
  })
})

describe("D63 presence", () => {
  const presence = (visible: boolean) => ({ type: "presence", visible })

  it("sends presence once the hello is answered, after a reconnect too", () => {
    const { scheduler, latest, page } = setUp()
    latest().emit("open")
    expect(latest().sent).toEqual([HELLO])
    latest().receive(roomFrame())
    latest().receive(roomFrame())
    expect(latest().sent).toEqual([HELLO, presence(true)])
    latest().emit("close", { code: 1006 })
    page.visible = false
    scheduler.runNext()
    latest().emit("open")
    latest().receive(roomFrame())
    expect(latest().sent).toEqual([HELLO, presence(false)])
  })

  it("a hello answered with try_again sends no presence", () => {
    const { latest } = setUp()
    latest().emit("open")
    latest().receive(errorFrame("try_again"))
    expect(latest().sent).toEqual([HELLO])
  })

  it("setVisible sends a presence frame and never locks moves", () => {
    const { connection, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.setVisible(false)
    connection.setVisible(false)
    expect(connection.getModel().pending).toBe(false)
    connection.send(DRAW)
    expect(latest().sent).toEqual([HELLO, presence(true), presence(false), DRAW])
  })

  it("setVisible while reconnecting sends nothing, and the next hello carries the current visibility", () => {
    const { connection, scheduler, latest, page } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    latest().emit("close", { code: 1006 })
    page.visible = false
    connection.setVisible(false)
    const dropped = latest()
    scheduler.runNext()
    expect(dropped.sent).toEqual([HELLO, presence(true)])
    latest().emit("open")
    latest().receive(roomFrame())
    expect(latest().sent).toEqual([HELLO, presence(false)])
  })

  it("a presence frame is never what try_again re-sends", () => {
    const { connection, scheduler, latest } = openWithState(5)
    latest().receive(roomFrame())
    connection.send({ type: "start" })
    connection.setVisible(false)
    latest().receive(errorFrame("try_again"))
    scheduler.runDelay(TRY_AGAIN_MS)
    expect(latest().sent.at(-1)).toEqual({ type: "start" })
  })
})

describe("A59 a socket that cannot be trusted yet, or any more", () => {
  it("sends no move before the hello is answered", () => {
    const { connection, latest } = setUp()
    latest().emit("open")
    connection.send(DRAW)
    expect(latest().sent).toEqual([HELLO])
    expect(connection.getModel().pending).toBe(false)
  })

  it("reconnects when a heartbeat gets no answer", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    const dead = latest()
    scheduler.runDelay(HEARTBEAT_MS)
    expect(scheduler.runDelay(PONG_TIMEOUT_MS)).toBe(true)
    expect(dead.closed).toBe(true)
    expect(connection.getModel().status).toBe("reconnecting")
  })

  it("keeps the socket when the heartbeat is answered", () => {
    const { scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    scheduler.runDelay(HEARTBEAT_MS)
    latest().receive({ type: "pong" })
    expect(scheduler.runDelay(PONG_TIMEOUT_MS)).toBe(false)
    expect(latest().closed).toBe(false)
  })

  it("probes an idle socket on waking", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.wake()
    expect(latest().sent.at(-1)).toEqual({ type: "ping" })
    expect(scheduler.runDelay(PONG_TIMEOUT_MS)).toBe(true)
    expect(latest().closed).toBe(true)
  })
})

describe("A15 heartbeat", () => {
  const PING = { type: "ping" }

  it("a visible page sends a heartbeat every 30 seconds", () => {
    const { scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    expect(scheduler.runDelay(HEARTBEAT_MS)).toBe(true)
    expect(scheduler.runDelay(HEARTBEAT_MS)).toBe(true)
    expect(latest().sent).toEqual([HELLO, { type: "presence", visible: true }, PING, PING])
  })

  it("a hidden page sends none, and a closed socket stops them", () => {
    const { connection, scheduler, latest } = setUp()
    latest().emit("open")
    latest().receive(roomFrame())
    connection.setVisible(false)
    expect(scheduler.runDelay(HEARTBEAT_MS)).toBe(false)
    connection.setVisible(true)
    latest().emit("close", { code: 1006 })
    expect(scheduler.runDelay(HEARTBEAT_MS)).toBe(false)
  })
})

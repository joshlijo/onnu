import { env, exports } from "cloudflare:workers"
import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"

async function connect(room: string): Promise<WebSocket> {
  const response = await exports.default.fetch(`https://spike.test/${room}`, {
    headers: { Upgrade: "websocket" },
  })
  const socket = response.webSocket
  if (socket === null) {
    throw new Error(`expected a WebSocket, got status ${String(response.status)}`)
  }
  socket.accept()
  return socket
}

function nextMessage(socket: WebSocket): Promise<string> {
  return new Promise((resolve) => {
    socket.addEventListener(
      "message",
      (event) => {
        resolve(typeof event.data === "string" ? event.data : "binary")
      },
      { once: true }
    )
  })
}

async function sendAndReceive(socket: WebSocket, text: string): Promise<string> {
  const reply = nextMessage(socket)
  socket.send(text)
  return reply
}

function stubFor(room: string): DurableObjectStub {
  return env.SPIKE_ROOM.get(env.SPIKE_ROOM.idFromName(`/${room}`))
}

describe("D21 spike: Durable Object WebSocket and alarm", () => {
  it("echoes text over a WebSocket", async () => {
    const socket = await connect("room-a")
    expect(await sendAndReceive(socket, "hello")).toBe("echo:hello")
    socket.close()
  })

  it("refuses a request without a WebSocket upgrade", async () => {
    const response = await exports.default.fetch("https://spike.test/room-b")
    expect(response.status).toBe(426)
  })

  it("rejects an alarm delay outside 1 to 600 seconds", async () => {
    const socket = await connect("room-c")
    expect(await sendAndReceive(socket, "alarm:10")).toBe("echo:alarm:10")
    expect(await sendAndReceive(socket, "alarm:600001")).toBe("echo:alarm:600001")
    expect(await runDurableObjectAlarm(stubFor("room-c"))).toBe(false)
    socket.close()
  })

  it("accepts a five-minute alarm", async () => {
    const socket = await connect("room-f")
    expect(await sendAndReceive(socket, "alarm:300000")).toBe("alarm-set")
    socket.close()
  })

  it("fires an alarm, logs it in SQLite and tells connected sockets", async () => {
    const socket = await connect("room-d")
    expect(await sendAndReceive(socket, "alarm:1000")).toBe("alarm-set")

    const fired = nextMessage(socket)
    expect(await runDurableObjectAlarm(stubFor("room-d"))).toBe(true)
    expect(await fired).toBe("alarm-fired")

    const count = await runInDurableObject(stubFor("room-d"), (_instance, state) => {
      const row = state.storage.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM alarm_log").one()
      return row.n
    })
    expect(count).toBe(1)
    socket.close()
  })

  it("keeps a pending alarm when the object is evicted with nobody connected", async () => {
    const socket = await connect("room-e")
    expect(await sendAndReceive(socket, "alarm:60000")).toBe("alarm-set")
    socket.close()
    await evictDurableObject(stubFor("room-e"), { webSockets: "close" })

    expect(await runDurableObjectAlarm(stubFor("room-e"))).toBe(true)
    const count = await runInDurableObject(stubFor("room-e"), (_instance, state) => {
      return state.storage.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM alarm_log").one().n
    })
    expect(count).toBe(1)
  })
})

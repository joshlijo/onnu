import { describe, expect, it } from "vitest"
import { parseRoute, roomPath } from "../src/route"

const ROOM_ID = "abcdefghijklmnopqrstuv"

describe("D47 routes", () => {
  it("/ is home", () => {
    expect(parseRoute("/")).toEqual({ name: "home" })
  })

  it("/r/<22-char id> is that room", () => {
    expect(parseRoute(`/r/${ROOM_ID}`)).toEqual({ name: "room", roomId: ROOM_ID })
  })

  it("a malformed room id routes home", () => {
    expect(parseRoute("/r/abc")).toEqual({ name: "home" })
    expect(parseRoute(`/r/${ROOM_ID}x`)).toEqual({ name: "home" })
    expect(parseRoute("/r/abcdefghijklmnopqrst.!")).toEqual({ name: "home" })
  })

  it("an unknown path routes home", () => {
    expect(parseRoute("/settings")).toEqual({ name: "home" })
    expect(parseRoute(`/r/${ROOM_ID}/extra`)).toEqual({ name: "home" })
  })

  it("/link is the link route", () => {
    expect(parseRoute("/link")).toEqual({ name: "link" })
    expect(parseRoute("/link/extra")).toEqual({ name: "home" })
  })

  it("roomPath builds /r/<id>", () => {
    expect(roomPath(ROOM_ID)).toBe(`/r/${ROOM_ID}`)
  })

  it("/scenes is the D128 check page", () => {
    expect(parseRoute("/scenes")).toEqual({ name: "scenes" })
    expect(parseRoute("/scenes/extra")).toEqual({ name: "home" })
  })
})

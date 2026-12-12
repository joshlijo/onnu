import { describe, expect, it, vi } from "vitest"
import { goBack, navigate, parseRoute, roomPath, seedBackStack } from "../src/route"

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

describe("D171 profile routes", () => {
  it("parses the profile and its screens", () => {
    expect(parseRoute("/me")).toEqual({ name: "me" })
    expect(parseRoute("/me/album")).toEqual({ name: "album" })
    expect(parseRoute("/me/rules")).toEqual({ name: "rules" })
    expect(parseRoute("/me/score")).toEqual({ name: "score" })
  })

  it("D188: all games has its own address", () => {
    expect(parseRoute("/games")).toEqual({ name: "games" })
  })

  it("D191: Link a device has an address, apart from the scanned /link", () => {
    expect(parseRoute("/me/link")).toEqual({ name: "device" })
    expect(parseRoute("/link")).toEqual({ name: "link" })
  })

  it("goBack steps back through a page the app pushed", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined)
    navigate("/me")
    goBack("/")
    expect(back).toHaveBeenCalledOnce()
    window.dispatchEvent(new PopStateEvent("popstate"))
    back.mockRestore()
  })

  it("a double tap steps back once, so the second tap cannot leave the app", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined)
    navigate("/me")
    goBack("/")
    goBack("/")
    expect(back).toHaveBeenCalledOnce()
    // Once the browser has moved, the next tap works again.
    window.dispatchEvent(new PopStateEvent("popstate"))
    goBack("/")
    expect(back).toHaveBeenCalledTimes(2)
    window.dispatchEvent(new PopStateEvent("popstate"))
    back.mockRestore()
  })

  it("goBack on a page opened directly goes to its parent without leaving the app", () => {
    window.history.replaceState(null, "", "/me/album")
    const back = vi.spyOn(window.history, "back")
    goBack("/me")
    expect(back).not.toHaveBeenCalled()
    expect(window.location.pathname).toBe("/me")
    back.mockRestore()
  })
})

describe("D171 the edit address", () => {
  it("parses it", () => {
    expect(parseRoute("/me/edit")).toEqual({ name: "edit" })
  })
})

describe("D177 the welcome address", () => {
  it("parses it", () => {
    expect(parseRoute("/hi")).toEqual({ name: "hi" })
  })
})

describe("D171 the note's address", () => {
  it("parses it", () => {
    expect(parseRoute("/me/note")).toEqual({ name: "note" })
  })
})

describe("D238 pages behind a direct open", () => {
  function open(path: string): void {
    window.history.replaceState(null, "", path)
  }

  it.each([
    ["/me", ["/me"]],
    ["/me/score", ["/me", "/me/score"]],
  ])("puts Home under %s", (path, pushed) => {
    open(path)
    const push = vi.spyOn(window.history, "pushState")
    const replace = vi.spyOn(window.history, "replaceState")
    seedBackStack()
    expect(replace.mock.calls.map((call) => call[2])).toEqual(["/"])
    expect(push.mock.calls.map((call) => call[2])).toEqual(pushed)
    expect(window.location.pathname).toBe(path)
    push.mockRestore()
    replace.mockRestore()
  })

  it.each(["/", `/r/${ROOM_ID}`, "/link"])("leaves %s alone", (path) => {
    open(path)
    const push = vi.spyOn(window.history, "pushState")
    seedBackStack()
    expect(push).not.toHaveBeenCalled()
    push.mockRestore()
  })

  it("does nothing on a page the app pushed, as after a reload", () => {
    open("/")
    navigate("/me")
    const push = vi.spyOn(window.history, "pushState")
    seedBackStack()
    expect(push).not.toHaveBeenCalled()
    push.mockRestore()
  })
})

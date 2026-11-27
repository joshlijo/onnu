import { describe, expect, it } from "vitest"
import { forgetToken, readToken, saveToken, TOKEN_KEY } from "../src/device-token"

describe("D35 device token", () => {
  it("saves, reads and forgets the token under onnu.token", () => {
    const storage = window.localStorage
    expect(readToken(storage)).toBeNull()
    saveToken(storage, "test-token")
    expect(TOKEN_KEY).toBe("onnu.token")
    expect(storage.getItem("onnu.token")).toBe("test-token")
    expect(readToken(storage)).toBe("test-token")
    forgetToken(storage)
    expect(readToken(storage)).toBeNull()
  })
})

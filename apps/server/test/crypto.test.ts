import { describe, expect, it } from "vitest"
import { ID_BYTES, ROOM_ID_PATTERN } from "../src/constants"
import { cryptoRng, randomId, sha256Hex } from "../src/crypto"

const SAMPLES = 1000

describe("D29 server randomness", () => {
  it("cryptoRng gives values in [0, 1)", () => {
    const values = Array.from({ length: SAMPLES }, () => cryptoRng())
    for (const value of values) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
    expect(new Set(values).size).toBeGreaterThan(SAMPLES / 2)
  })

  it("a 16-byte id is 22 base64url characters", () => {
    const id = randomId(ID_BYTES)
    expect(id).toHaveLength(22)
    expect(id).toMatch(ROOM_ID_PATTERN)
  })

  it("two ids differ", () => {
    expect(randomId(ID_BYTES)).not.toBe(randomId(ID_BYTES))
  })

  it("sha256Hex matches the standard test vector", async () => {
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    )
  })
})

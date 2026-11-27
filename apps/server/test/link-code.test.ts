import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { sha256Hex } from "../src/crypto"
import {
  CROCKFORD,
  LINK_CODE_LENGTH,
  LINK_CODE_TTL_MS,
  newLinkCode,
  normaliseLinkCode,
} from "../src/link-code"
import { theDirectory } from "./push"

const SAMPLES = 200

async function setDirectoryClock(now: number): Promise<void> {
  await runInDurableObject(theDirectory(), (directory) => {
    directory.now = () => now
  })
}

describe("D76 link codes", () => {
  it("a code is 8 Crockford symbols", () => {
    const codes = Array.from({ length: SAMPLES }, () => newLinkCode())
    for (const code of codes) {
      expect(code).toHaveLength(LINK_CODE_LENGTH)
      expect(code).toMatch(new RegExp(`^[${CROCKFORD}]+$`))
    }
    expect(new Set(codes).size).toBe(SAMPLES)
    expect(CROCKFORD).toHaveLength(32)
  })

  it("normalising ignores case and the dash, and reads I, L and O as digits", () => {
    expect(normaliseLinkCode("k7qd-92xm")).toBe("K7QD92XM")
    expect(normaliseLinkCode(" K7QD 92XM ")).toBe("K7QD92XM")
    expect(normaliseLinkCode("ilo0-1234")).toBe("11001234")
    expect(normaliseLinkCode("K7QD-92X")).toBeNull()
    expect(normaliseLinkCode("K7QD-92XMA")).toBeNull()
    expect(normaliseLinkCode("K7QD-92XU")).toBeNull()
    expect(normaliseLinkCode("")).toBeNull()
  })

  it("a code links a new device to the same player", async () => {
    const directory = theDirectory()
    const { playerId } = await directory.createPlayer("Player A", "cat")
    const { code } = await directory.createLinkCode(playerId)
    const linked = await directory.redeemLinkCode(code.toLowerCase())
    expect(linked?.playerId).toBe(playerId)
    expect(await directory.findPlayer(await sha256Hex(linked?.token ?? ""))).toMatchObject({
      id: playerId,
    })
  })

  it("a code works once", async () => {
    const directory = theDirectory()
    const { playerId } = await directory.createPlayer("Player A", "cat")
    const { code } = await directory.createLinkCode(playerId)
    expect(await directory.redeemLinkCode(code)).not.toBeNull()
    expect(await directory.redeemLinkCode(code)).toBeNull()
  })

  it("a code expires after 5 minutes", async () => {
    const directory = theDirectory()
    await setDirectoryClock(1_000_000)
    const { playerId } = await directory.createPlayer("Player A", "cat")
    const first = await directory.createLinkCode(playerId)
    const second = await directory.createLinkCode(playerId)
    expect(first.expiresAt).toBe(1_000_000 + LINK_CODE_TTL_MS)
    await setDirectoryClock(1_000_000 + LINK_CODE_TTL_MS - 1)
    expect(await directory.redeemLinkCode(first.code)).not.toBeNull()
    await setDirectoryClock(1_000_000 + LINK_CODE_TTL_MS)
    expect(await directory.redeemLinkCode(second.code)).toBeNull()
    const left = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql.exec("SELECT * FROM link_codes").toArray()
    )
    expect(left).toEqual([])
  })

  it("only the code's hash is stored", async () => {
    const directory = theDirectory()
    const { playerId } = await directory.createPlayer("Player A", "cat")
    const { code } = await directory.createLinkCode(playerId)
    const rows = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql.exec("SELECT * FROM link_codes").toArray()
    )
    const values = rows.flatMap((row) => Object.values(row))
    expect(values).not.toContain(code)
    expect(values).toContain(await sha256Hex(code))
  })
})

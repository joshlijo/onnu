import { render } from "@testing-library/react"
import { encode } from "uqr"
import { describe, expect, it } from "vitest"
import { QrCode } from "../src/ui/qr-code"

const TEXT = "https://onnu.test/link#K7QD92XM"

describe("D78 QR code", () => {
  it("D78 draws one rect per dark module and no inline HTML", () => {
    const { container } = render(<QrCode text={TEXT} size={200} />)
    const dark = encode(TEXT, { border: 0 }).data.flat().filter(Boolean).length
    expect(container.querySelectorAll("rect.qr-module")).toHaveLength(dark)
    expect(container.querySelector("foreignObject, image, script")).toBeNull()
    expect(container.innerHTML).not.toMatch(/gradient|blur/i)
  })
})

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { PresenceDot } from "../src/ui/presence-dot"

describe("D64 presence dot", () => {
  it("a filled dot when here, a ring when away", () => {
    const { unmount } = render(<PresenceDot here={true} />)
    expect(screen.getByTestId("presence-dot").dataset.here).toBe("true")
    expect(screen.getByTestId("presence-dot").textContent).toBe("here")
    unmount()
    render(<PresenceDot here={false} />)
    expect(screen.getByTestId("presence-dot").dataset.here).toBe("false")
    expect(screen.getByTestId("presence-dot").textContent).toBe("away")
  })
})

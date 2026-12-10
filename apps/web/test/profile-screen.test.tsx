import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { PROFILE } from "../src/content/profile"
import { ProfileScreen } from "../src/screens/profile-screen"

const ME = { id: "p1", name: "Player A", avatar: "cat", pair: null }

function renderProfile(overrides: Partial<Parameters<typeof ProfileScreen>[0]> = {}) {
  return render(
    <ProfileScreen
      me={ME}
      onBack={() => undefined}
      onOpen={() => undefined}
      onLinkDevice={() => undefined}
      onAddToHome={() => undefined}
      pings={null}
      scoreTile={null}
      {...overrides}
    />
  )
}

describe("D170 profile", () => {
  it("shows your name and only the two tiles built so far", () => {
    const onOpen = vi.fn()
    renderProfile({ onOpen })
    expect(screen.getByText("Player A")).not.toBeNull()
    const tiles = within(screen.getByTestId("tiles")).getAllByRole("button")
    expect(tiles).toHaveLength(2)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(PROFILE.album) }))
    expect(onOpen).toHaveBeenLastCalledWith("/me/album")
    fireEvent.click(screen.getByRole("button", { name: new RegExp(PROFILE.rules) }))
    expect(onOpen).toHaveBeenLastCalledWith("/me/rules")
  })

  it("links a device from the settings list", () => {
    const onLinkDevice = vi.fn()
    renderProfile({ onLinkDevice })
    fireEvent.click(screen.getByTestId("link-device-open"))
    expect(onLinkDevice).toHaveBeenCalledOnce()
  })

  it("offers Add to home screen only where there is something to add", () => {
    const onAddToHome = vi.fn()
    const { unmount } = renderProfile({ onAddToHome })
    fireEvent.click(screen.getByTestId("add-to-home"))
    expect(onAddToHome).toHaveBeenCalledOnce()
    unmount()
    renderProfile({ onAddToHome: null })
    expect(screen.queryByTestId("add-to-home")).toBeNull()
  })

  it("goes back from the header", () => {
    const onBack = vi.fn()
    renderProfile({ onBack })
    fireEvent.click(screen.getByTestId("back"))
    expect(onBack).toHaveBeenCalledOnce()
  })
})

describe("D216 the Score tile on the profile", () => {
  it("comes first", () => {
    renderProfile({ scoreTile: <button type="button">the score</button> })
    const [first] = within(screen.getByTestId("tiles")).getAllByRole("button")
    expect(first?.textContent).toBe("the score")
  })
})

describe("D170 editing from the profile", () => {
  it("opens Edit from the button beside your name", () => {
    const onOpen = vi.fn()
    renderProfile({ onOpen })
    fireEvent.click(screen.getByTestId("edit-me"))
    expect(onOpen).toHaveBeenLastCalledWith("/me/edit")
  })
})

describe("D170 the pet name line", () => {
  const pair = {
    partnerId: "b",
    partnerName: "Player B",
    youCall: "Pet B",
    theyCall: "Pet A",
    hasNote: false,
  }

  it("says what your partner calls you", () => {
    renderProfile({ me: { ...ME, pair } })
    expect(screen.getByText(PROFILE.petLine("Pet B", "Pet A"))).not.toBeNull()
  })

  it("is not there outside a pair", () => {
    renderProfile()
    expect(screen.queryByTestId("pet-line")).toBeNull()
  })
})

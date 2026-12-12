import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import type { ClientFrame, RoomFrame } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { LobbyScreen } from "../src/screens/lobby-screen"
import { PLAYER_A, PLAYER_B, roomFrame } from "./frames"

const PLAYER_C = { id: "c", name: "Player C", avatar: "fox", here: false }

function renderLobby(room: RoomFrame, meId: string) {
  const sent: ClientFrame[] = []
  const me = [...room.seats, ...room.waiting].find((member) => member.id === meId) ?? PLAYER_A
  render(
    <LobbyScreen
      room={room}
      me={{ ...me, pair: null }}
      send={(frame) => sent.push(frame)}
      pending={false}
    />
  )
  return sent
}

function isDisabled(testId: string): boolean {
  const element = screen.getByTestId(testId)
  return (
    (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) &&
    element.disabled
  )
}

describe("D43 lobby", () => {
  it("only the host sees Start", () => {
    renderLobby(roomFrame(), "a")
    expect(screen.queryByTestId("start")).not.toBeNull()
  })

  it("a guest does not see Start", () => {
    renderLobby(roomFrame(), "b")
    expect(screen.queryByTestId("start")).toBeNull()
  })

  it("Start is disabled with one seat", () => {
    renderLobby(roomFrame({ seats: [PLAYER_A] }), "a")
    expect(isDisabled("start")).toBe(true)
  })

  it("Start sends {type: start}", () => {
    const sent = renderLobby(roomFrame(), "a")
    fireEvent.click(screen.getByTestId("start"))
    expect(sent).toEqual([{ type: "start" }])
  })

  it("a rules change sends set-rules with all three rules", () => {
    const sent = renderLobby(roomFrame(), "a")
    fireEvent.click(screen.getByTestId("rule-stacking"))
    fireEvent.click(screen.getByTestId("rule-catch-2"))
    fireEvent.click(screen.getByTestId("rule-signature"))
    expect(sent).toEqual([
      { type: "set-rules", rules: { stacking: false, catchPenalty: 4, signatureCards: true } },
      { type: "set-rules", rules: { stacking: true, catchPenalty: 2, signatureCards: true } },
      { type: "set-rules", rules: { stacking: true, catchPenalty: 4, signatureCards: false } },
    ])
  })

  it("a guest sees the rules but cannot change them", () => {
    const sent = renderLobby(roomFrame(), "b")
    for (const id of ["rule-stacking", "rule-catch-2", "rule-catch-4", "rule-signature"]) {
      expect(isDisabled(id)).toBe(true)
    }
    fireEvent.click(screen.getByTestId("rule-stacking"))
    expect(sent).toEqual([])
  })

  it("lists waiting members apart from seats", () => {
    renderLobby(roomFrame({ seats: [PLAYER_A, PLAYER_B], waiting: [PLAYER_C] }), "a")
    const seats = screen.getByTestId("seats")
    const waiting = screen.getByTestId("waiting")
    expect(within(seats).getAllByRole("listitem")).toHaveLength(2)
    expect(within(waiting).getAllByRole("listitem")).toHaveLength(1)
    expect(waiting.textContent).toContain("Player C")
    expect(seats.textContent).not.toContain("Player C")
  })

  it("marks the host's seat", () => {
    renderLobby(roomFrame(), "b")
    const hostSeat = within(screen.getByTestId("seats")).getAllByRole("listitem")[0]
    expect(hostSeat?.querySelector("[data-testid='host-mark']")).not.toBeNull()
  })

  it("Copy link says it cannot copy where the clipboard is missing (plain http)", async () => {
    const original = Object.getOwnPropertyDescriptor(window.navigator, "clipboard")
    Object.defineProperty(window.navigator, "clipboard", { value: undefined, configurable: true })
    try {
      renderLobby(roomFrame(), "a")
      fireEvent.click(screen.getByTestId("copy-link"))
      await waitFor(() => {
        expect(screen.getByTestId("copy-link").textContent).toBe("Can't copy here")
      })
    } finally {
      if (original !== undefined) Object.defineProperty(window.navigator, "clipboard", original)
    }
  })

  it("each seat shows its presence dot", () => {
    renderLobby(roomFrame({ seats: [{ ...PLAYER_A, here: true }, PLAYER_B] }), "a")
    const dots = within(screen.getByTestId("seats")).getAllByTestId("presence-dot")
    expect(dots.map((dot) => dot.dataset.here)).toEqual(["true", "false"])
  })
})

describe("D86 the lobby menu", () => {
  it("the menu has Home and no End game, even for the host", () => {
    renderLobby(roomFrame(), "a")
    fireEvent.click(screen.getByRole("button", { name: WORDS.menu }))
    expect(screen.getByRole("link", { name: WORDS.home }).getAttribute("href")).toBe("/")
    expect(screen.queryByRole("button", { name: WORDS.endGame })).toBeNull()
  })
})

describe("D232 the lobby sleeps", () => {
  const moods = (testId: string) =>
    [...screen.getByTestId(testId).querySelectorAll("svg.avatar")].map((art) =>
      art.getAttribute("data-mood")
    )

  it("puts away members to sleep, seated or waiting, and lets present ones rest", () => {
    const seats = [{ ...PLAYER_A, here: true }, PLAYER_B]
    renderLobby(roomFrame({ seats, waiting: [PLAYER_C] }), "a")
    expect(moods("seats")).toEqual(["waiting", "asleep"])
    expect(moods("waiting")).toEqual(["asleep"])
  })
})

import { fireEvent, render, screen, within } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import type { ClientFrame, RoomFrame, StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { TableScreen } from "../src/table/table-screen"
import {
  ME_B,
  ME_A,
  PLAYER_A,
  PLAYER_B,
  playerView,
  roomFrame,
  spectatorFrame,
  stateFrame,
} from "./frames"
import { alreadyDealt, ROOM_ID } from "./dealt"

beforeEach(() => {
  alreadyDealt()
})

const PLAYER_C = { id: "c", name: "Player C", avatar: "fox", here: false }
const RED_7: Card = { id: "red-7-1", kind: "number", colour: "red", value: 7 }
const RAINBOW: Card = { id: "rainbow-da-1", kind: "rainbow-da" }

function renderTable(state: StateFrame, pending = false) {
  const sent: ClientFrame[] = []
  const room = roomFrame({ phase: "playing", seats: [PLAYER_A, PLAYER_B, PLAYER_C] })
  render(
    <TableScreen
      roomId={ROOM_ID}
      room={room}
      state={state}
      me={ME_A}
      send={(frame) => sent.push(frame)}
      pending={pending}
    />
  )
  return sent
}

function handCard(cardId: string): HTMLElement {
  const card = within(screen.getByTestId("hand"))
    .getAllByRole("button")
    .find((button) => button.getAttribute("data-card-id") === cardId)
  if (card === undefined) throw new Error(`no card ${cardId}`)
  return card
}

const myHand = playerView({
  hand: [RED_7, RAINBOW],
  playableCardIds: [RED_7.id, RAINBOW.id],
  players: [
    { id: "a", cardCount: 2 },
    { id: "b", cardCount: 3 },
    { id: "c", cardCount: 4 },
  ],
})

describe("D57 table", () => {
  it("playing a wild opens the colour picker and sends the chosen colour", () => {
    const sent = renderTable(stateFrame(1, myHand))
    expect(screen.queryByTestId("colour-picker")).toBeNull()
    fireEvent.click(handCard(RAINBOW.id))
    expect(sent).toEqual([])
    const picker = screen.getByTestId("colour-picker")
    expect(within(picker).getAllByRole("button")).toHaveLength(5)
    fireEvent.click(screen.getByTestId("colour-green"))
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: RAINBOW.id, colour: "green" } },
    ])
    expect(screen.queryByTestId("colour-picker")).toBeNull()
  })

  it("the action bar is locked while the colour picker is open", () => {
    const sent = renderTable(stateFrame(1, myHand))
    fireEvent.click(handCard(RAINBOW.id))
    fireEvent.click(screen.getByTestId("draw"))
    expect(sent).toEqual([])
  })

  it("cancelling the picker sends nothing and lets me play again", () => {
    const sent = renderTable(stateFrame(1, myHand))
    fireEvent.click(handCard(RAINBOW.id))
    fireEvent.click(screen.getByTestId("colour-cancel"))
    expect(screen.queryByTestId("colour-picker")).toBeNull()
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: RED_7.id } }])
  })

  it("playing a coloured card sends no colour", () => {
    const sent = renderTable(stateFrame(1, myHand))
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: RED_7.id } }])
  })

  it("shows each opponent's card count and whose turn it is", () => {
    renderTable(stateFrame(1, playerView({ ...myHand, turn: "b" })))
    const opponents = within(screen.getByTestId("opponents")).getAllByRole("listitem")
    expect(opponents).toHaveLength(2)
    const [b, c] = opponents
    expect(b?.textContent).toContain("Player B")
    expect(b?.querySelector("[data-testid='card-count']")?.textContent).toBe("3")
    expect(b?.classList.contains("turn")).toBe(true)
    expect(c?.querySelector("[data-testid='card-count']")?.textContent).toBe("4")
    expect(c?.classList.contains("turn")).toBe(false)
    expect(screen.queryByTestId("my-turn")).toBeNull()
  })

  it("marks my turn and shows the active colour by doodle and name", () => {
    renderTable(stateFrame(1, playerView({ ...myHand, activeColour: "blue" })))
    expect(screen.queryByTestId("my-turn")).not.toBeNull()
    const colour = screen.getByTestId("active-colour")
    expect(colour.textContent).toContain("Blue")
    expect(colour.querySelector("[data-doodle='blue']")).not.toBeNull()
  })

  it("Draw sends a draw move, and Take stack replaces it under a stack", () => {
    const sent = renderTable(stateFrame(1, myHand))
    fireEvent.click(screen.getByTestId("draw"))
    expect(sent).toEqual([{ type: "move", move: { type: "draw" } }])
    expect(screen.queryByTestId("take-stack")).toBeNull()
  })

  it("shows the stack counter and Take stack when a stack is coming", () => {
    const stacked = playerView({ ...myHand, stack: { count: 4, from: "b", bounced: false } })
    const sent = renderTable(stateFrame(1, stacked))
    expect(screen.getByTestId("stack-count").textContent).toContain("4")
    expect(screen.queryByTestId("draw")).toBeNull()
    fireEvent.click(screen.getByTestId("take-stack"))
    expect(sent).toEqual([{ type: "move", move: { type: "take-stack" } }])
  })

  it("a stack facing someone else shows a greyed Draw, not Take", () => {
    const stacked = playerView({
      ...myHand,
      turn: "b",
      stack: { count: 2, from: "a", bounced: false },
    })
    renderTable(stateFrame(1, stacked))
    expect(screen.queryByTestId("take-stack")).toBeNull()
    expect(screen.getByTestId("draw").hasAttribute("disabled")).toBe(true)
    expect(screen.getByTestId("stack-count").textContent).toContain("2")
  })

  it("the last-card and catch buttons send their moves", () => {
    const mine = renderTable(
      stateFrame(1, playerView({ ...myHand, onnu: { playerId: "a", called: false } }))
    )
    fireEvent.click(screen.getByTestId("call-last-card"))
    expect(mine).toEqual([{ type: "move", move: { type: "call-onnu" } }])
  })

  it("the catch button sends a catch", () => {
    const sent = renderTable(
      stateFrame(1, playerView({ ...myHand, onnu: { playerId: "b", called: false } }))
    )
    fireEvent.click(screen.getByTestId("catch"))
    expect(sent).toEqual([{ type: "move", move: { type: "catch" } }])
  })

  it("carries the state's seq, so the end-to-end game can wait for each answer", () => {
    renderTable(stateFrame(7, myHand))
    expect(screen.getByTestId("table").getAttribute("data-seq")).toBe("7")
  })

  it("while a move is pending, nothing can be sent", () => {
    const sent = renderTable(stateFrame(1, myHand), true)
    fireEvent.click(handCard(RED_7.id))
    fireEvent.click(screen.getByTestId("draw"))
    expect(sent).toEqual([])
  })
})

// D86, D87: the menu on the table, as the host or not, while playing or after the end.
function renderMenuTable(phase: RoomFrame["phase"], meId: "a" | "b", pending = false) {
  const sent: ClientFrame[] = []
  const me = meId === "a" ? ME_A : ME_B
  render(
    <TableScreen
      roomId={ROOM_ID}
      room={roomFrame({ phase })}
      state={stateFrame(1, myHand)}
      me={me}
      send={(frame) => sent.push(frame)}
      pending={pending}
    />
  )
  fireEvent.click(screen.getByRole("button", { name: WORDS.menu }))
  return sent
}

describe("D86 D87 the table menu", () => {
  it("the host sees End game while a game is being played", () => {
    renderMenuTable("playing", "a")
    expect(screen.getByRole("button", { name: WORDS.endGame })).toBeTruthy()
  })

  it("a non-host does not see End game", () => {
    renderMenuTable("playing", "b")
    expect(screen.queryByRole("button", { name: WORDS.endGame })).toBeNull()
    expect(screen.getByRole("link", { name: WORDS.home })).toBeTruthy()
  })

  it("the host does not see End game once the game is finished", () => {
    renderMenuTable("finished", "a")
    expect(screen.queryByRole("button", { name: WORDS.endGame })).toBeNull()
  })

  it("while reconnecting or waiting for an answer, End game cannot be pressed", () => {
    renderMenuTable("playing", "a", true)
    const endGame = screen.getByRole("button", { name: WORDS.endGame })
    expect(endGame instanceof HTMLButtonElement && endGame.disabled).toBe(true)
  })

  it("confirming End game sends {type: end-game}", () => {
    const sent = renderMenuTable("playing", "a")
    fireEvent.click(screen.getByRole("button", { name: WORDS.endGame }))
    const dialog = screen.getByRole("dialog", { name: WORDS.endGameQuestion })
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.endGame }))
    expect(sent).toEqual([{ type: "end-game" }])
  })

  it("a confirm panel left open when the game finishes cannot end the next game", () => {
    const sent: ClientFrame[] = []
    const table = (phase: RoomFrame["phase"]) => (
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase })}
        state={stateFrame(1, myHand)}
        me={ME_A}
        send={(frame) => sent.push(frame)}
        pending={false}
      />
    )
    const { rerender } = render(table("playing"))
    fireEvent.click(screen.getByRole("button", { name: WORDS.menu }))
    fireEvent.click(screen.getByRole("button", { name: WORDS.endGame }))
    rerender(table("finished"))
    rerender(table("playing"))
    expect(screen.queryByRole("dialog", { name: WORDS.endGameQuestion })).toBeNull()
    expect(sent).toEqual([])
  })
})

// D118: the armed toggle, with a rerender so the hand can change between frames.
describe("D118 armed call", () => {
  const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
  const RED_3: Card = { id: "red-3-1", kind: "number", colour: "red", value: 3 }
  const two = (extra: Partial<Parameters<typeof playerView>[0]> = {}) =>
    playerView({
      ...myHand,
      hand: [RED_7, RAINBOW],
      playableCardIds: [RED_7.id, RAINBOW.id],
      ...extra,
    })
  const three = playerView({
    ...myHand,
    hand: [RED_7, RAINBOW, RED_2],
    playableCardIds: [RED_7.id],
  })

  function mount(view = two()) {
    const sent: ClientFrame[] = []
    const room = roomFrame({ phase: "playing", seats: [PLAYER_A, PLAYER_B, PLAYER_C] })
    const element = (frame: StateFrame) => (
      <TableScreen
        roomId={ROOM_ID}
        room={room}
        state={frame}
        me={ME_A}
        send={(out) => sent.push(out)}
        pending={false}
      />
    )
    const result = render(element(stateFrame(1, view)))
    const show = (seq: number, next: ReturnType<typeof playerView>) => {
      result.rerender(element(stateFrame(seq, next)))
    }
    return { sent, show }
  }

  const toggle = () => screen.getByTestId("arm-call")

  it("shows no toggle with three cards", () => {
    mount(three)
    expect(screen.queryByTestId("arm-call")).toBeNull()
  })

  it("shows no toggle when neither of two cards can be played", () => {
    mount(two({ playableCardIds: [] }))
    expect(screen.queryByTestId("arm-call")).toBeNull()
  })

  it("armed, the play sends call: true", () => {
    const { sent } = mount()
    fireEvent.click(toggle())
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: RED_7.id, call: true } }])
  })

  it("unarmed, the play has no call key", () => {
    const { sent } = mount()
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
    fireEvent.click(handCard(RED_7.id))
    expect(sent).toEqual([{ type: "move", move: { type: "play", cardId: RED_7.id } }])
  })

  it("armed wild: the colour pick sends call: true with the colour", () => {
    const { sent } = mount()
    fireEvent.click(toggle())
    fireEvent.click(handCard(RAINBOW.id))
    fireEvent.click(screen.getByTestId("colour-green"))
    expect(sent).toEqual([
      { type: "move", move: { type: "play", cardId: RAINBOW.id, colour: "green", call: true } },
    ])
  })

  it("clears after the play", () => {
    const { show } = mount()
    fireEvent.click(toggle())
    fireEvent.click(handCard(RED_7.id))
    show(2, two({ turn: "b" }))
    show(3, two())
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  it("stays armed when the server refuses the play", () => {
    const { show } = mount()
    fireEvent.click(toggle())
    fireEvent.click(handCard(RED_7.id))
    // A refusal sends an error frame, not a new state: the same hand and turn come back.
    show(1, two())
    expect(toggle().getAttribute("aria-pressed")).toBe("true")
  })

  it("disarms when the hand is no longer two cards", () => {
    const { show } = mount()
    fireEvent.click(toggle())
    show(2, three)
    show(3, two())
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  it("disarms when the turn leaves you", () => {
    const { show } = mount()
    fireEvent.click(toggle())
    show(2, two({ turn: "b" }))
    show(3, two())
    expect(toggle().getAttribute("aria-pressed")).toBe("false")
  })

  it("keeps the late call button after an unarmed play to one card", () => {
    mount(two({ hand: [RED_3], onnu: { playerId: "a", called: false } }))
    expect(screen.queryByTestId("call-last-card")).not.toBeNull()
    expect(screen.queryByTestId("arm-call")).toBeNull()
  })
})

// D121, D122, D113, D60: every table shows today's place in the current band, whoever is looking
// and however far on. Thursday 2026-12-10 at 18:00 is the filter coffee's evening.
describe("D121 D122 the table's place", () => {
  const WATCHER = { id: "w", name: "Watcher", avatar: "owl", here: true }
  const THURSDAY_EVENING = (): Date => new Date(2026, 11, 10, 18, 0)

  function sceneOnTable(
    state: StateFrame,
    me: typeof WATCHER = PLAYER_A,
    phase: RoomFrame["phase"] = "playing"
  ) {
    render(
      <TableScreen
        roomId={ROOM_ID}
        room={roomFrame({ phase, waiting: me === WATCHER ? [WATCHER] : [] })}
        state={state}
        me={{ ...me, pair: null }}
        send={() => undefined}
        pending={false}
        now={THURSDAY_EVENING}
      />
    )
    return screen.getByTestId("place-scene").dataset
  }

  it("shows the day's place in the current band", () => {
    expect(sceneOnTable(stateFrame(1, myHand))).toMatchObject({
      place: "filter-coffee",
      band: "evening",
    })
  })

  it("shows it to a spectator", () => {
    expect(sceneOnTable(spectatorFrame(3), WATCHER)).toMatchObject({
      place: "filter-coffee",
      band: "evening",
    })
  })

  it("keeps it under a finished game", () => {
    const finished = stateFrame(2, playerView({ ...myHand, status: "finished", winner: "a" }))
    expect(sceneOnTable(finished, PLAYER_A, "finished")).toMatchObject({
      place: "filter-coffee",
      band: "evening",
    })
  })

  it("no longer draws the old A25 place", () => {
    sceneOnTable(stateFrame(1, myHand))
    expect(screen.queryByTestId("table-scene")).toBeNull()
  })
})

import type { PlayerId, PlayerView, SpectatorView } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"
import { cardLabel, COLOUR_NAME } from "../cards/card-label"
import { hasToTake, pickedUpLine, swappedWith, WORDS } from "../content/words"

const YOU = "You"

type NameOf = (id: PlayerId) => string

// D61: one plain line for the last state frame's event. "You" is the viewer (null: watching).
export function eventText(event: GameEvent, viewer: PlayerId | null, nameOf: NameOf): string {
  const who = (id: PlayerId) => (id === viewer ? YOU : nameOf(id))
  const whom = (id: PlayerId) => (id === viewer ? "you" : nameOf(id))
  switch (event.kind) {
    case "dealt":
      return event.firstPlayerId === viewer
        ? `${YOU} go first`
        : `${who(event.firstPlayerId)} goes first`
    case "played": {
      const picked = event.colour === null ? "" : ` and picked ${COLOUR_NAME[event.colour]}`
      const called = event.called ? ` and called ${WORDS.callLastCard}` : ""
      return `${who(event.by)} played ${cardLabel(event.card)}${picked}${called}`
    }
    case "drew":
      if (event.count === 0) return `${who(event.by)} drew nothing`
      if (event.count === 1) return `${who(event.by)} drew a card`
      return `${who(event.by)} drew ${String(event.count)} cards`
    case "passed":
      return `${who(event.by)} passed`
    case "took-stack":
    case "took":
      return pickedUpLine(who(event.by), event.count)
    case "called-onnu":
      return `${who(event.by)} called ${WORDS.callLastCard}`
    case "challenged": {
      const result = event.bluff ? WORDS.unmaiyaBluff : WORDS.unmaiyaHonest
      const picked = COLOUR_NAME[event.colour]
      const called = event.called ? ` and called ${WORDS.callLastCard}` : ""
      return `${who(event.by)} played ${cardLabel(event.card)} and picked ${picked}${called}: ${result}`
    }
    case "caught":
      return `${who(event.by)} caught ${whom(event.target)}: +${String(event.count)}`
    case "swapped": {
      const trade = swappedWith(who(event.by), whom(event.target))
      const called = event.called ? ` and called ${WORDS.callLastCard}` : ""
      return `${trade} and picked ${COLOUR_NAME[event.colour]}${called}`
    }
  }
}

// D61: state the view already holds but the table does not otherwise show.
export function statusChips(
  view: PlayerView | SpectatorView,
  viewer: PlayerId | null,
  nameOf: NameOf
): string[] {
  const chips: string[] = []
  // D200: the one who has to take sees their own pill instead.
  if (view.take !== null && view.take.playerId !== viewer) {
    chips.push(hasToTake(nameOf(view.take.playerId), view.take.count))
  }
  if (view.silenced !== null) {
    chips.push(`${view.silenced === viewer ? YOU : nameOf(view.silenced)}: numbers only`)
  }
  if (view.stack?.bounced === true) chips.push("Bounced back")
  return chips
}

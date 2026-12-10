import type { PlayerId } from "@onnu/rules"
import type { FunStats, Score, ScoreCard } from "@onnu/protocol"
import type { RoomScore, ScoredGame } from "./room-score"

type Played = { game: ScoredGame; members: RoomScore["members"] }

// One set of players: its games, newest first.
type Group = [Played, ...Played[]]

// D37: the games of each set of players, whichever rooms they were in.
function groupBySet(rooms: readonly RoomScore[]): Group[] {
  const groups = new Map<string, Group>()
  const newestFirst = rooms
    .flatMap(({ games, members }) => games.map((game) => ({ game, members })))
    .sort((one, other) => other.game.finishedAt - one.game.finishedAt)
  for (const played of newestFirst) {
    const group = groups.get(played.game.setKey)
    if (group === undefined) groups.set(played.game.setKey, [played])
    else group.push(played)
  }
  return [...groups.values()]
}

// D179: you first, then the others, named as the room with the newest game knows them.
function cardOf(callerId: PlayerId, group: Group): ScoreCard {
  const [newest] = group
  const others = newest.game.seatIds.filter((id) => id !== callerId)
  const players = [callerId, ...others].map((id) => {
    const member = newest.members.find((known) => known.id === id)
    const wins = group.filter(({ game }) => game.winner === id).length
    return { id, name: member?.name ?? "", avatar: member?.avatar ?? "", wins }
  })
  const lost = group.findIndex(({ game }) => game.winner !== callerId)
  return {
    players,
    streak: lost === -1 ? group.length : lost,
    since: Math.min(...group.map(({ game }) => game.finishedAt)),
  }
}

function isPartners(group: Group, partnerId: PlayerId | null): boolean {
  const { seatIds } = group[0].game
  return partnerId !== null && seatIds.length === 2 && seatIds.includes(partnerId)
}

// D213: the largest of each, and every time caught.
function statsOf(group: Group | undefined): FunStats {
  const tallies = (group ?? []).flatMap(({ game }) => (game.tally === null ? [] : [game.tally]))
  return {
    biggestStack: Math.max(0, ...tallies.map((tally) => tally.biggestStack)),
    mostDrawn: Math.max(0, ...tallies.map((tally) => tally.mostDrawn)),
    timesCaught: tallies.reduce((total, tally) => total + tally.timesCaught, 0),
  }
}

// D179: your partner's card first, then by the newest game.
export function addUp(
  callerId: PlayerId,
  partnerId: PlayerId | null,
  rooms: readonly RoomScore[]
): Pick<Score, "cards" | "stats"> {
  const groups = groupBySet(rooms).sort(
    (one, other) => Number(isPartners(other, partnerId)) - Number(isPartners(one, partnerId))
  )
  return { cards: groups.map((group) => cardOf(callerId, group)), stats: statsOf(groups[0]) }
}

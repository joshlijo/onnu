import type { ReactNode } from "react"
import type { ScoreCard as Card, ScorePlayer } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { SCORE } from "../content/score"

const PAIR_AVATAR_SIZE = 52
const ROW_AVATAR_SIZE = 34
const PAIR_SIZE = 2
// D179: one win is not a streak.
const SHORTEST_STREAK = 2
// "127 : 105" still fits at full size on a 360 px phone.
const LONGEST_PAIR_AT_FULL_SIZE = 9

// D217: the year shows only once it is not this one.
function dateOf(at: number): string {
  const date = new Date(at)
  const thisYear = date.getFullYear() === new Date().getFullYear()
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    ...(thisYear ? {} : { year: "numeric" }),
  }).format(date)
}

function PairScore({ you, other }: { you: ScorePlayer; other: ScorePlayer }): ReactNode {
  const score = `${String(you.wins)} : ${String(other.wins)}`
  return (
    <>
      <h2>{SCORE.versus(other.name)}</h2>
      <div className="score-pair">
        <Avatar id={you.avatar} size={PAIR_AVATAR_SIZE} />
        <b className={score.length > LONGEST_PAIR_AT_FULL_SIZE ? "score-long" : ""}>{score}</b>
        <Avatar id={other.avatar} size={PAIR_AVATAR_SIZE} />
      </div>
    </>
  )
}

// D215: most wins first. The sort keeps the order it was given on a tie, and you come first.
function GroupScore({ players }: { players: ScorePlayer[] }): ReactNode {
  const [you, ...others] = players
  const ranked = [...players].sort((one, other) => other.wins - one.wins)
  return (
    <>
      <h2>{SCORE.group(others.map((player) => player.name))}</h2>
      <ol className="score-table">
        {ranked.map((player) => (
          <li key={player.id} data-testid="score-row">
            <Avatar id={player.avatar} size={ROW_AVATAR_SIZE} />
            <span>{player.id === you?.id ? SCORE.you : player.name}</span>
            <b>{player.wins}</b>
          </li>
        ))}
      </ol>
    </>
  )
}

// D179: one set of players.
export function ScoreCard({ card }: { card: Card }): ReactNode {
  const [you, other] = card.players
  const since = SCORE.since(dateOf(card.since))
  const foot = card.streak >= SHORTEST_STREAK ? `${SCORE.streak(card.streak)} · ${since}` : since
  return (
    <section className="score-card" data-testid="score-card">
      {card.players.length === PAIR_SIZE && you !== undefined && other !== undefined ? (
        <PairScore you={you} other={other} />
      ) : (
        <GroupScore players={card.players} />
      )}
      <p className="score-foot">{foot}</p>
    </section>
  )
}

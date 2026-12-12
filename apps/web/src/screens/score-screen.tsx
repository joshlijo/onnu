import { Fragment, type ReactNode } from "react"
import type { FunStats, Score } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { SCORE } from "../content/score"
import { apiErrorText } from "../room/error-text"
import { ScoreCard } from "../score/score-card"
import { useScore, type ScoreState } from "../score/use-score"
import { ScreenHeader } from "../ui/screen-header"

type Props = {
  load: () => Promise<ApiResult<Score>>
  onBack: () => void
  onUnknownToken: () => void
}

function Stats({ stats }: { stats: FunStats }): ReactNode {
  const shown = [
    { label: SCORE.biggestStack, value: stats.biggestStack },
    { label: SCORE.mostDrawn, value: stats.mostDrawn },
    { label: SCORE.timesCaught, value: stats.timesCaught },
  ]
  return (
    <div className="fun-stats" data-testid="fun-stats">
      {shown.map(({ label, value }) => (
        <p key={label}>
          <b>{value}</b>
          <span>{label}</span>
        </p>
      ))}
    </div>
  )
}

function body(state: ScoreState): ReactNode {
  if (state.status === "loading") return null
  if (state.status === "failed") {
    return (
      <p role="alert" className="alert">
        {apiErrorText(state.code)}
      </p>
    )
  }
  const { cards, stats } = state.score
  if (cards.length === 0) return <p className="score-empty">{SCORE.empty}</p>
  return cards.map((card, index) => (
    <Fragment key={card.players.map((player) => player.id).join()}>
      <ScoreCard card={card} />
      {/* D213: the fun stats belong to the first card. */}
      {index === 0 ? <Stats stats={stats} /> : null}
    </Fragment>
  ))
}

// D179: one card per set of players you have finished a game with.
export function ScoreScreen({ load, onBack, onUnknownToken }: Props): ReactNode {
  const state = useScore(load, onUnknownToken)
  return (
    <main className="profile" data-testid="score">
      <ScreenHeader title={SCORE.title} onBack={onBack} />
      {body(state)}
    </main>
  )
}

import type { ReactNode } from "react"
import { WORDS } from "../content/words"
import { NewGameButton, type NewGameProps } from "../ui/new-game-button"
import { ScreenHeader } from "../ui/screen-header"

type Props = NewGameProps & {
  onBack: () => void
  // D92: every open game, built by the caller, which knows the token.
  games: ReactNode
}

// D188: every game, with New game staying at the foot while the list scrolls.
export function GamesScreen({ onBack, games, ...newGame }: Props): ReactNode {
  return (
    <main className="profile games-page" data-testid="all-games-page">
      <ScreenHeader title={WORDS.yourGames} onBack={onBack} />
      {games}
      <NewGameButton {...newGame} />
    </main>
  )
}

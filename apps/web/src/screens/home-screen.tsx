import type { ReactNode } from "react"
import type { Me } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { PROFILE } from "../content/profile"
import { PlaceScene } from "../places/place-scene"
import { useSceneShape } from "../places/scene-shape"
import { useSceneClock } from "../places/use-scene-clock"
import { NewGameButton, type NewGameProps } from "../ui/new-game-button"

const AVATAR_SIZE = 34

type Props = NewGameProps & {
  me: Me
  onProfile: () => void
  // D92: "Your games", built by the caller, which knows the token.
  games: ReactNode
  // D169: the pings strip, built by the caller, which knows the token and the platform.
  pings: ReactNode
}

// D167, D168: today's place, with your games in a sheet (a right-hand panel on a laptop).
export function HomeScreen({ me, onProfile, games, pings, ...newGame }: Props): ReactNode {
  const { place, band } = useSceneClock()
  const shape = useSceneShape()
  return (
    <main className="home" data-testid="home">
      <PlaceScene place={place} band={band} shape={shape} />
      <header className="home-top">
        <h1 className="home-tag">{PROFILE.tag}</h1>
        <button
          type="button"
          className="round-button home-avatar"
          aria-label={PROFILE.open(me.name)}
          onClick={onProfile}
          data-testid="open-profile"
        >
          <Avatar id={me.avatar} size={AVATAR_SIZE} />
        </button>
      </header>
      <section className="home-sheet">
        {pings}
        {games}
        <NewGameButton {...newGame} />
      </section>
    </main>
  )
}

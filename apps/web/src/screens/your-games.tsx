import { useEffect, useRef, useState, type ReactNode } from "react"
import type { ErrorCode, GameSummary, GamesList, Pair } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { Avatar } from "../avatars/avatar"
import { PROFILE } from "../content/profile"
import { theirTurn, WORDS } from "../content/words"
import { renameGames } from "../pet-names"
import { apiErrorText } from "../room/error-text"

const ROW_AVATAR_SIZE = 32

type Props = {
  load: () => Promise<ApiResult<GamesList>>
  onRoom: (roomId: string) => void
  onUnknownToken: () => void
  // D187: given on the phone Home, which shows the next game and this way to the rest.
  onAll?: () => void
  // D195: your partner, if you have one, goes by the name you call them.
  pair?: Pair | null
}

// D187: two rows take about the room of one row and the button, so both just show.
const MOST_SHOWN_IN_FULL = 2

function statusLine(game: GameSummary): string {
  switch (game.status) {
    case "your-turn":
      return WORDS.yourTurn
    case "their-turn":
      return game.turnName === null ? WORDS.waitingToStart : theirTurn(game.turnName)
    case "lobby":
      return WORDS.waitingToStart
    case "watching":
      return WORDS.watching
  }
}

// D92: loads when Home opens and again whenever the page comes back into view. No socket.
export function YourGames({ load, onRoom, onUnknownToken, onAll, pair = null }: Props): ReactNode {
  const [games, setGames] = useState<GameSummary[] | null>(null)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)
  // Each load takes a number; an answer older than the newest load is dropped.
  const latest = useRef(0)
  // Held in refs so a new callback from the parent does not reload the list.
  const loadRef = useRef(load)
  const unknownRef = useRef(onUnknownToken)
  useEffect(() => {
    loadRef.current = load
    unknownRef.current = onUnknownToken
  })

  useEffect(() => {
    let live = true
    async function refresh(): Promise<void> {
      latest.current += 1
      const ticket = latest.current
      const result = await loadRef.current()
      if (!live || ticket !== latest.current) return
      if (result.ok) {
        setGames(result.value.games)
        setError(null)
      } else if (result.code === "unknown_token") unknownRef.current()
      else setError(result.code)
    }
    function onVisible(): void {
      if (document.visibilityState === "visible") void refresh()
    }
    void refresh()
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      live = false
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  const all = renameGames(games ?? [], pair)
  const short = onAll !== undefined && all.length > MOST_SHOWN_IN_FULL
  // D92 puts a game waiting on you first, so the one shown is the one to play.
  const shown = short ? all.slice(0, 1) : all
  const moreYourTurn = all.slice(shown.length).filter((game) => game.status === "your-turn").length

  return (
    <section className="your-games" aria-labelledby="your-games-heading">
      <h2 id="your-games-heading">{WORDS.yourGames}</h2>
      {error === null ? null : (
        <p role="alert" className="alert">
          {apiErrorText(error)}
        </p>
      )}
      {games !== null && games.length === 0 ? (
        <p className="your-games-empty">{WORDS.noGames}</p>
      ) : null}
      {shown.map((game) => (
        <button
          key={game.roomId}
          type="button"
          className="game-row"
          data-testid="game-row"
          onClick={() => {
            onRoom(game.roomId)
          }}
        >
          <span className="game-row-avatars">
            {game.members.map((member, index) => (
              <Avatar key={index} id={member.avatar} size={ROW_AVATAR_SIZE} />
            ))}
          </span>
          <span className="game-row-text">
            {game.members.length === 0 ? null : (
              <span className="game-row-names">
                {game.members.map((member) => member.name).join(", ")}
              </span>
            )}
            <span
              className={game.status === "your-turn" ? "game-row-status mine" : "game-row-status"}
            >
              {statusLine(game)}
            </span>
          </span>
        </button>
      ))}
      {short ? (
        <button type="button" className="all-games" onClick={onAll} data-testid="all-games">
          <span>
            {PROFILE.allGames(all.length)}
            {moreYourTurn === 0 ? null : (
              <>
                {" · "}
                <span className="all-games-mine">{PROFILE.moreYourTurn(moreYourTurn)}</span>
              </>
            )}
          </span>
          <span aria-hidden="true">›</span>
        </button>
      ) : null}
    </section>
  )
}

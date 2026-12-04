import { useEffect, useRef, useState, type ReactNode } from "react"
import type { ErrorCode, GameSummary, GamesList } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { Avatar } from "../avatars/avatar"
import { PLACE_NAMES, theirTurn, WORDS } from "../content/words"
import { apiErrorText } from "../room/error-text"
import { placeFor } from "../scene/place-id"
import { PlaceScene } from "../scene/place-scene"
import { useTimeOfDay } from "../scene/use-time-of-day"

const ROW_AVATAR_SIZE = 32

type Props = {
  load: () => Promise<ApiResult<GamesList>>
  onRoom: (roomId: string) => void
  onUnknownToken: () => void
}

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
export function YourGames({ load, onRoom, onUnknownToken }: Props): ReactNode {
  const time = useTimeOfDay()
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
      {(games ?? []).map((game) => {
        const place = placeFor(game.roomId)
        return (
          <button
            key={game.roomId}
            type="button"
            className="game-row"
            data-testid="game-row"
            onClick={() => {
              onRoom(game.roomId)
            }}
          >
            <span role="img" aria-label={PLACE_NAMES[place]} className="game-row-place">
              <PlaceScene placeId={place} time={time} variant="thumb" />
            </span>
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
        )
      })}
    </section>
  )
}

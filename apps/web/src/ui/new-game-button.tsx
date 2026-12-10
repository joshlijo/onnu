import { useState, type ReactNode } from "react"
import type { ErrorCode, RoomCreated } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { PROFILE } from "../content/profile"
import { apiErrorText } from "../room/error-text"

export type NewGameProps = {
  newRoom: () => Promise<ApiResult<RoomCreated>>
  onRoom: (roomId: string) => void
  onUnknownToken: () => void
}

// The New game button and the line that says why it failed, on Home and on all games.
export function NewGameButton({ newRoom, onRoom, onUnknownToken }: NewGameProps): ReactNode {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)

  async function create(): Promise<void> {
    setSending(true)
    setError(null)
    const result = await newRoom()
    setSending(false)
    if (result.ok) onRoom(result.value.roomId)
    else if (result.code === "unknown_token") onUnknownToken()
    else setError(result.code)
  }

  return (
    <>
      {error === null ? null : (
        <p role="alert" className="alert new-game-error">
          {apiErrorText(error)}
        </p>
      )}
      <button
        type="button"
        className="button new-game"
        disabled={sending}
        onClick={() => void create()}
        data-testid="new-room"
      >
        {PROFILE.newGame}
      </button>
    </>
  )
}

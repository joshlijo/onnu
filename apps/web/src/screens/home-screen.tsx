import { useState, type ReactNode } from "react"
import type { ErrorCode, Me, RoomCreated } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { Avatar } from "../avatars/avatar"
import { LINKING } from "../content/linking"
import { apiErrorText } from "../room/error-text"

const AVATAR_SIZE = 72

type Props = {
  me: Me
  newRoom: () => Promise<ApiResult<RoomCreated>>
  onRoom: (roomId: string) => void
  onUnknownToken: () => void
  // D76: opens the link screen, to add this player's other device.
  onLinkDevice?: () => void
  // D92: "Your games", built by App, which knows the token.
  games?: ReactNode
  // D72: the pings button, built by App, which knows the token and the platform.
  pings?: ReactNode
}

export function HomeScreen({
  me,
  newRoom,
  onRoom,
  onUnknownToken,
  onLinkDevice,
  games,
  pings,
}: Props): ReactNode {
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
    <main className="screen" data-testid="home">
      <section className="panel">
        <Avatar id={me.avatar} size={AVATAR_SIZE} />
        <h1>{me.name}</h1>
        {error === null ? null : (
          <p role="alert" className="alert">
            {apiErrorText(error)}
          </p>
        )}
        <button
          type="button"
          className="button"
          disabled={sending}
          onClick={() => void create()}
          data-testid="new-room"
        >
          New room
        </button>
        {games}
        {pings}
        {onLinkDevice === undefined ? null : (
          <button
            type="button"
            className="link-button"
            onClick={onLinkDevice}
            data-testid="link-device-open"
          >
            {LINKING.linkDevice}
          </button>
        )}
      </section>
    </main>
  )
}

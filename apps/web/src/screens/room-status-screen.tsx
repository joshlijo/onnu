import type { ReactNode } from "react"
import { RouteLink } from "../ui/route-link"

type Props = { kind: "connecting" | "not-found" }

const HOME_PATH = "/"

export function RoomStatusScreen({ kind }: Props): ReactNode {
  if (kind === "connecting") {
    return (
      <main className="screen" data-testid="room-connecting">
        <p className="panel">Connecting…</p>
      </main>
    )
  }
  return (
    <main className="screen" data-testid="room-not-found">
      <section className="panel">
        <h1>Room not found</h1>
        <p>This link doesn't lead to a room.</p>
        <RouteLink path={HOME_PATH}>Home</RouteLink>
      </section>
    </main>
  )
}

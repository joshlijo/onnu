import type { ReactNode } from "react"
import { errorText } from "../room/error-text"
import { roomPath } from "../route"
import { RouteLink } from "./route-link"

// D36, D49: these players already have a game open in another room.
export function AlreadyOpenBanner({ roomId }: { roomId: string }): ReactNode {
  return (
    <aside className="banner" data-testid="already-open">
      <span>{errorText("game_already_open")}.</span>{" "}
      <RouteLink path={roomPath(roomId)}>Go to that game</RouteLink>
    </aside>
  )
}

import type { ReactNode } from "react"
import { navigate } from "../route"

// A real link (it works when opened in a new tab) that changes route without a reload.
export function RouteLink({ path, children }: { path: string; children: ReactNode }): ReactNode {
  return (
    <a
      href={path}
      onClick={(event) => {
        event.preventDefault()
        navigate(path)
      }}
    >
      {children}
    </a>
  )
}

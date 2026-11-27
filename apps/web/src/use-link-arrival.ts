import { useEffect, useRef } from "react"
import { redeemLinkCode } from "./api"
import { saveToken } from "./device-token"
import { LINK_PATH, replaceRoute, type Route } from "./route"
import type { Session } from "./use-session"

const HOME_PATH = "/"

// D76: a /link#<code> visit. The fragment leaves the address bar before anything is sent;
// then, with no token, the code is swapped for one and the app goes home.
export function useLinkArrival(
  route: Route,
  session: Session,
  setSession: (next: Session) => void,
  storage: Storage,
  fetchFn: typeof fetch
): void {
  // StrictMode runs effects twice; a code works once, so it is sent once.
  const sent = useRef(false)

  useEffect(() => {
    if (route.name !== "link") return
    window.history.replaceState(null, "", LINK_PATH)
    if (session.kind !== "linking") {
      replaceRoute(HOME_PATH)
      return
    }
    if (sent.current) return
    sent.current = true
    void redeemLinkCode(session.code, fetchFn).then((result) => {
      replaceRoute(HOME_PATH)
      if (result.ok) {
        saveToken(storage, result.value.token)
        setSession({ kind: "checking", token: result.value.token })
      } else {
        setSession({ kind: "identity", error: result.code })
      }
    })
  }, [route, session, setSession, storage, fetchFn])
}

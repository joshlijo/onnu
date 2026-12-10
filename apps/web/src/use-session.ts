import { useEffect, useState } from "react"
import type { ErrorCode, Me } from "@onnu/protocol"
import { readMe } from "./api"
import { forgetToken, readToken } from "./device-token"
import { LINK_PATH } from "./route"

export type Session =
  | { kind: "identity"; error: ErrorCode | "network" | null }
  | { kind: "linking"; code: string }
  | { kind: "checking"; token: string }
  | { kind: "unreachable"; token: string }
  | { kind: "ready"; token: string; me: Me }

export const NEW_IDENTITY: Session = { kind: "identity", error: null }

// D76: the code in a /link#<code> visit, read without changing anything.
export function readLinkCode(location: { pathname: string; hash: string }): string | null {
  const code = location.hash.slice(1)
  return location.pathname === LINK_PATH && code !== "" ? code : null
}

// D76: a device that already has a token keeps who it is, so a link is used only without one.
function startSession(storage: Storage): Session {
  const token = readToken(storage)
  if (token !== null) return { kind: "checking", token }
  const code = readLinkCode(window.location)
  return code === null ? NEW_IDENTITY : { kind: "linking", code }
}

// D175: you can change without this page doing anything (a welcome link used elsewhere makes
// a pair), so you are read again when the page comes back. A read that fails changes nothing.
function useRefreshOnReturn(
  session: Session,
  setSession: (next: Session) => void,
  storage: Storage,
  fetchFn: typeof fetch
): void {
  useEffect(() => {
    if (session.kind !== "ready") return
    let live = true
    const { token } = session
    async function refresh(): Promise<void> {
      const result = await readMe(token, fetchFn)
      if (!live) return
      if (result.ok) setSession({ kind: "ready", token, me: result.value })
      else if (result.code === "unknown_token") {
        forgetToken(storage)
        setSession(NEW_IDENTITY)
      }
    }
    function onVisible(): void {
      if (document.visibilityState === "visible") void refresh()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      live = false
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [session, setSession, fetchFn, storage])
}

// D47: who this device is. A token is checked with GET /api/me before anything else.
export function useSession(
  storage: Storage,
  fetchFn: typeof fetch
): [Session, (next: Session) => void] {
  const [session, setSession] = useState<Session>(() => startSession(storage))

  useEffect(() => {
    if (session.kind !== "checking") return
    let live = true
    const { token } = session
    void readMe(token, fetchFn).then((result) => {
      if (!live) return
      if (result.ok) {
        setSession({ kind: "ready", token, me: result.value })
      } else if (result.code === "unknown_token") {
        forgetToken(storage)
        setSession(NEW_IDENTITY)
      } else {
        setSession({ kind: "unreachable", token })
      }
    })
    return () => {
      live = false
    }
  }, [session, fetchFn, storage])

  useRefreshOnReturn(session, setSession, storage, fetchFn)
  return [session, setSession]
}

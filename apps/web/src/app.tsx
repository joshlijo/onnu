import { useEffect, useState, type ReactNode } from "react"
import type { Me } from "@onnu/protocol"
import { createPlayer, createRoom, readMe } from "./api"
import {
  forgetToken,
  readInstallSkipped,
  readToken,
  saveInstallSkipped,
  saveToken,
} from "./device-token"
import { browserPlatform, type PushPlatform } from "./platform"
import { NETWORK_TEXT } from "./room/error-text"
import { navigate, roomPath, useRoute } from "./route"
import { HomeScreen } from "./screens/home-screen"
import { IdentityScreen } from "./screens/identity-screen"
import { InstallStepsScreen } from "./screens/install-steps-screen"
import { PingsButton } from "./ui/pings-button"
import { RoomRoute } from "./screens/room-screen"

type Session =
  | { kind: "identity" }
  | { kind: "checking"; token: string }
  | { kind: "unreachable"; token: string }
  | { kind: "ready"; token: string; me: Me }

type Props = { fetchFn?: typeof fetch; storage?: Storage; platform?: PushPlatform }

const HOME_PATH = "/"

// Bound to the window so the browser does not refuse it as an illegal invocation.
const browserFetch: typeof fetch = (input, init) => fetch(input, init)

function startSession(storage: Storage): Session {
  const token = readToken(storage)
  return token === null ? { kind: "identity" } : { kind: "checking", token }
}

// D47: the route is never changed here, so a room link rejoins once a name is chosen.
export function App({
  fetchFn = browserFetch,
  storage = window.localStorage,
  platform: givenPlatform,
}: Props): ReactNode {
  const route = useRoute()
  const [session, setSession] = useState<Session>(() => startSession(storage))
  const [platform] = useState(() => givenPlatform ?? browserPlatform())
  // D75: on iOS outside the home-screen app, the steps come before the name, once per browser.
  const [gate, setGate] = useState(
    () => platform.ios && !platform.standalone && !readInstallSkipped(storage)
  )
  // D72: the pings button on iOS opens the same steps, with a way back.
  const [showSteps, setShowSteps] = useState(false)

  // D47: any other path goes to /, in the address bar too.
  useEffect(() => {
    if (route.name === "home" && window.location.pathname !== HOME_PATH) {
      window.history.replaceState(null, "", HOME_PATH)
    }
  }, [route])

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
        setSession({ kind: "identity" })
      } else {
        setSession({ kind: "unreachable", token })
      }
    })
    return () => {
      live = false
    }
  }, [session, fetchFn, storage])

  function unknownToken(): void {
    forgetToken(storage)
    setSession({ kind: "identity" })
  }

  if (showSteps) {
    const close = (): void => {
      setShowSteps(false)
    }
    return <InstallStepsScreen onSkip={close} onBack={close} />
  }

  const pings = (token: string): ReactNode => (
    <PingsButton
      token={token}
      platform={platform}
      fetchFn={fetchFn}
      onInstall={() => {
        setShowSteps(true)
      }}
    />
  )

  switch (session.kind) {
    case "identity":
      if (gate) {
        return (
          <InstallStepsScreen
            onSkip={() => {
              saveInstallSkipped(storage)
              setGate(false)
            }}
          />
        )
      }
      return (
        <IdentityScreen
          create={(name, avatar) => createPlayer(name, avatar, fetchFn)}
          onReady={(token, me) => {
            saveToken(storage, token)
            setSession({ kind: "ready", token, me })
          }}
        />
      )
    case "checking":
      return <main className="screen" data-testid="checking" />
    case "unreachable":
      return (
        <main className="screen" data-testid="me-retry">
          <section className="panel">
            <p role="alert">{NETWORK_TEXT}</p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setSession({ kind: "checking", token: session.token })
              }}
            >
              Try again
            </button>
          </section>
        </main>
      )
    case "ready":
      if (route.name === "room") {
        return (
          <RoomRoute
            roomId={route.roomId}
            token={session.token}
            me={session.me}
            onUnknownToken={unknownToken}
            pings={pings(session.token)}
          />
        )
      }
      return (
        <HomeScreen
          me={session.me}
          newRoom={() => createRoom(session.token, fetchFn)}
          onRoom={(roomId) => {
            navigate(roomPath(roomId))
          }}
          onUnknownToken={unknownToken}
          pings={pings(session.token)}
        />
      )
  }
}

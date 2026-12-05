import { useEffect, useState, type ReactNode } from "react"
import { createPlayer, createRoom, readGames, redeemLinkCode } from "./api"
import { forgetToken, readInstallSkipped, saveInstallSkipped, saveToken } from "./device-token"
import { browserPlatform, type PushPlatform } from "./platform"
import { HOME_PATH, navigate, roomPath, useRoute, type Route } from "./route"
import { HomeScreen } from "./screens/home-screen"
import { IdentityScreen } from "./screens/identity-screen"
import { InstallStepsScreen } from "./screens/install-steps-screen"
import { LinkDeviceScreen } from "./screens/link-device-screen"
import { MeRetryScreen } from "./screens/me-retry-screen"
import { RoomRoute } from "./screens/room-screen"
import { SceneCheckScreen } from "./screens/scene-check-screen"
import { YourGames } from "./screens/your-games"
import { PingsButton } from "./ui/pings-button"
import { useLinkArrival } from "./use-link-arrival"
import { NEW_IDENTITY, useSession } from "./use-session"

type Props = { fetchFn?: typeof fetch; storage?: Storage; platform?: PushPlatform }

// Bound to the window so the browser does not refuse it as an illegal invocation.
const browserFetch: typeof fetch = (input, init) => fetch(input, init)

// D128: the check page needs no player and shows no game, so it comes before every gate.
export function App(props: Props): ReactNode {
  const route = useRoute()
  return route.name === "scenes" ? <SceneCheckScreen /> : <PlayerApp {...props} route={route} />
}

// D47: the route is never changed here, so a room link rejoins once a name is chosen.
function PlayerApp({
  fetchFn = browserFetch,
  storage = window.localStorage,
  platform: givenPlatform,
  route,
}: Props & { route: Route }): ReactNode {
  const [session, setSession] = useSession(storage, fetchFn)
  const [platform] = useState(() => givenPlatform ?? browserPlatform())
  // D75: on iOS outside the home-screen app, the steps come before the name, once per browser.
  const [gate, setGate] = useState(
    () => platform.ios && !platform.standalone && !readInstallSkipped(storage)
  )
  // D72: the pings button on iOS opens the same steps, with a way back.
  const [showSteps, setShowSteps] = useState(false)
  // D76: Home's "Link a device".
  const [showLink, setShowLink] = useState(false)
  useLinkArrival(route, session, setSession, storage, fetchFn)

  // D47: any other path goes to /, in the address bar too.
  useEffect(() => {
    if (route.name === "home" && window.location.pathname !== HOME_PATH) {
      window.history.replaceState(null, "", HOME_PATH)
    }
  }, [route])

  function unknownToken(): void {
    forgetToken(storage)
    setSession(NEW_IDENTITY)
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
      // A failed link shows its reason on the name screen, not the steps (D76).
      if (gate && session.error === null) {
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
          redeem={(code) => redeemLinkCode(code, fetchFn)}
          onLinked={(token) => {
            saveToken(storage, token)
            setSession({ kind: "checking", token })
          }}
          initialError={session.error}
        />
      )
    case "linking":
    case "checking":
      return <main className="screen" data-testid="checking" />
    case "unreachable":
      return (
        <MeRetryScreen
          onRetry={() => {
            setSession({ kind: "checking", token: session.token })
          }}
        />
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
      if (showLink) {
        return (
          <LinkDeviceScreen
            token={session.token}
            fetchFn={fetchFn}
            onBack={() => {
              setShowLink(false)
            }}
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
          onLinkDevice={() => {
            setShowLink(true)
          }}
          games={
            <YourGames
              load={() => readGames(session.token, fetchFn)}
              onRoom={(roomId) => {
                navigate(roomPath(roomId))
              }}
              onUnknownToken={unknownToken}
            />
          }
          pings={pings(session.token)}
        />
      )
  }
}

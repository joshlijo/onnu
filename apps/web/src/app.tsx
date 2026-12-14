import { useEffect, useState, type ReactNode } from "react"
import { createPlayer, redeemLinkCode } from "./api"
import { INSTALL_STEPS } from "./content/install-steps"
import { forgetToken, readInstallSkipped, saveInstallSkipped, saveToken } from "./device-token"
import { browserPlatform, type PushPlatform } from "./platform"
import { HOME_PATH, replaceRoute, roomPath, useRoute, type Route } from "./route"
import { IdentityScreen } from "./screens/identity-screen"
import { InstallStepsScreen } from "./screens/install-steps-screen"
import { MeRetryScreen } from "./screens/me-retry-screen"
import { SceneCheckScreen } from "./screens/scene-check-screen"
import { SignedIn } from "./signed-in"
import { useLinkArrival } from "./use-link-arrival"
import { NEW_IDENTITY, useSession } from "./use-session"
import { WelcomeFlow } from "./welcome/welcome-flow"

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
  // D72, D190: the pings button and the profile's row open the same steps, with a way back.
  // They are remembered with the page they opened over.
  const [stepsOver, setStepsOver] = useState<Route["name"] | null>(null)
  // Android's Back changes the page under them, so they close with it.
  if (stepsOver !== null && stepsOver !== route.name) setStepsOver(null)
  useLinkArrival(route, session, setSession, storage, fetchFn)

  // D47: any other path goes to /, in the address bar too.
  useEffect(() => {
    if (route.name === "home" && window.location.pathname !== HOME_PATH) {
      window.history.replaceState(null, "", HOME_PATH)
    }
  }, [route])

  // D192: a device that already has a player goes Home, and the link is left unused. The
  // iPhone home-screen app opens that address every time.
  useEffect(() => {
    if (route.name === "hi" && session.kind === "ready") replaceRoute(HOME_PATH)
  }, [route, session])

  function unknownToken(): void {
    forgetToken(storage)
    setSession(NEW_IDENTITY)
  }

  if (stepsOver !== null) {
    const close = (): void => {
      setStepsOver(null)
    }
    const link = session.kind === "ready" && platform.ios ? { after: INSTALL_STEPS.linkFirst } : {}
    return <InstallStepsScreen onSkip={close} onBack={close} other={!platform.ios} {...link} />
  }

  if (route.name === "hi" && session.kind === "identity") {
    return (
      <WelcomeFlow
        storage={storage}
        platform={platform}
        fetchFn={fetchFn}
        onDead={(reason) => {
          replaceRoute(HOME_PATH)
          setSession({ kind: "identity", error: reason })
        }}
        onJoined={(token, roomId) => {
          saveToken(storage, token)
          replaceRoute(roomPath(roomId))
          setSession({ kind: "checking", token })
        }}
      />
    )
  }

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
      return (
        <SignedIn
          route={route}
          token={session.token}
          me={session.me}
          platform={platform}
          fetchFn={fetchFn}
          onUnknownToken={unknownToken}
          onMe={(me) => {
            setSession({ kind: "ready", token: session.token, me })
          }}
          onShowSteps={() => {
            setStepsOver(route.name)
          }}
        />
      )
  }
}

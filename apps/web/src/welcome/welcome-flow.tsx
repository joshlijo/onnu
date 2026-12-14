import { useEffect, useRef, useState, type ReactNode } from "react"
import { WELCOME } from "../content/welcome"
import { readInstallSkipped, saveInstallSkipped } from "../device-token"
import type { PushPlatform } from "../platform"
import { IdentityScreen } from "../screens/identity-screen"
import { InstallStepsScreen } from "../screens/install-steps-screen"
import { MeRetryScreen } from "../screens/me-retry-screen"
import { claimKey } from "./claim-key"
import { Envelope } from "./envelope"
import { Letter } from "./letter"
import { LostLink } from "./lost-link"
import { acceptWelcome, checkWelcome } from "./welcome-api"

type Step = "lost" | "checking" | "unreachable" | "envelope" | "letter" | "steps" | "name"

type Props = {
  storage: Storage
  platform: PushPlatform
  fetchFn: typeof fetch
  // The link is used or unknown (or there is none): Home, with its line if it has one.
  onDead: (reason: "welcome_used" | null) => void
  onJoined: (token: string, roomId: string) => void
}

// D177: envelope, letter, the iPhone steps where D75 asks for them, then name and avatar.
// The token stays in the address throughout: the iPhone home-screen app opens that address.
export function WelcomeFlow({ storage, platform, fetchFn, onDead, onJoined }: Props): ReactNode {
  const [token] = useState(() => window.location.hash.slice(1))
  const [claim] = useState(() => claimKey(storage))
  const [step, setStep] = useState<Step>(() => (token === "" ? "lost" : "checking"))
  const roomId = useRef("")
  // Held in a ref so a new callback from the parent does not ask about the link again.
  const dead = useRef(onDead)
  useEffect(() => {
    dead.current = onDead
  })

  useEffect(() => {
    if (step !== "checking") return
    let live = true
    void checkWelcome({ token, claim }, fetchFn).then((result) => {
      if (!live) return
      if (result.ok) setStep("envelope")
      else if (result.code === "welcome_used" || result.code === "bad_message") {
        dead.current("welcome_used")
      } else setStep("unreachable")
    })
    return () => {
      live = false
    }
  }, [step, token, claim, fetchFn])

  const asksToInstall = platform.ios && !platform.standalone && !readInstallSkipped(storage)

  switch (step) {
    case "lost":
      return (
        <LostLink
          onNew={() => {
            onDead(null)
          }}
        />
      )
    case "checking":
      return <main className="screen" data-testid="checking" />
    case "unreachable":
      return (
        <MeRetryScreen
          onRetry={() => {
            setStep("checking")
          }}
        />
      )
    case "envelope":
      return (
        <Envelope
          onOpen={() => {
            setStep("letter")
          }}
        />
      )
    case "letter":
      return (
        <main className="welcome">
          <Letter>
            <button
              type="button"
              className="button letter-go"
              onClick={() => {
                setStep(asksToInstall ? "steps" : "name")
              }}
            >
              {WELCOME.go}
            </button>
          </Letter>
        </main>
      )
    case "steps":
      return (
        <InstallStepsScreen
          after={WELCOME.carryOnInApp}
          onSkip={() => {
            saveInstallSkipped(storage)
            setStep("name")
          }}
        />
      )
    case "name":
      return (
        <IdentityScreen
          create={async (name, avatar) => {
            const body = { token, claim, name, avatar }
            const result = await acceptWelcome(body, fetchFn)
            if (result.ok) roomId.current = result.value.roomId
            // D177: used since it was checked. Nothing on this screen could change that.
            else if (result.code === "welcome_used") dead.current("welcome_used")
            return result
          }}
          onReady={(deviceToken) => {
            onJoined(deviceToken, roomId.current)
          }}
        />
      )
  }
}

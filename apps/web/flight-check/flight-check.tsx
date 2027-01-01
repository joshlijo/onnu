import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react"
import { barBand } from "../src/places/bar/bar-band"
import { EveningTable } from "../src/places/bar/evening"
import { REDUCE_MOTION_QUERY, useMediaQuery } from "../src/places/use-media-query"
import { CARD_VIEW_BOX, CardFrame } from "../src/cards/card-frame"
import { idleTimes, timeFlights } from "./fly"
import { OldBar } from "./old-bar"
import { Results, type Round, type Version } from "./results"

// D284, D288: times card flights over the old and the new bar on a real phone. Everything stays
// on the page: nothing is sent or stored.

// Old, new, new, old, so a phone that warms up does not favour either.
const ORDER: readonly Version[] = ["old", "new", "new", "old"]
const FLIGHTS_A_ROUND = 10
// The scene is drawn and the waiter is in the room before anything is timed.
const SETTLE_MS = 1000

const NewBar = barBand("evening", EveningTable)

type RunProps = { version: Version; onDone: (times: number[]) => void; onHidden: () => void }

/** One round: a scene with the card flying over it. */
function Run({ version, onDone, onHidden }: RunProps): ReactNode {
  const card = useRef<HTMLDivElement>(null)
  const done = useEffectEvent(onDone)
  const hidden = useEffectEvent(onHidden)
  useEffect(() => {
    let running = true
    const settled = setTimeout(() => {
      if (card.current === null) return
      void timeFlights(card.current, FLIGHTS_A_ROUND).then((times) => {
        if (running) done(times)
      })
    }, SETTLE_MS)
    const onVisibility = (): void => {
      if (document.hidden) hidden()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      running = false
      clearTimeout(settled)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])
  return (
    <div className="stage" data-testid="stage" data-version={version}>
      {version === "old" ? <OldBar /> : <NewBar shape="tall" />}
      <div ref={card} className="flyer">
        <svg viewBox={CARD_VIEW_BOX}>
          <CardFrame fill="#ffffff" stroke="#3a2d57" />
        </svg>
      </div>
    </div>
  )
}

type Phase = "ready" | "idle" | "running" | "interrupted"

export function FlightCheck(): ReactNode {
  const still = useMediaQuery(REDUCE_MOTION_QUERY)
  const [phase, setPhase] = useState<Phase>("ready")
  const [idle, setIdle] = useState<readonly number[]>([])
  const [rounds, setRounds] = useState<readonly Round[]>([])
  const version = ORDER[rounds.length]

  const start = async (): Promise<void> => {
    setRounds([])
    setPhase("idle")
    setIdle(await idleTimes())
    setPhase("running")
  }

  if (phase === "running" && version !== undefined) {
    return (
      <Run
        key={rounds.length}
        version={version}
        onDone={(times) => {
          setRounds([...rounds, { version, times }])
        }}
        onHidden={() => {
          setPhase("interrupted")
        }}
      />
    )
  }
  return (
    <main className="report">
      <h1>Flight check</h1>
      {phase === "running" ? <Results rounds={rounds} idle={idle} still={still} /> : null}
      {phase === "interrupted" ? <p>The page was hidden, so the run was stopped.</p> : null}
      {phase === "idle" ? (
        <p>Starting…</p>
      ) : (
        <button type="button" onClick={() => void start()}>
          Start
        </button>
      )}
      <p>It takes about 40 seconds. Keep the phone upright and this page open.</p>
    </main>
  )
}

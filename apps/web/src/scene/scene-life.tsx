import { useReducedMotion } from "motion/react"
import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import type { TimeOfDay } from "./time-of-day"

type Spot = { top: string; left: string; delay: string }

const CLOUDS: readonly Spot[] = [
  { top: "9%", left: "12%", delay: "0s" },
  { top: "17%", left: "46%", delay: "-14s" },
  { top: "6%", left: "70%", delay: "-27s" },
]
const STARS: readonly Spot[] = [
  { top: "6%", left: "9%", delay: "0s" },
  { top: "14%", left: "27%", delay: "-1.2s" },
  { top: "5%", left: "44%", delay: "-2.1s" },
  { top: "12%", left: "62%", delay: "-0.6s" },
  { top: "20%", left: "81%", delay: "-1.7s" },
  { top: "9%", left: "93%", delay: "-2.6s" },
]
const FIREFLIES: readonly Spot[] = [
  { top: "58%", left: "6%", delay: "0s" },
  { top: "70%", left: "17%", delay: "-2.4s" },
  { top: "64%", left: "88%", delay: "-1.1s" },
  { top: "76%", left: "94%", delay: "-3.3s" },
]
const FIREFLY_COLOUR = "#ffe9a8"
const STAR_COLOUR = "#fff1c9"
const CLOUD_COLOUR = "#fff"
const KITE_COLOURS = ["#ff8a8a", "#ffd98c"] as const
const BIRD_COLOUR = "#3a2d57"

const at = (spot: Spot): CSSProperties => ({
  top: spot.top,
  left: spot.left,
  animationDelay: spot.delay,
})

// D97: idle loops stop while the page is hidden, so a backgrounded tab does no work.
function usePageHidden(): boolean {
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    function onChange(): void {
      setHidden(document.hidden)
    }
    document.addEventListener("visibilitychange", onChange)
    return () => {
      document.removeEventListener("visibilitychange", onChange)
    }
  }, [])
  return hidden
}

function Clouds(): ReactNode {
  return CLOUDS.map((spot) => (
    <svg
      key={spot.left}
      className="life-cloud"
      viewBox="0 0 80 36"
      style={at(spot)}
      data-testid="cloud"
    >
      <path
        d="M12 30a9 9 0 0 1 2-17 12 12 0 0 1 23-3 10 10 0 0 1 17 5 8 8 0 0 1 14 8 6 6 0 0 1-2 7z"
        fill={CLOUD_COLOUR}
        opacity="0.85"
      />
    </svg>
  ))
}

function Kite(): ReactNode {
  const [body, tail] = KITE_COLOURS
  return (
    <svg className="life-kite" viewBox="0 0 40 70" data-testid="kite">
      <path d="M20 2L34 20 20 40 6 20Z" fill={body} />
      <path
        d="M20 40Q14 52 22 60Q28 66 20 70"
        fill="none"
        stroke={tail}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Birds(): ReactNode {
  return (
    <svg className="life-birds" viewBox="0 0 60 24" data-testid="birds">
      <path
        d="M4 12q6-8 12 0q6-8 12 0M36 6q5-6 10 0q5-6 10 0"
        fill="none"
        stroke={BIRD_COLOUR}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function NightLife(): ReactNode {
  return (
    <>
      {STARS.map((spot) => (
        <i
          key={spot.left}
          className="life-star"
          style={{ ...at(spot), background: STAR_COLOUR }}
          data-testid="star"
        />
      ))}
      {FIREFLIES.map((spot) => (
        <i
          key={spot.left}
          className="life-firefly"
          style={{ ...at(spot), background: FIREFLY_COLOUR }}
          data-testid="firefly"
        />
      ))}
      <i className="life-shooting-star" style={{ background: STAR_COLOUR }} />
    </>
  )
}

// D107: clouds, a kite and birds by day; stars, fireflies and now and then a shooting star at
// night. It sits behind the cards and never takes a tap.
export function SceneLife({ time }: { time: TimeOfDay }): ReactNode {
  const still = useReducedMotion() === true
  const paused = usePageHidden()
  const classes = ["scene-life", still ? "still" : "", paused ? "paused" : ""]
  return (
    <div className={classes.filter(Boolean).join(" ")} data-testid="scene-life" aria-hidden="true">
      {time === "night" ? (
        <NightLife />
      ) : (
        <>
          <Clouds />
          <Kite />
          <Birds />
        </>
      )}
    </div>
  )
}

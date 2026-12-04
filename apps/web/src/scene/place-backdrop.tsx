import type { ReactNode } from "react"
import type { ScenePalette } from "./place-types"
import type { TimeOfDay } from "./time-of-day"

const SUN_COLOURS: Record<Exclude<TimeOfDay, "night">, string> = {
  dawn: "#ffb59e",
  day: "#ffd98c",
  golden: "#ffb15c",
}
const MOON = "#fff1c9"
const HILLS_BOX = "0 0 1600 400"

type Props = {
  time: TimeOfDay
  palette: ScenePalette
  farPath: string
  nearPath: string
}

function SkyBody({ time }: { time: TimeOfDay }): ReactNode {
  if (time === "night") {
    return (
      <svg className="sky-body" viewBox="0 0 100 100" data-testid="moon" aria-hidden="true">
        <path d="M62 8a40 40 0 1 0 30 58A34 34 0 1 1 62 8z" fill={MOON} />
        <g fill={MOON}>
          <circle cx="16" cy="18" r="2.4" />
          <circle cx="30" cy="40" r="1.6" />
          <circle cx="8" cy="54" r="1.8" />
        </g>
      </svg>
    )
  }
  const colour = SUN_COLOURS[time]
  return (
    <svg className="sky-body" viewBox="0 0 100 100" data-testid="sun" aria-hidden="true">
      <circle cx="50" cy="50" r="34" fill={colour} />
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke={colour}
        strokeWidth="4"
        strokeDasharray="6 10"
        strokeLinecap="round"
      />
    </svg>
  )
}

// The sky, the sun or moon and two hills. Each place gives its own palette and hill shapes.
export function PlaceBackdrop({ time, palette, farPath, nearPath }: Props): ReactNode {
  return (
    <span className="place-backdrop" data-testid="backdrop" style={{ background: palette.sky }}>
      <SkyBody time={time} />
      <svg
        className="place-hills"
        viewBox={HILLS_BOX}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={farPath} fill={palette.far} />
        <path d={nearPath} fill={palette.near} />
      </svg>
    </span>
  )
}

import type { ReactNode } from "react"
import { frameStats, passes } from "./frame-stats"

export const VERSIONS = ["old", "new"] as const
export type Version = (typeof VERSIONS)[number]
export type Round = { version: Version; times: readonly number[] }

const ms = (value: number): string => `${value.toFixed(1)} ms`
const LOW_POWER_IDLE_MS = 25
const MS_PER_SECOND = 1000

function Row({ name, times }: { name: string; times: readonly number[] }): ReactNode {
  const stats = frameStats(times)
  return (
    <tr>
      <td>{name}</td>
      <td>{ms(stats.median)}</td>
      <td>{stats.over25Percent.toFixed(1)}%</td>
      <td>{ms(stats.worst)}</td>
      <td>{passes(stats) ? "pass" : "fail"}</td>
    </tr>
  )
}

type Props = { rounds: readonly Round[]; idle: readonly number[]; still: boolean }

export function Results({ rounds, idle, still }: Props): ReactNode {
  const idleMedian = frameStats(idle).median
  return (
    <>
      <table data-testid="results">
        <thead>
          <tr>
            <th>Version</th>
            <th>Median</th>
            <th>Over 25 ms</th>
            <th>Worst</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {VERSIONS.map((version) => (
            <Row
              key={version}
              name={version}
              times={rounds.filter((round) => round.version === version).flatMap((r) => r.times)}
            />
          ))}
          {rounds.map(({ version, times }, index) => (
            <Row key={index} name={`round ${String(index + 1)}, ${version}`} times={times} />
          ))}
        </tbody>
      </table>
      <p>Idle: {Math.round(MS_PER_SECOND / idleMedian)} frames a second</p>
      {idleMedian > LOW_POWER_IDLE_MS ? (
        <p>Low Power Mode may be on. Turn it off, run again.</p>
      ) : null}
      {still ? <p>Reduce Motion is on, so the scene stood still. Turn it off, run again.</p> : null}
      <p>
        Screen: {window.innerWidth} × {window.innerHeight} at {window.devicePixelRatio}x
      </p>
      <p>{navigator.userAgent}</p>
    </>
  )
}

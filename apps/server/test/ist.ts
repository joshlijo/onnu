// A wall-clock time in IST (fixed UTC+05:30, D68), written "2026-11-27 10:00".
export function ist(wallClock: string): number {
  return Date.parse(`${wallClock.replace(" ", "T")}:00+05:30`)
}

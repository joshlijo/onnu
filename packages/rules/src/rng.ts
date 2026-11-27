// Returns a value in [0, 1). The server passes a crypto-backed one (D29).
export type Rng = () => number

// Fisher-Yates into a new array; the input is left untouched.
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const current = result[i]
    const swap = result[j]
    if (current === undefined || swap === undefined) continue
    result[i] = swap
    result[j] = current
  }
  return result
}

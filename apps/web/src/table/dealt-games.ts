const KEY_PREFIX = "onnu.dealt."

// D102: this device's memory of the last game it dealt in each room. A storage that is missing
// or throws (private mode) counts as "not dealt": the deal plays and nothing breaks.
export function deviceStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function hasDealt(storage: Storage | null, roomId: string, game: number): boolean {
  if (storage === null) return false
  try {
    const dealt = storage.getItem(KEY_PREFIX + roomId)
    return dealt !== null && Number(dealt) >= game
  } catch {
    return false
  }
}

export function markDealt(storage: Storage | null, roomId: string, game: number): void {
  if (storage === null) return
  try {
    storage.setItem(KEY_PREFIX + roomId, String(game))
  } catch {
    // Without a memory the next open deals again, which is harmless.
  }
}

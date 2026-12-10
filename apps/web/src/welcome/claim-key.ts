const CLAIM_STORAGE_KEY = "onnu.welcome-claim"
const CLAIM_BYTES = 16

function newClaim(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CLAIM_BYTES))
  const binary = String.fromCharCode(...bytes)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

// D193: saved before the link is used, so the same device can ask again if the reply is lost.
export function claimKey(storage: Storage): string {
  const saved = storage.getItem(CLAIM_STORAGE_KEY)
  if (saved !== null) return saved
  const claim = newClaim()
  storage.setItem(CLAIM_STORAGE_KEY, claim)
  return claim
}

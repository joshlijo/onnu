// D35: the token lives only here, in the Authorization header and in the hello frame.
export const TOKEN_KEY = "onnu.token"

export function readToken(storage: Storage): string | null {
  return storage.getItem(TOKEN_KEY)
}

export function saveToken(storage: Storage, token: string): void {
  storage.setItem(TOKEN_KEY, token)
}

export function forgetToken(storage: Storage): void {
  storage.removeItem(TOKEN_KEY)
}

// D75: "Play in Safari instead" was chosen in this browser, so the steps gate stays away.
export const INSTALL_SKIPPED_KEY = "onnu.install-skipped"
const SKIPPED = "yes"

export function readInstallSkipped(storage: Storage): boolean {
  return storage.getItem(INSTALL_SKIPPED_KEY) === SKIPPED
}

export function saveInstallSkipped(storage: Storage): void {
  storage.setItem(INSTALL_SKIPPED_KEY, SKIPPED)
}

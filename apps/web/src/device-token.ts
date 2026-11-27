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

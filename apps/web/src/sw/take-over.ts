// The two parts of an ExtendableEvent and of the worker's scope used here, typed by shape so
// the tests can drive them without a real worker.
export type WaitEvent = { waitUntil(promise: Promise<unknown>): void }

export type TakeOverScope = {
  skipWaiting(): Promise<void>
  clients: { claim(): Promise<void> }
  addEventListener(type: "install" | "activate", listener: (event: WaitEvent) => void): void
}

// D73, A23: a deployed worker replaces the running one at once, instead of waiting until
// every page and the installed app have closed. Safe because the worker caches nothing.
export function takeOverAtOnce(scope: TakeOverScope): void {
  scope.addEventListener("install", (event) => {
    event.waitUntil(scope.skipWaiting())
  })
  scope.addEventListener("activate", (event) => {
    event.waitUntil(scope.clients.claim())
  })
}

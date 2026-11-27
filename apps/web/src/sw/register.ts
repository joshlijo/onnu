// D73: the worker exists only for pings. A browser without service workers, or one that
// refuses the registration, simply gets no pings.
export const SERVICE_WORKER_URL = "/sw.js"

export function registerServiceWorker(container: ServiceWorkerContainer | undefined): void {
  container?.register(SERVICE_WORKER_URL).catch(() => undefined)
}

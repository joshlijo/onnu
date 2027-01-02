// D297: the times between this page's frames for a while. `done` gets what was measured, also when
// it is stopped early. The returned function stops it. Nothing counts until `moving` is first true,
// and if that never comes it ends with nothing.
export function timeFrames(
  forMs: number,
  done: (gaps: number[]) => void,
  moving: () => boolean = () => true
): () => void {
  const gaps: number[] = []
  let start = performance.now()
  let last: number | null = null
  let request = 0
  const stop = (): void => {
    cancelAnimationFrame(request)
    done(gaps)
  }
  const tick = (now: number): void => {
    if (last !== null) {
      gaps.push(now - last)
      last = now
    } else if (moving()) {
      start = now
      last = now
    }
    if (now - start >= forMs) done(gaps)
    else request = requestAnimationFrame(tick)
  }
  request = requestAnimationFrame(tick)
  return stop
}

// From a touch until the frame after the one that drew its answer has begun.
export function timeTap(touchedAt: number, done: (ms: number) => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame((now) => {
      done(now - touchedAt)
    })
  })
}

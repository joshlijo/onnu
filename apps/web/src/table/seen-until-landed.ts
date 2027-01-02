type Seen = { opacity: number[]; transition: { duration: number; delay: number; times: number[] } }

// A flying piece is invisible (CSS) until it flies, then shows until `shownS`, then fades. One
// animation does all of it: a second one for the same property replaces the first at once, even
// while it waits out its own delay, and the piece would fly unseen.
export function seenUntilLanded(delayS: number, shownS: number, fadeS: number): Seen {
  const duration = shownS + fadeS
  return {
    opacity: [1, 1, 0],
    transition: { duration, delay: delayS, times: [0, shownS / duration, 1] },
  }
}

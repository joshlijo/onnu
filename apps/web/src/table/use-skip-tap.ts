import { useRef, type MouseEvent } from "react"

type Handlers = {
  onPointerDownCapture: () => void
  onClickCapture: (event: MouseEvent) => void
}

// D102: the press that skips the deal must not also press whatever shows up under the finger
// once the hand unlocks. Some touch browsers aim the click at the element under the finger at
// release, so the click that ends a skipping press is swallowed. Any later press clears it.
export function useSkipTap(dealing: boolean, skip: () => void): Handlers {
  const skipped = useRef(false)
  return {
    onPointerDownCapture: () => {
      skipped.current = dealing
      if (dealing) skip()
    },
    onClickCapture: (event) => {
      if (!skipped.current) return
      skipped.current = false
      event.stopPropagation()
      event.preventDefault()
    },
  }
}

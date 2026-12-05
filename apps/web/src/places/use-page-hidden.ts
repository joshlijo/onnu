import { useEffect, useState } from "react"

// D97: idle loops stop while the page is hidden, so a backgrounded tab does no work.
export function usePageHidden(): boolean {
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    function onChange(): void {
      setHidden(document.hidden)
    }
    document.addEventListener("visibilitychange", onChange)
    return () => {
      document.removeEventListener("visibilitychange", onChange)
    }
  }, [])
  return hidden
}

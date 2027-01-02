import { useId } from "react"

const UNSAFE = /[^A-Za-z0-9_-]/g

/** A gradient id unique in the page: React's useId without characters a url() would trip on. */
export function useGradientId(): string {
  return `g${useId().replace(UNSAFE, "")}`
}

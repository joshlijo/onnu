import { hasExactKeys, isRecord } from "@onnu/rules"

// Each HTTP body is checked against its exact keys, never cast (D29: the client trusts no shape).
export function shaped(value: unknown, keys: readonly string[]): Record<string, unknown> | null {
  return isRecord(value) && hasExactKeys(value, keys) ? value : null
}

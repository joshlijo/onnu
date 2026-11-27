// D76: a one-time code that links a second device. Crockford base32 has no I, L, O or U, so
// a typed code is hard to get wrong; 8 symbols carry 40 bits.
export const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
export const LINK_CODE_LENGTH = 8
export const LINK_CODE_TTL_MS = 5 * 60 * 1000
const BITS_PER_SYMBOL = 5
const CODE_BYTES = (LINK_CODE_LENGTH * BITS_PER_SYMBOL) / 8
const SYMBOL_MASK = 0b11111
// Read as the digits they look like, as Crockford's spec says.
const LOOKALIKES: Record<string, string> = { I: "1", L: "1", O: "0" }

export function newLinkCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_BYTES))
  const bits = bytes.reduce((value, byte) => (value << 8n) | BigInt(byte), 0n)
  let code = ""
  for (let index = LINK_CODE_LENGTH - 1; index >= 0; index--) {
    const symbol = Number((bits >> BigInt(index * BITS_PER_SYMBOL)) & BigInt(SYMBOL_MASK))
    code += CROCKFORD.charAt(symbol)
  }
  return code
}

// CROCKFORD as a character class: every digit and letter but I, L, O and U.
const LINK_CODE_PATTERN = new RegExp(`^[${CROCKFORD}]{${String(LINK_CODE_LENGTH)}}$`)

// Ignores case, spaces and the dash; null unless exactly 8 Crockford symbols remain.
export function normaliseLinkCode(input: string): string | null {
  const code = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[ILO]/g, (symbol) => LOOKALIKES[symbol] ?? symbol)
  return LINK_CODE_PATTERN.test(code) ? code : null
}

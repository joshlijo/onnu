export const PLACE_IDS = [
  "palms",
  "lighthouse",
  "backwater",
  "tea-hills",
  "jungle-elephant",
  "paddy-fields",
] as const

export type PlaceId = (typeof PLACE_IDS)[number]

const HASH_MULTIPLIER = 31

// D105: a plain string hash over UTF-16 units, so a room id always gets the same place.
function hashOf(text: string): number {
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (Math.imul(hash, HASH_MULTIPLIER) + text.charCodeAt(index)) >>> 0
  }
  return hash
}

// 31 leaves remainder 1 mod 6, so very short ids that never wrap give the sum of their character
// codes mod 6 ("ab" and "ba" match). Real room ids are 22 characters and spread evenly.
export function placeFor(roomId: string): PlaceId {
  const place = PLACE_IDS[hashOf(roomId) % PLACE_IDS.length]
  return place ?? "palms"
}

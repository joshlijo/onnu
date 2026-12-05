// D121: neutral ids for the seven places; their display names live in content/words.ts.
export type PlaceId =
  "beach" | "metro" | "big-temple" | "tea-hills" | "filter-coffee" | "procession" | "bar"

// Monday first, as the week reads in the spec.
export const PLACE_IDS: readonly PlaceId[] = [
  "metro",
  "big-temple",
  "tea-hills",
  "filter-coffee",
  "procession",
  "bar",
  "beach",
]

// Indexed by Date.getDay(): 0 is Sunday.
export const WEEK: readonly PlaceId[] = [
  "beach",
  "metro",
  "big-temple",
  "tea-hills",
  "filter-coffee",
  "procession",
  "bar",
]

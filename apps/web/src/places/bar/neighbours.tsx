import type { ReactNode } from "react"
import { at } from "../draw/paint"
import type { TimeBand } from "../time-band"
import { BackFigure } from "./figure-back"
import { Drink, Hand, SideTable, type DrinkKind, type Look } from "./figure-parts"
import { SideFigure } from "./figure-side"
import { ThreeQuarterFigure } from "./figure-three-quarter"
import { SKINS } from "./palette"
import { EYE_LINE } from "./views"

// D133 (bar-ground.js groundFlanks, bar-ground-four.js g4Flanks): the people at the two side
// tables and the two backs at the frame's edges, with their heads on our eye line. Who is there
// follows the band's crowd. Nobody raises a glass.

type Kind = "side" | "threeQuarter" | "back"
type Neighbour = {
  kind: Kind
  x: number
  k: number
  flip?: boolean
  look: Look
  drinkX?: number
  table?: readonly [number, number]
}

const SIDE_SCALE = 1.1
const EDGE_SCALE = 1.5
// From the seat up to the middle of the head, in figure units.
const HEAD = 188
const GLASS_Y = -78
const HAND_Y = -96
const RIGHT_TABLE_X = 1600 - 300 * SIDE_SCALE - 20

const headOnEyeLine = (k: number): number => EYE_LINE + HEAD * k
const skin = (i: number): string => SKINS[i] ?? SKINS[0]

const SIDE_TABLES: readonly Neighbour[] = [
  {
    kind: "side",
    x: 30,
    k: SIDE_SCALE,
    look: { skin: skin(0), shirt: "#e8c46a", trousers: "#2e2a34", hair: "short" },
    drinkX: 84,
    table: [40, 268],
  },
  {
    kind: "side",
    x: 30 + 303 * SIDE_SCALE,
    k: SIDE_SCALE,
    flip: true,
    look: {
      skin: skin(3),
      shirt: "#b8466a",
      trousers: "#4e4a5c",
      hair: "long",
      woman: true,
      shortSleeves: true,
    },
    drinkX: 84,
  },
  {
    kind: "threeQuarter",
    x: RIGHT_TABLE_X,
    k: SIDE_SCALE,
    look: { skin: skin(1), shirt: "#2f8a5a", trousers: "#3a3a46", hair: "long", woman: true },
    drinkX: 100,
    table: [62, 232],
  },
  {
    kind: "side",
    x: RIGHT_TABLE_X + 294 * SIDE_SCALE,
    k: SIDE_SCALE,
    flip: true,
    look: { skin: skin(4), shirt: "#d87a4a", trousers: "#2e2a34", hair: "short" },
    drinkX: 84,
  },
]

const EDGES: readonly (Neighbour & { lower: number })[] = [
  {
    kind: "back",
    x: 20,
    k: EDGE_SCALE,
    lower: 0,
    look: { skin: skin(0), shirt: "#c0392b", trousers: "#2e2a34", hair: "short" },
  },
  {
    kind: "back",
    x: 1585,
    k: EDGE_SCALE,
    lower: 8,
    look: { skin: skin(4), shirt: "#2f8a5a", trousers: "#2e2a34", hair: "bun" },
  },
]

const SHIRTS_BY_BAND: Record<TimeBand, readonly string[]> = {
  morning: [],
  day: ["#5a8ab0"],
  evening: ["#e8c46a", "#b8466a", "#2f8a5a", "#d87a4a"],
  night: ["#46505a", "#5a3a4a", "#3a4a5a", "#6a4a3a"],
}
const DRINK_BY_BAND: Record<TimeBand, DrinkKind> = {
  morning: "beer",
  day: "soda",
  evening: "beer",
  night: "rum",
}

const FIGURES: Record<Kind, (props: { look: Look; seed: number }) => ReactNode> = {
  side: SideFigure,
  threeQuarter: ThreeQuarterFigure,
  back: BackFigure,
}

/** bar-lower.js placeFig: one neighbour, placed and scaled, with their table and glass. */
function Placed({
  n,
  y,
  drink,
  seed,
}: {
  n: Neighbour
  y: number
  drink: DrinkKind
  seed: number
}): ReactNode {
  const Figure = FIGURES[n.kind]
  const table =
    n.table === undefined ? null : <SideTable x0={n.table[0]} x1={n.table[1]} seed={seed + 60} />
  const glass =
    n.drinkX === undefined ? null : (
      <>
        <Drink kind={drink} x={n.drinkX} y={GLASS_Y} seed={seed + 70} />
        <Hand x={n.drinkX - 11} y={HAND_Y} skin={n.look.skin} seed={seed + 80} />
      </>
    )
  return (
    <g transform={at(n.x, y, n.flip === true ? -n.k : n.k, n.k)}>
      {table}
      <Figure look={n.look} seed={seed} />
      {glass}
    </g>
  )
}

/** A side table with nobody at it, where the people's table would be. */
function BareTable({ n }: { n: Neighbour }): ReactNode {
  if (n.table === undefined) return null
  return (
    <g transform={at(n.x, headOnEyeLine(n.k), n.k)}>
      <SideTable x0={n.table[0]} x1={n.table[1]} seed={4100 + n.x} />
    </g>
  )
}

export function SideTables({ band }: { band: TimeBand }): ReactNode {
  if (band === "morning") return SIDE_TABLES.map((n) => <BareTable key={n.x} n={n} />)
  const shirts = SHIRTS_BY_BAND[band]
  const cast = SIDE_TABLES.map((n, i): Neighbour => ({
    ...n,
    look: { ...n.look, shirt: shirts[i] ?? n.look.shirt },
  }))
  // A three-quarter neighbour keeps her soda while the others drink beer.
  const drinkOf = (n: Neighbour): DrinkKind =>
    DRINK_BY_BAND[band] === "beer" && n.kind === "threeQuarter" ? "soda" : DRINK_BY_BAND[band]
  const placed = (n: Neighbour, i: number): ReactNode => (
    <Placed key={n.x} n={n} y={headOnEyeLine(n.k)} drink={drinkOf(n)} seed={3000 + i * 41} />
  )
  const [first, , right] = cast
  if (band === "day")
    return (
      <>
        {first === undefined ? null : placed(first, 0)}
        {right === undefined ? null : <BareTable n={right} />}
      </>
    )
  return cast.map(placed)
}

/** The two backs right beside us at the frame's edges, in the evening only. */
export function EdgeBacks({ band }: { band: TimeBand }): ReactNode {
  if (band !== "evening") return null
  return EDGES.map((n, i) => (
    <Placed key={n.x} n={n} y={headOnEyeLine(n.k) + n.lower} drink="beer" seed={3400 + i * 41} />
  ))
}

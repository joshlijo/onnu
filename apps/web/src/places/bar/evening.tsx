import type { ReactNode } from "react"
import { Table } from "./table"
import { TABLE_VIEW } from "./views"

// D123, D134 (bar-food-page.js fillTable): the evening's table, the beer tower, our mugs touching,
// chicken 65 and masala papad, the jug and the bill folder.

/** The phone brings the beers in (D142). */
export function EveningTable({ phone = false }: { phone?: boolean }): ReactNode {
  return <Table pr={TABLE_VIEW} seed={61} phone={phone} />
}

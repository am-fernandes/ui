"use client"

import { cn } from "@/lib/utils"
import { useLibraryLabels } from "../../primitives/_internal/library-labels"
import { tableStyles } from "./table-styles"

/**
 * What a table with no rows says: `DataTable` and `Table`, in one place. The
 * `DataTable` importing it also keeps this client part out of the `Table`'s
 * own chunk in the build, which must stay a server one.
 */
export const DEFAULT_EMPTY_TABLE_TEXT = "Nenhum resultado."

const styles = tableStyles()

/**
 * The one row of a `Table` with no rows, as the `DataTable` draws it, with
 * the app's `dataTable.empty` (`UIProvider`). A client part of its own, so
 * the `Table` around it still renders on the server.
 */
export function TableEmptyRow({ colSpan }: { colSpan: number }) {
  const text = useLibraryLabels("dataTable")?.empty ?? DEFAULT_EMPTY_TABLE_TEXT
  return (
    <tr data-slot="table-empty-row">
      <td colSpan={colSpan} className={cn(styles.cell, "h-24 text-center text-muted-foreground")}>
        {text}
      </td>
    </tr>
  )
}

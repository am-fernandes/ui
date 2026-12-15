import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import type { Density } from "../primitives/_internal/scale"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TableEmptyRow } from "./_internal/table-empty-row"
import { tableStyles } from "./_internal/table-styles"

const styles = tableStyles()

export interface TableColumn<Row> {
  /** The column's header: "Parcela", "Vencimento", "Valor". */
  header: string
  /** What the cell shows, already formatted (`formatBRL`, `formatDate`). */
  cell: (row: Row) => React.ReactNode
  /**
   * A column of numbers (money, quantities, percentages): on the right edge,
   * with the digits lined up from row to row.
   */
  numeric?: boolean
}

export interface TableProps<Row>
  extends Omit<ClosedDomProps<React.TableHTMLAttributes<HTMLTableElement>>, "children"> {
  /** Names the table for a screen reader ("Parcelas da proposta"). */
  "aria-label"?: string
  "aria-labelledby"?: string
  /** The columns, left to right. */
  columns: TableColumn<Row>[]
  /**
   * The rows, top to bottom. Without rows the table says so under its
   * header, as the `DataTable`: "Nenhum resultado.", or the app's
   * `dataTable.empty` (`UIProvider`).
   */
  rows: Row[]
  /** A stable id per row (the record's id), for React to keep each row. */
  getRowId: (row: Row) => string
  /** A note shown under the rows, that also names the table ("Valores em reais"). */
  caption?: React.ReactNode
  /** `compact` for a table in a dense panel: rows of about 36px. @default "default" */
  density?: Density
  ref?: React.Ref<HTMLTableElement>
}

/**
 * A small table with nothing to do but read: the installments of a proposal,
 * a summary in a `Card`. The same look as `DataTable` (rows, header, numbers
 * on the right), in place of a hand-written `<table>` with classes. For
 * search, sorting, pages or export, `DataTable`.
 */
function Table<Row>({
  columns,
  rows,
  getRowId,
  caption,
  density = "default",
  ref,
  ...rawProps
}: TableProps<Row>) {
  const props = omitStyleProps(rawProps)
  const compact = density === "compact"
  return (
    <table ref={ref} {...props} data-slot="table" data-density={density} className={styles.table}>
      {caption != null ? <caption className={styles.caption}>{caption}</caption> : null}
      <thead className={styles.header}>
        <tr className="border-b">
          {columns.map((column, index) => (
            <th
              // Two columns may share a header ("", "Valor"): the position is the key.
              // biome-ignore lint/suspicious/noArrayIndexKey: columns are a fixed list, in order
              key={index}
              scope="col"
              className={cn(styles.head, compact && "py-2", column.numeric && "text-right")}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={styles.body}>
        {rows.length === 0 ? <TableEmptyRow colSpan={columns.length} /> : null}
        {rows.map((row) => (
          <tr
            key={getRowId(row)}
            data-slot="table-row"
            className={cn(styles.row, "hover:state-hover")}
          >
            {columns.map((column, index) => (
              <td
                // biome-ignore lint/suspicious/noArrayIndexKey: columns are a fixed list, in order
                key={index}
                className={cn(
                  styles.cell,
                  compact && "py-2",
                  column.numeric && "text-right tabular-nums",
                )}
              >
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

Table.displayName = "Table"

export { Table }

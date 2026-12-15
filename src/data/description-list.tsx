import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export type DescriptionListColumns = 1 | 2 | 3

// The columns follow the room the list has, not the screen: in a Sheet it
// stays in one column. 2 from 512px of its own width, 3 from 768px.
const columnsClass: Record<DescriptionListColumns, string> = {
  1: "",
  2: "@lg:grid-cols-2",
  3: "@lg:grid-cols-2 @3xl:grid-cols-3",
}

export interface DescriptionListItem {
  /** What the value is: "CPF", "Renda familiar". */
  label: string
  /**
   * The value, already formatted (`formatCPF`, `formatBRL`). Empty shows "—",
   * so a missing field reads as missing: `null`, `undefined`, `true`/`false`
   * (as `value={lead.temFgts && "Sim"}` gives), `""` or only spaces, a list
   * with nothing in it. `0` shows "0".
   */
  value: React.ReactNode
  /** Takes a whole row: an e-mail, an address, a note. */
  wide?: boolean
}

export interface DescriptionListProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** The facts, in reading order. */
  items: DescriptionListItem[]
  /**
   * How many columns when the list has room. They follow its own width, not
   * the screen's: 2 from 512px, 3 from 768px; under that, one.
   * @default 2
   */
  columns?: DescriptionListColumns
  ref?: React.Ref<HTMLDivElement>
}

/** What React draws as nothing, or as blank space. */
function isEmpty(value: React.ReactNode): boolean {
  if (value == null || typeof value === "boolean") return true
  if (typeof value === "string") return value.trim() === ""
  if (Array.isArray(value)) return value.every(isEmpty)
  return false
}

/**
 * Facts of a record, each label over its value ("CPF", "Telefone", "Renda"),
 * in place of a hand-written `<dl>` with `grid` and `text-muted-foreground`:
 * the details of a lead in a `Sheet`, the data of a client in a `Card`.
 * Numbers line up (`tabular-nums`), and an empty value reads "—".
 */
function DescriptionList({ items, columns = 2, ref, ...rawProps }: DescriptionListProps) {
  const props = omitStyleProps(rawProps)
  return (
    <div
      ref={ref}
      {...props}
      data-slot="description-list"
      data-columns={columns}
      className="@container min-w-0"
    >
      <dl className={cn("grid min-w-0 grid-cols-1 gap-x-6 gap-y-4", columnsClass[columns])}>
        {items.map((item, index) => (
          <div
            // A label can repeat (two "Telefone"); the order is the identity.
            // biome-ignore lint/suspicious/noArrayIndexKey: static facts, in order
            key={index}
            data-slot="description-list-item"
            className={cn("flex min-w-0 flex-col gap-0.5", item.wide && "col-span-full")}
          >
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="min-w-0 break-words text-sm text-foreground tabular-nums">
              {isEmpty(item.value) ? "—" : item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

DescriptionList.displayName = "DescriptionList"

export { DescriptionList }

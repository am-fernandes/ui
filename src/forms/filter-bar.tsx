import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export interface FilterBarProps extends ClosedDomProps<React.HTMLAttributes<HTMLElement>> {
  /**
   * The filters (`Input`, `Select`, `Combobox`, `DateRangePicker`, all with
   * `size="sm"`) and, at the end, their buttons ("Limpar", "Filtrar").
   */
  children: React.ReactNode
  /** Names the bar for a screen reader: "Filtros". */
  "aria-label"?: string
  "aria-labelledby"?: string
  ref?: React.Ref<HTMLElement>
}

/**
 * The row of filters above a list or table: a panel with the fields side by
 * side at a width the lib picks (224px; a period picker keeps its two
 * boxes), their boxes lined up at the bottom, wrapping when there is no room.
 * When the bar is narrow (a phone), each field takes the whole width. In
 * place of `flex flex-wrap items-end gap-3` and `w-56` wrappers. Goes inside
 * your `<form>` when the filters are sent.
 */
function FilterBar({ children, ref, ...rawProps }: FilterBarProps) {
  const props = omitStyleProps(rawProps)
  return (
    <section
      ref={ref}
      {...props}
      data-slot="filter-bar"
      className="@container min-w-0 rounded-container border border-border-strong bg-card p-3 text-card-foreground"
    >
      <div
        data-slot="filter-bar-fields"
        className={cn(
          "flex min-w-0 flex-col gap-3",
          "@lg:flex-row @lg:flex-wrap @lg:items-end",
          "@lg:[&>*]:w-56",
          "@lg:[&>[data-slot=button]]:w-auto @lg:[&>[data-slot=date-range-picker]]:w-auto",
        )}
      >
        {children}
      </div>
    </section>
  )
}

FilterBar.displayName = "FilterBar"

export { FilterBar }

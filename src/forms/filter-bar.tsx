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
 * side at a width the lib picks (224px; 256px for a period, which fits both
 * dates), their boxes lined up, wrapping when there is no room. A field's
 * `description` goes below its box without pushing its neighbours; keep the
 * labels to one line (a short name: "Status", "Período"), since a label that
 * wraps pushes its own box down. When the bar is narrow (a phone), each field
 * takes the whole width. In place of `flex flex-wrap items-end gap-3` and
 * `w-56` wrappers. Goes inside your `<form>` when the filters are sent.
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
          "@lg:flex-row @lg:flex-wrap @lg:items-start",
          "@lg:[&>*]:w-56",
          // A Button keeps its own width, also as the trigger of a Popover
          // or a menu, which gives it the overlay's `data-slot`.
          "@lg:[&>[data-text-action]]:w-auto",
          // The period picker sits in its field: one size up, so
          // "dd/mm/aaaa — dd/mm/aaaa" is never cut.
          "@lg:[&>:has([data-slot=date-range-picker])]:w-64",
          // Lined up at the top, so a description below one box does not
          // move the others. A button, or a field without a visible label
          // above it, then goes down by the height of a label: its line
          // (`leading-5` in Label) and the gap under it (`gap-1` in
          // FieldShell), 1.5rem.
          "@lg:[&:has(>[data-slot=field-shell][data-label-position=up]>[data-slot=label]:not(.sr-only))>:is([data-text-action],[data-slot=field-shell]:is([data-label-position=left],[data-label-position=hidden],:not(:has(>[data-slot=label]:not(.sr-only)))))]:mt-6",
        )}
      >
        {children}
      </div>
    </section>
  )
}

FilterBar.displayName = "FilterBar"

export { FilterBar }

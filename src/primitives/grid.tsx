import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import type { Space } from "./_internal/scale"
import { spaceGap } from "./_internal/space"
import { omitStyleProps } from "./_internal/strip-style-props"

export type GridColumns = 2 | 3 | 4

// The columns follow the room the grid has, not the screen: a grid beside an
// open menu, or in a Sheet, keeps blocks wide enough to read. It goes 1 → 2 →
// the full count, never leaving one block alone on the last row of four.
const columnsClass: Record<GridColumns, string> = {
  // Charts and wide cards: two from 672px of its own width (each one ~330px).
  2: "@2xl:grid-cols-2",
  // Cards of a list (units, people): two from 512px, three from 768px.
  3: "@lg:grid-cols-2 @3xl:grid-cols-3",
  // KPIs: two from 512px, four from 896px (each one ~210px).
  4: "@lg:grid-cols-2 @4xl:grid-cols-4",
}

export interface GridProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** The blocks, one per cell: `Card`, `KpiCard`, a chart. */
  children: React.ReactNode
  /**
   * How many blocks side by side when there is room: `4` for KPIs, `3` for
   * cards of a list, `2` for charts. The lib picks when to wrap from the
   * grid's own width, not the screen's: under that, 2 per row, then 1.
   * @default 2
   */
  columns?: GridColumns
  /**
   * Space between the blocks, across and down: `md` 16px, `lg` 24px.
   * @default "md"
   */
  gap?: Space
  /**
   * `section` for a named part of the page ("Indicadores"): give it
   * `aria-label` or `aria-labelledby`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Blocks in columns with a fixed space, in place of `grid gap-4
 * sm:grid-cols-2 xl:grid-cols-4`: KPIs, cards, charts side by side. The
 * columns follow the grid's own width. For fields, `FormLayout`; for blocks
 * one under the other, `Stack`.
 */
function Grid({
  children,
  columns = 2,
  gap = "md",
  as: Element = "div",
  ref,
  ...rawProps
}: GridProps) {
  const props = omitStyleProps(rawProps)
  return (
    <Element
      ref={ref}
      {...props}
      data-slot="grid"
      data-columns={columns}
      data-gap={gap}
      className="@container min-w-0"
    >
      <div
        data-slot="grid-cells"
        className={cn("grid min-w-0 grid-cols-1", spaceGap[gap], columnsClass[columns])}
      >
        {children}
      </div>
    </Element>
  )
}

Grid.displayName = "Grid"

export { Grid }

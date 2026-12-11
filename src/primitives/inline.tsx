import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import type { Space } from "./_internal/scale"
import { spaceGap } from "./_internal/space"
import { omitStyleProps } from "./_internal/strip-style-props"

export type InlineAlign = "start" | "center" | "end" | "between"
export type InlineAlignY = "start" | "center" | "end"

const alignClass: Record<InlineAlign, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
}

const alignYClass: Record<InlineAlignY, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
}

export interface InlineProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  children: React.ReactNode
  /**
   * Space between the items: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl`
   * 32px. The same space separates the lines when the row wraps.
   * @default "sm"
   */
  gap?: Space
  /** Where the items sit along the row. @default "start" */
  align?: InlineAlign
  /**
   * Where the items sit across the row. `end` lines up their bottoms, e.g. a
   * button next to a taller block. Fields side by side go in `FilterBar` or
   * `FormLayout`, not here: a field takes the whole width of the row.
   * @default "center"
   */
  alignY?: InlineAlignY
  /**
   * `section` for a named part of the page (a row of filters): give it
   * `aria-label` or `aria-labelledby`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Items side by side that wrap to the next line when there is no room, with
 * a fixed space between them, in place of `flex flex-wrap gap-*`: a row of
 * filters, badges, a title beside its status. For actions, `ButtonGroup`;
 * for blocks one under the other, `Stack`.
 */
function Inline({
  children,
  gap = "sm",
  align = "start",
  alignY = "center",
  as: Element = "div",
  ref,
  ...rawProps
}: InlineProps) {
  const props = omitStyleProps(rawProps)
  return (
    <Element
      ref={ref}
      {...props}
      data-slot="inline"
      data-gap={gap}
      className={cn(
        "flex min-w-0 flex-wrap",
        spaceGap[gap],
        alignClass[align],
        alignYClass[alignY],
      )}
    >
      {children}
    </Element>
  )
}

Inline.displayName = "Inline"

export { Inline }

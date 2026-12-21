"use client"

import * as SeparatorPrimitive from "@radix-ui/react-separator"
import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { omitStyleProps } from "./_internal/strip-style-props"

export interface SeparatorProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof SeparatorPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "children" | "asChild"
  > {
  ref?: React.Ref<HTMLDivElement>
}

/**
 * A 1px line between things that have no border of their own: rows inside a
 * `Card`, sections of a form without cards. Not next to a `Card`, a table or
 * another bordered block, where the border already separates and the line
 * only floats in the gap. Vertical, it goes between the items of an `Inline`
 * (the actions of a toolbar) and takes the height of that row.
 */
function Separator({
  orientation = "horizontal",
  decorative = true,
  ref,
  ...rawProps
}: SeparatorProps) {
  const props = omitStyleProps(rawProps)
  return (
    <SeparatorPrimitive.Root
      ref={ref}
      data-slot="separator"
      {...props}
      orientation={orientation}
      decorative={decorative}
      className={cn(
        // Forced colours drop the fill: the line takes the text colour.
        // A horizontal line already spans the row. A vertical one stretches
        // to the height of the row it sits in (an `Inline`), so it needs no
        // container with a set height.
        "shrink-0 bg-border forced-colors:bg-[CanvasText]",
        orientation === "horizontal" ? "h-px w-full" : "w-px min-h-4 self-stretch",
      )}
    />
  )
}

Separator.displayName = "Separator"

export { Separator }

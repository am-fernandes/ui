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
        // A horizontal line already spans the row.
        "shrink-0 bg-border forced-colors:bg-[CanvasText]",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      )}
    />
  )
}

Separator.displayName = "Separator"

export { Separator }

import type * as React from "react"

import { cn } from "@/lib/utils"
import type { Space } from "./scale"
import { spaceGap } from "./space"
import { omitStyleProps } from "./strip-style-props"

interface SpaceBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  slot: "stack" | "inline"
  layout: string
  gap: Space
  as: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}

export function SpaceBox({
  slot,
  layout,
  gap,
  as: Element,
  ref,
  children,
  ...rawProps
}: SpaceBoxProps) {
  const props = omitStyleProps(rawProps)
  return (
    <Element
      ref={ref}
      {...props}
      data-slot={slot}
      data-gap={gap}
      className={cn(layout, spaceGap[gap])}
    >
      {children}
    </Element>
  )
}

import type * as React from "react"

import { cn } from "@/lib/utils"
import type { Space } from "./scale"
import { spaceGap } from "./space"
import { omitStyleProps } from "./strip-style-props"

interface SpaceBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `data-slot` of the box. Not `slot`, which is an HTML attribute of its own. */
  dataSlot: "stack" | "inline"
  layout: string
  gap: Space
  as: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}

export function SpaceBox({
  dataSlot,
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
      data-slot={dataSlot}
      data-gap={gap}
      className={cn(layout, spaceGap[gap])}
    >
      {children}
    </Element>
  )
}

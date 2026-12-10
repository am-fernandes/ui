import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import type { Space } from "./_internal/scale"
import { spaceGap } from "./_internal/space"
import { omitStyleProps } from "./_internal/strip-style-props"

export type StackAlign = "stretch" | "start" | "center" | "end"

const alignClass: Record<StackAlign, string> = {
  stretch: "items-stretch",
  start: "items-start",
  center: "items-center",
  end: "items-end",
}

export interface StackProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  children: React.ReactNode
  /**
   * Space between the blocks: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px
   * (sections of a page), `xl` 32px.
   * @default "md"
   */
  gap?: Space
  /**
   * Where the blocks sit across: `stretch` fills the width (cards, fields),
   * the others keep each block at its own width.
   * @default "stretch"
   */
  align?: StackAlign
  /**
   * `section` for a named part of the page: give it `aria-labelledby` (its
   * heading's `id`) or `aria-label`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Blocks one under the other with a fixed space between them, in place of
 * `space-y-*` or `flex flex-col gap-*`. For blocks side by side, `Inline`;
 * for a whole page, `PageLayout`; for fields, `FormLayout`.
 */
function Stack({
  children,
  gap = "md",
  align = "stretch",
  as: Element = "div",
  ref,
  ...rawProps
}: StackProps) {
  const props = omitStyleProps(rawProps)
  return (
    <Element
      ref={ref}
      {...props}
      data-slot="stack"
      data-gap={gap}
      className={cn("flex min-w-0 flex-col", spaceGap[gap], alignClass[align])}
    >
      {children}
    </Element>
  )
}

Stack.displayName = "Stack"

export { Stack }

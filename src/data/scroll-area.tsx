"use client"

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import type { ScrollHeight } from "../primitives/_internal/scale"
import { scrollHeightValue } from "../primitives/_internal/scroll-height"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both"

export interface ScrollAreaProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof ScrollAreaPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "asChild"
  > {
  /** Which scrollbar(s) to render. Default `"vertical"`. */
  orientation?: ScrollAreaOrientation
  /**
   * Fills the height left by a column parent (`min-h-0` and `flex-1`). The
   * parent has to be the one that bounds that height.
   * @default false
   */
  fill?: boolean
  /**
   * Caps the height on the closed scale (`xs` 192px, `sm` 320px, `md` 576px,
   * `lg` 768px): the content scrolls inside. `xs` fits a short list in a
   * popover. Without it (or `fill`), give the area a parent with a height.
   */
  maxHeight?: ScrollHeight
  /**
   * Names the scrolling area. With a name it becomes a region landmark
   * ("Histórico do lead"), announced when it gets focus.
   */
  "aria-label"?: string
  "aria-labelledby"?: string
  ref?: React.Ref<React.ComponentRef<typeof ScrollAreaPrimitive.Root>>
}

function ScrollArea({
  children,
  orientation = "vertical",
  fill = false,
  maxHeight,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ref,
  ...props
}: ScrollAreaProps) {
  const named = ariaLabel != null || ariaLabelledby != null
  return (
    <ScrollAreaPrimitive.Root
      ref={ref}
      data-slot="scroll-area"
      {...omitStyleProps(props)}
      className={cn("relative", fill && "h-full min-h-0 flex-1")}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        // Focusable, so the arrow keys and PageDown scroll it even when the
        // content has nothing to focus (WCAG 2.1.1).
        tabIndex={0}
        role={named ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        data-max-height={maxHeight}
        style={maxHeight != null ? { maxHeight: scrollHeightValue[maxHeight] } : undefined}
        className="size-full rounded-[inherit] outline-none focus-visible:focus-outline-inset"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {(orientation === "vertical" || orientation === "both") && (
        <ScrollBar orientation="vertical" />
      )}
      {(orientation === "horizontal" || orientation === "both") && (
        <ScrollBar orientation="horizontal" />
      )}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

export interface ScrollBarProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "asChild"
  > {
  ref?: React.Ref<React.ComponentRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>>
}

/**
 * One of the bars ScrollArea draws. ScrollArea already renders them from its
 * `orientation` ("vertical", "horizontal" or "both"), so an app does not need
 * this: a ScrollBar given as a child lands inside the scrolled content.
 */
function ScrollBar({ orientation = "vertical", ref, ...props }: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      ref={ref}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...omitStyleProps(props)}
      className={cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent",
      )}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        // The --input colour: 3:1 or more against the surface in both themes.
        className="relative flex-1 rounded-inner bg-input forced-colors:bg-[CanvasText]"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

ScrollArea.displayName = "ScrollArea"

export { ScrollArea, ScrollBar }

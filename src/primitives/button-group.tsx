"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"
import { omitStyleProps } from "./_internal/strip-style-props"

export type ButtonGroupAlign = "start" | "center" | "end" | "between"
export type ButtonGroupOrientation = "horizontal" | "vertical"

const alignClass: Record<ButtonGroupAlign, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
}

export interface ButtonGroupProps {
  children: React.ReactNode
  /**
   * Where the buttons sit along the main axis. The group spans its container
   * (`w-full` / `h-full`), so `start` replaces a `justify-self-start` wrapper,
   * `end` replaces `ml-auto` / `justify-end`, and `between` spreads actions
   * across the row.
   * @default "start"
   */
  align?: ButtonGroupAlign
  /**
   * Row of actions, or a column (stacked confirm/cancel on narrow panels).
   * @default "horizontal"
   */
  orientation?: ButtonGroupOrientation
  /**
   * Name of the group when the set of actions is meaningful
   * ("Ações do formulário"). Omit for a purely visual cluster.
   */
  "aria-label"?: string
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Lays out `Button` / `IconButton` (and similar actions) with a fixed gap and
 * closed alignment. Spans the container so placement is decided by `align`
 * instead of wrappers (`justify-self-start`, `ml-auto`, `flex justify-end`).
 *
 * Mid step between “controls with no className” and a full Polaris/Braid layout
 * system (`Stack` / `Inline`): closes action clustering only. Not a
 * `SegmentedControl` — mutually exclusive options stay there.
 */
function ButtonGroup({
  children,
  align = "start",
  orientation = "horizontal",
  "aria-label": ariaLabel,
  ref,
  ...rawProps
}: ButtonGroupProps) {
  const props = omitStyleProps(rawProps)
  const isVertical = orientation === "vertical"

  return (
    <div
      ref={ref}
      // biome-ignore lint/a11y/useSemanticElements: <fieldset> forces legend/min-inline-size and fights the flex layout; role=group is the ARIA pattern for action clusters.
      role="group"
      aria-label={ariaLabel}
      data-slot="button-group"
      data-align={align}
      data-orientation={orientation}
      {...props}
      className={cn(
        "flex gap-2",
        isVertical
          ? "h-full min-h-0 w-full min-w-0 flex-col"
          : "w-full min-w-0 flex-wrap items-center",
        alignClass[align],
      )}
    >
      {children}
    </div>
  )
}

ButtonGroup.displayName = "ButtonGroup"

export { ButtonGroup }

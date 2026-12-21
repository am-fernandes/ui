"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ButtonGroupAlignContext } from "./_internal/button-group-align"
import type { ClosedDomProps } from "./_internal/dom-props"
import { stickyBarClass } from "./_internal/sticky-bar"
import { omitStyleProps } from "./_internal/strip-style-props"

export type ButtonGroupAlign = "start" | "center" | "end" | "between"
export type ButtonGroupOrientation = "auto" | "horizontal" | "vertical"
export type ButtonGroupWidth = "full" | "fit"

const alignClass: Record<ButtonGroupAlign, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
}

export interface ButtonGroupProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "role"> {
  children: React.ReactNode
  /**
   * Where the buttons sit along the main axis. The group spans its container
   * (`w-full` / `h-full`), so `start` replaces a `justify-self-start` wrapper,
   * `end` replaces `ml-auto` / `justify-end`, and `between` spreads actions
   * across the row. In the `footer` of a `Dialog` or a `Sheet`, a group with
   * no `align` goes to the end.
   * @default "start"
   */
  align?: ButtonGroupAlign
  /**
   * `auto` is a row that stacks on a phone (under 640px) when it holds two
   * or more text actions (`Button`, or a nested group): each one full width,
   * in reading order, instead of wrapping unevenly and cutting labels. An
   * `IconButton` among them (a "⋯" that opens a `DropdownMenu`, too) keeps
   * its square, on a line with the next icons, placed by `align`. A row of
   * `IconButton`s, or a group in the `AppShell`'s bar, stays a row.
   * `horizontal` is a row on every screen (a toolbar); `vertical`, a column
   * on every screen (a narrow panel), where an `IconButton` keeps its square
   * too.
   * @default "auto"
   */
  orientation?: ButtonGroupOrientation
  /**
   * `full` spans the container, so `align` places the actions. `fit` hugs the
   * actions: use it for a group nested inside `align="between"`, where the
   * outer group already puts it at the right edge.
   * @default "full"
   */
  width?: ButtonGroupWidth
  /**
   * The page's own actions at the end of a long form ("Salvar", "Cancelar"):
   * from 640px up, the group becomes a bar that stays at the bottom of the
   * screen while the content above it scrolls, and settles at its place when
   * the end arrives. It sticks while its parent is on screen, so make it the
   * last child of the content it closes (the `<form>` or the `Stack` of the
   * page), not wrapped in a box of its own. On a phone it stays at the end.
   * In the `AppShell`, the field that gets the focus is never left under it.
   * In a `Dialog` or a `Sheet`, the footer already stays in view: leave it
   * off.
   * @default false
   */
  sticky?: boolean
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
 * Closes action clustering only: the rest of the layout comes from `Stack`,
 * `Inline`, `Grid`, `PageLayout`, `FormLayout` and `FilterBar`. Not a
 * `SegmentedControl` — mutually exclusive options stay there.
 */
function ButtonGroup({
  children,
  align: alignProp,
  orientation = "auto",
  width = "full",
  sticky = false,
  "aria-label": ariaLabel,
  ref,
  ...rawProps
}: ButtonGroupProps) {
  const props = omitStyleProps(rawProps)
  const inheritedAlign = React.useContext(ButtonGroupAlignContext)
  const align = alignProp ?? inheritedAlign
  const isVertical = orientation === "vertical"
  const isFull = width === "full"

  return (
    <div
      ref={ref}
      // biome-ignore lint/a11y/useSemanticElements: <fieldset> forces legend/min-inline-size and fights the flex layout; role=group is the ARIA pattern for action clusters.
      {...props}
      role="group"
      aria-label={ariaLabel}
      data-slot="button-group"
      data-align={align}
      data-orientation={orientation}
      data-width={width}
      data-sticky={sticky ? "" : undefined}
      className={cn(
        "flex gap-2",
        isVertical
          ? cn("flex-col", isFull ? "h-full min-h-0 w-full min-w-0" : "w-fit max-w-full")
          : cn(isFull ? "w-full min-w-0" : "w-fit max-w-full", "flex-wrap items-center"),
        alignClass[align],
        sticky && stickyBarClass,
      )}
    >
      <ButtonGroupAlignContext.Provider value="start">{children}</ButtonGroupAlignContext.Provider>
    </div>
  )
}

ButtonGroup.displayName = "ButtonGroup"

export { ButtonGroup }

"use client"

import * as TabsPrimitive from "@radix-ui/react-tabs"
import * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export interface TabsItemData {
  value: string
  label: React.ReactNode
  content: React.ReactNode
  badge?: React.ReactNode
  disabled?: boolean
}

export interface TabsProps
  extends Omit<
    ClosedDomProps<
      React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
      "defaultValue",
      React.HTMLAttributes<HTMLDivElement>
    >,
    "children" | "asChild"
  > {
  items: TabsItemData[]
  /**
   * Keep the panels in the DOM, hidden while inactive, so what they hold
   * survives a tab switch: an uncontrolled form, table filters, an upload in
   * progress. Without it a panel is unmounted when you leave it.
   * @default false
   */
  keepMounted?: boolean
  /**
   * With `keepMounted`, mount each panel on its first visit (and keep it from
   * then on) instead of all at once. Without `keepMounted` only the active
   * panel is ever mounted, `lazy` or not.
   * @default false
   */
  lazy?: boolean
  ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.Root>>
  /** Accessible name of the list of tabs ("Seções do lead"). */
  "aria-label"?: string
  /** Id of a visible title that names the list of tabs. */
  "aria-labelledby"?: string
  /**
   * The tabs fill the height left in a column: the root grows, and the active
   * panel grows with it.
   * @default false
   */
  fill?: boolean
}

function Tabs({
  items,
  orientation,
  keepMounted = false,
  lazy = false,
  value,
  defaultValue,
  onValueChange,
  ref,
  // They name the list of tabs (role="tablist"), not the wrapper around it.
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  fill = false,
  ...props
}: TabsProps) {
  const isVertical = orientation === "vertical"
  // Without value or defaultValue the first tab that can be chosen is open:
  // Radix alone would select nothing (every tab unselected, no panel).
  const [internalValue, setInternalValue] = React.useState<string | undefined>(
    () => defaultValue ?? items.find((item) => !item.disabled)?.value,
  )
  const activeValue = value ?? internalValue

  // Panels visited so far: with `keepMounted` and `lazy`, they stay mounted.
  const [visited, setVisited] = React.useState<ReadonlySet<string>>(
    () => new Set(activeValue === undefined ? [] : [activeValue]),
  )
  if (activeValue !== undefined && !visited.has(activeValue)) {
    setVisited(new Set(visited).add(activeValue))
  }

  // A list wider than its container scrolls sideways; keep the active tab in
  // sight. Only the list scrolls (scrollLeft), never the page, as
  // scrollIntoView would.
  const listRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list || isVertical || activeValue === undefined) return
    const tab = list.querySelector<HTMLElement>('[data-state="active"]')
    if (!tab) return
    const margin = Number.parseFloat(getComputedStyle(list).paddingLeft) || 0
    const left = tab.offsetLeft - margin
    const right = tab.offsetLeft + tab.offsetWidth + margin
    if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth
    if (left < list.scrollLeft) list.scrollLeft = Math.max(0, left)
  }, [activeValue, isVertical])

  const handleValueChange = (v: string) => {
    if (value === undefined) setInternalValue(v)
    onValueChange?.(v)
  }

  return (
    <TabsPrimitive.Root
      ref={ref}
      data-slot="tabs"
      orientation={orientation}
      value={activeValue ?? ""}
      onValueChange={handleValueChange}
      {...omitStyleProps(props)}
      className={cn(
        isVertical ? "flex gap-2" : fill && "flex flex-col gap-2",
        fill && "min-h-0 flex-1",
      )}
    >
      <TabsPrimitive.List
        ref={listRef}
        data-slot="tabs-list"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          "relative inline-flex items-stretch rounded-track bg-muted p-1 text-muted-foreground",
          // Wider than its container: the list scrolls instead of spilling out
          // (start-aligned, or what overflows on the left would be out of reach).
          isVertical
            ? "flex-col justify-center"
            : cn(
                "max-w-full justify-start overflow-x-auto [scrollbar-width:thin]",
                fill && "self-start",
              ),
        )}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            data-slot="tabs-trigger"
            className={cn(
              "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-inner px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer state-layer focus-visible:focus-outline-inset disabled:pointer-events-none disabled:cursor-default disabled:opacity-50 data-[state=active]:bg-card data-[state=active]:text-foreground",
              // The active tab is a lighter fill; forced colours drop fills,
              // so it gets a system-coloured border there.
              "forced-colors:border forced-colors:border-transparent forced-colors:data-[state=active]:border-[Highlight]",
              // A `secondary` badge is the colour of the track: on an inactive
              // tab it takes the active tab's fill, so it still reads as a pill.
              "data-[state=inactive]:[&_[data-slot=badge][data-variant=secondary]:not([data-dot])]:bg-card",
            )}
          >
            {item.label}
            {item.badge ? <span data-slot="tabs-badge">{item.badge}</span> : null}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => {
        const isActive = item.value === activeValue
        const contentClass = cn(
          "focus-visible:focus-outline",
          isVertical || fill ? "min-h-0 flex-1" : "mt-2",
        )
        if (keepMounted) {
          if (lazy && !visited.has(item.value)) return null
          return (
            <TabsPrimitive.Content
              key={item.value}
              value={item.value}
              forceMount
              hidden={!isActive}
              data-slot="tabs-content"
              className={contentClass}
            >
              {item.content}
            </TabsPrimitive.Content>
          )
        }
        // Radix unmounts an inactive panel's content; `lazy` drops its empty shell too.
        if (lazy && !isActive) return null
        return (
          <TabsPrimitive.Content
            key={item.value}
            value={item.value}
            data-slot="tabs-content"
            className={contentClass}
          >
            {item.content}
          </TabsPrimitive.Content>
        )
      })}
    </TabsPrimitive.Root>
  )
}
Tabs.displayName = "Tabs"

export { Tabs }

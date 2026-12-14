"use client"

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"
import { ChevronsUpDown } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useLibraryLabels } from "../primitives/_internal/library-labels"
import { asTriggerElement } from "./_internal/trigger-child"

/** The library's texts in `Collapsible`. */
export interface CollapsibleLabels {
  /** Name of the default trigger when it has no `title`. `triggerLabel` wins over it. */
  toggle: string
}

export const defaultCollapsibleLabels: CollapsibleLabels = {
  toggle: "Alternar seção",
}

interface CollapsibleBaseProps {
  triggerSide?: "left" | "right"
  /**
   * Name of the default trigger when it has no `title`. Defaults to the
   * `UIProvider`'s `labels.collapsible.toggle`, or "Alternar seção".
   */
  triggerLabel?: string
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * The section cannot be opened or closed: the trigger is disabled (and the
   * default one looks it). An open section stays readable.
   */
  disabled?: boolean
  /**
   * Keep the content in the DOM while closed (hidden, out of the tab order),
   * so the uncontrolled fields of a collapsed section keep what was typed.
   * Closing then happens at once, without the collapse animation.
   * @default false
   */
  keepMounted?: boolean
  children: React.ReactNode
}

/** The default trigger: a full-width row with `title` and a chevron. */
interface CollapsibleTitleProps {
  /** Text of the default trigger. */
  title?: React.ReactNode
  trigger?: never
}

/** A trigger of your own, in place of the default row. */
interface CollapsibleTriggerProps {
  /**
   * Replaces the default chevron button: one element that takes a ref and
   * spreads props (a `Button`). It gets `aria-expanded` and `disabled`.
   */
  trigger: React.ReactNode
  title?: never
}

export type CollapsibleProps = CollapsibleBaseProps &
  (CollapsibleTitleProps | CollapsibleTriggerProps)

function Collapsible({
  title,
  trigger,
  triggerSide = "right",
  triggerLabel: triggerLabelProp,
  defaultOpen,
  open,
  onOpenChange,
  disabled,
  keepMounted = false,
  children,
}: CollapsibleProps) {
  const appLabels = useLibraryLabels("collapsible")
  const triggerLabel = triggerLabelProp ?? appLabels?.toggle ?? defaultCollapsibleLabels.toggle
  // Kept here, not only in Radix: `keepMounted` hides the content by itself.
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false)
  const isOpen = open ?? uncontrolledOpen
  const handleOpenChange = (next: boolean) => {
    if (open === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      data-trigger-side={triggerSide}
      open={isOpen}
      onOpenChange={handleOpenChange}
      disabled={disabled}
      className="w-full"
    >
      {trigger ? (
        <CollapsiblePrimitive.Trigger asChild data-slot="collapsible-trigger">
          {asTriggerElement(trigger)}
        </CollapsiblePrimitive.Trigger>
      ) : (
        <CollapsiblePrimitive.Trigger
          data-slot="collapsible-trigger"
          className={cn(
            "flex w-full items-center gap-2 rounded-element py-2 text-start text-sm font-medium",
            "cursor-pointer state-layer focus-visible:focus-outline",
            "disabled:cursor-default disabled:opacity-50",
          )}
          aria-label={title ? undefined : triggerLabel}
        >
          {/* A title with an avatar or an icon before the text lines up as a row. */}
          {title ? (
            <span className="flex min-w-0 flex-1 items-center gap-2">{title}</span>
          ) : (
            <span className="sr-only">{triggerLabel}</span>
          )}
          <ChevronsUpDown
            className={cn(
              "size-4 shrink-0 opacity-50",
              triggerSide === "left" ? "order-first" : "order-last",
            )}
          />
        </CollapsiblePrimitive.Trigger>
      )}
      <CollapsiblePrimitive.Content
        // Radix's `forceMount` keeps the element but never hides it: the
        // `hidden` attribute does. (Left out entirely otherwise: an explicit
        // `undefined` would override Radix's own.)
        {...(keepMounted ? { forceMount: true as const, hidden: !isOpen } : {})}
        data-slot="collapsible-content"
        className="overflow-hidden duration-(--duration-fast) ease-(--ease-standard) data-[state=closed]:animate-collapsible-up data-[state=closed]:ease-(--ease-exit) data-[state=open]:animate-collapsible-down"
      >
        {/* 8px under the trigger, inside the part that opens and closes. */}
        <div data-slot="collapsible-body" className="pt-2">
          {children}
        </div>
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  )
}

Collapsible.displayName = "Collapsible"

export { Collapsible }

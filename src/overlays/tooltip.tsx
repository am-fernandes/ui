"use client"

import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { Button } from "../primitives/button"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { useOverlayContainer } from "./_internal/overlay-container"
import {
  TOOLTIP_DELAY,
  TOOLTIP_SIDE_OFFSET,
  tooltipContentClass,
} from "./_internal/tooltip-content"
import { asTooltipTarget } from "./_internal/trigger-child"

export interface TooltipProps {
  content: React.ReactNode
  /**
   * The element the tooltip describes: one element that takes a ref and
   * spreads props (a `Button`, an `IconButton`, a link).
   *
   * A disabled control (`disabled`) gets no pointer or focus events, so it
   * cannot open a tooltip by itself. It is wrapped in a focusable `<span>`
   * that does: the tooltip opens on hover and on keyboard focus, which is the
   * place to say why the action is unavailable ("Só o gestor pode excluir").
   * Tooltips do not open on touch (a press activates the control): on a
   * phone, say it in the page too.
   */
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Where the tooltip opens. The gap to the trigger (4px) and the wait on
   * hover (200ms; keyboard focus opens at once) are the library's.
   */
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** The content panel (`[data-slot="tooltip-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

function isDisabledElement(node: React.ReactNode) {
  return React.isValidElement<{ disabled?: unknown }>(node) && node.props.disabled === true
}

/**
 * A `Button` (or the element a truncated `Button` draws): ButtonGroup and
 * FilterBar count it as a text action, and so the span around it.
 */
function isTextAction(node: React.ReactNode) {
  return (
    React.isValidElement<Record<string, unknown>>(node) &&
    (node.type === Button || node.props["data-text-action"] != null)
  )
}

function Tooltip({
  content,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side,
  align,
  ref,
  contentProps,
}: TooltipProps) {
  // Inside a Dialog, AlertDialog or Sheet the tooltip renders into the modal
  // (see `OverlayContainerProvider`). `null`: the modal is still mounting.
  const container = useOverlayContainer()
  // Text has no element for Radix to attach to: a term gets a focusable span.
  const target = asTooltipTarget(children)
  // Opened from a dark part of the page, the tooltip is dark too.
  const theme = useLayerTheme()
  const contentRef = useComposedRefs(theme.contentRef, ref)

  return (
    <TooltipPrimitive.Provider delayDuration={TOOLTIP_DELAY}>
      <TooltipPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger asChild data-slot="tooltip-trigger" ref={theme.anchorRef}>
          {isDisabledElement(target) ? (
            // The disabled control has `pointer-events: none` (Button,
            // IconButton), so the pointer reaches this span.
            <span
              // biome-ignore lint/a11y/noNoninteractiveTabindex: the only way a keyboard user reaches the explanation of a disabled control
              tabIndex={0}
              data-text-action={isTextAction(target) ? "" : undefined}
              className="inline-flex max-w-full cursor-default rounded-element focus-visible:focus-outline"
            >
              {target}
            </span>
          ) : (
            target
          )}
        </TooltipPrimitive.Trigger>
        {container === null ? null : (
          <TooltipPrimitive.Portal container={container}>
            <TooltipPrimitive.Content
              {...omitStyleProps(contentProps ?? {})}
              ref={contentRef}
              data-slot="tooltip-content"
              side={side}
              align={align}
              sideOffset={TOOLTIP_SIDE_OFFSET}
              className={cn(tooltipContentClass, theme.className)}
            >
              {content}
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Portal>
        )}
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

Tooltip.displayName = "Tooltip"

export { Tooltip }

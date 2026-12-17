"use client"

import * as React from "react"

/** `Element.matches` that treats an unsupported selector as a match (old engines). */
export function matchesSafely(element: Element, selector: string): boolean {
  try {
    return element.matches(selector)
  } catch {
    return true
  }
}

/**
 * Open state for a `Tooltip` that shows on hover and on keyboard focus only.
 *
 * Radix opens a tooltip on *any* focus, including focus placed by code: a
 * Dialog auto-focusing its first control, a DropdownMenu or a lightbox
 * handing focus back to its trigger. After a mouse interaction that tooltip
 * is noise, and it swallows the next Escape (it becomes the top layer).
 *
 *   const ref = React.useRef<HTMLButtonElement>(null)
 *   const [open, onOpenChange] = useHoverOrKeyboardTooltip(ref)
 *   <Tooltip content="…" open={open} onOpenChange={onOpenChange}><button ref={ref} /></Tooltip>
 */
export function useHoverOrKeyboardTooltip(
  target: React.RefObject<Element | null>,
): readonly [open: boolean, onOpenChange: (next: boolean) => void] {
  const [open, setOpen] = React.useState(false)
  const onOpenChange = (next: boolean) => {
    const node = target.current
    if (
      next &&
      node != null &&
      node === node.ownerDocument.activeElement &&
      !matchesSafely(node, ":focus-visible") &&
      !matchesSafely(node, ":hover")
    ) {
      return
    }
    setOpen(next)
  }
  return [open, onOpenChange] as const
}

export interface TruncationTooltip {
  truncated: boolean
  open: boolean
  measure: () => void
  onOpenChange: (next: boolean) => void
}

export function useTruncationTooltip(
  textRef: React.RefObject<HTMLElement | null>,
  hoverRef: React.RefObject<Element | null> = textRef,
): TruncationTooltip {
  const [truncated, setTruncated] = React.useState(false)
  const [tipOpen, onTipOpenChange] = useHoverOrKeyboardTooltip(hoverRef)
  const measure = React.useCallback(() => {
    const el = textRef.current
    if (el) setTruncated(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)
  }, [textRef])
  const onOpenChange = (next: boolean) => {
    if (next) measure()
    onTipOpenChange(next)
  }
  return { truncated, open: truncated && tipOpen, measure, onOpenChange }
}

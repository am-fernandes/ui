"use client"

import * as React from "react"

import { useHoverOrKeyboardTooltip } from "../../overlays/_internal/tooltip-open"
import { Tooltip } from "../../overlays/tooltip"
import { composeRefs } from "./compose-refs"

type TruncatedTextProps = Omit<React.HTMLAttributes<HTMLElement>, "className" | "style"> & {
  /** The element to render. @default "span" */
  as?: React.ElementType
  /** Library classes; the element must have `truncate` (or a line clamp) in them. */
  className: string
  children?: React.ReactNode
  ref?: React.Ref<HTMLElement>
}

/**
 * Text that ends in an ellipsis when it does not fit and then shows the whole
 * text in the library's `Tooltip` on hover, as `Button truncate`, `Token`,
 * `Stepper` and `FileUpload` already do. Text that fits opens nothing. The
 * full text stays in the DOM, so a screen reader reads it all either way.
 */
export function TruncatedText({
  as: Element = "span",
  className,
  children,
  ref,
  onPointerEnter,
  onFocus,
  ...props
}: TruncatedTextProps) {
  const textRef = React.useRef<HTMLElement | null>(null)
  const [truncated, setTruncated] = React.useState(false)
  const [tipOpen, onTipOpenChange] = useHoverOrKeyboardTooltip(textRef)
  const measure = () => {
    const el = textRef.current
    if (el) setTruncated(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight + 1)
  }
  return (
    <Tooltip
      content={children}
      open={truncated && tipOpen}
      onOpenChange={(next) => {
        if (next) measure()
        onTipOpenChange(next)
      }}
    >
      <Element
        {...props}
        ref={composeRefs(ref, textRef)}
        onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
          measure()
          onPointerEnter?.(event)
        }}
        onFocus={(event: React.FocusEvent<HTMLElement>) => {
          measure()
          onFocus?.(event)
        }}
        className={className}
      >
        {children}
      </Element>
    </Tooltip>
  )
}

"use client"

import * as ProgressPrimitive from "@radix-ui/react-progress"
import * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export type ProgressSize = "sm" | "md"

const sizeClasses: Record<ProgressSize, string> = {
  sm: "h-1",
  md: "h-2",
}

export interface ProgressProps
  extends Omit<
    ClosedDomProps<
      React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "value" | "max" | "asChild"
  > {
  /**
   * How far it got, from 0 to `max`. `null` or `undefined`: indeterminate (it
   * is running, nobody knows how long it takes), drawn as a moving segment.
   */
  value?: number | null
  /** The value of "done": 7 for step 3 of 7. @default 100 */
  max?: number
  /** Track height: `"sm"` 4px (compact rows, uploads), `"md"` 8px (default). @default "md" */
  size?: ProgressSize
  /**
   * What is running ("Enviando documentos"), shown above the bar and naming
   * it. Without it, name the bar with `aria-label` or `aria-labelledby`.
   */
  label?: string
  ref?: React.Ref<React.ComponentRef<typeof ProgressPrimitive.Root>>
}

function Progress({ value, max = 100, size = "md", label, ref, ...rawProps }: ProgressProps) {
  const props = omitStyleProps(rawProps)
  const labelId = React.useId()
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100
  const indeterminate = value == null || Number.isNaN(value)
  const safeValue = indeterminate ? null : Math.max(0, Math.min(safeMax, value))
  const percent = safeValue == null ? 0 : (safeValue / safeMax) * 100

  const bar = (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress"
      data-size={size}
      value={safeValue}
      max={safeMax}
      {...props}
      {...(label ? { "aria-labelledby": labelId } : {})}
      className={cn(
        "relative w-full overflow-hidden rounded-inner bg-primary/20",
        sizeClasses[size],
        // Forced colours flatten both backgrounds to the window colour: the
        // track gets an outline and the filled part the system highlight.
        "forced-colors:border forced-colors:border-[CanvasText]",
      )}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 bg-primary transition-transform duration-(--duration-medium-min) ease-(--ease-standard) forced-colors:bg-[Highlight]",
          // Reduced motion: a still third in the middle of the track.
          indeterminate &&
            "w-1/3 animate-progress-indeterminate motion-reduce:translate-x-full motion-reduce:animate-none",
        )}
        style={indeterminate ? undefined : { transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>
  )
  if (!label) return bar
  return (
    <div data-slot="progress-field" className="flex w-full flex-col gap-1">
      <span id={labelId} data-slot="progress-label" className="text-sm">
        {label}
      </span>
      {bar}
    </div>
  )
}

Progress.displayName = "Progress"

export { Progress }

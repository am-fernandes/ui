import { cn } from "@/lib/utils"
import { motionTooltip } from "./animations"

/** Wait, in ms, between the pointer resting on an element and its tooltip opening. */
export const TOOLTIP_DELAY = 200

/** Gap, in px, between the element and its tooltip. */
export const TOOLTIP_SIDE_OFFSET = 4

/** The tooltip panel: one look for `Tooltip` and `TitleTooltips`. */
export const tooltipContentClass = cn(
  // At most 320px (or the screen less 16px): longer texts wrap.
  "z-[var(--z-tooltip)] max-w-[min(20rem,calc(100vw-1rem))] overflow-hidden rounded-element bg-primary px-3 py-1.5 text-xs text-pretty break-words text-primary-foreground",
  motionTooltip,
  // A tooltip opens as "delayed-open" (after the hover delay) or
  // "instant-open" (moving from one tooltip to the next), never as "open".
  "data-[state=delayed-open]:animate-in data-[state=instant-open]:animate-in data-[state=closed]:animate-out",
  "data-[state=closed]:fade-out-0 data-[state=delayed-open]:fade-in-0 data-[state=instant-open]:fade-in-0",
  "data-[state=closed]:zoom-out-95 data-[state=delayed-open]:zoom-in-95 data-[state=instant-open]:zoom-in-95",
  "origin-[var(--radix-tooltip-content-transform-origin)]",
)

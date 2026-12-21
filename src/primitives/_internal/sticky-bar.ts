import { cn } from "@/lib/utils"

/**
 * A bar of actions that stays at the bottom of the scroll area from 640px up
 * (the `AppShell`'s main, or the page) while the content above it scrolls,
 * and settles at its place when the end of its parent arrives. Opaque, in the
 * colour of the surface it sits on (the page, or a `Card`), with a divider on
 * top. Over the content that scrolls under it, pinned table columns (`z-[1]`)
 * included; under every overlay. On a phone it stays at the end: stacked
 * buttons would hide a quarter of the screen, and the keyboard covers it
 * while a field has the focus.
 *
 * `data-sticky` on the bar lets the `AppShell` keep the focused field above it.
 */
export const stickyBarClass = cn(
  "border-t border-border bg-background py-3 in-data-[slot=card]:bg-card",
  "sm:sticky sm:bottom-0 sm:z-[2]",
)

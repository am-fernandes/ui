"use client"

import { Loader2 } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useHoverOrKeyboardTooltip } from "../overlays/_internal/tooltip-open"
import { Tooltip, type TooltipProps } from "../overlays/tooltip"
import { useAnnounceWhen } from "./_internal/announce"
import { buttonVariants } from "./_internal/button-with-class"
import { useComposedRefs } from "./_internal/compose-refs"
import { type ControlSize, controlSquare } from "./_internal/control-size"
import type { ButtonDomProp, ClosedDomProps } from "./_internal/dom-props"
import { useLibraryLabels } from "./_internal/library-labels"
import { ignoreActivation, unavailableHandlers } from "./_internal/soft-disabled"
import { omitStyleProps } from "./_internal/strip-style-props"
import { type ButtonLabels, defaultButtonLabels } from "./button"

/**
 * `sm` 32px — dense rows (table actions, menu footers); `md` 40px; `lg` 44px —
 * touch target. A square of the shared control height, so it lines up with a
 * `Button` or an `Input` of the same size.
 */
export type IconButtonSize = ControlSize

export type IconButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost"

export interface IconButtonProps
  extends Omit<
    ClosedDomProps<React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonDomProp>,
    "children" | "aria-label"
  > {
  /** The icon (e.g. a lucide-react element). Sized to 16px (20px at `lg`). */
  icon: React.ReactNode
  /**
   * What the button does ("Editar", "Notificações"). Required: it is the
   * accessible name and, by default, the tooltip text.
   */
  label: string
  /** Same colours as `Button`. @default "ghost" */
  variant?: IconButtonVariant
  /** @default "md" */
  size?: IconButtonSize
  /**
   * The action is not available. The button is dimmed and ignores clicks and
   * the keyboard, but it is never natively disabled: it is `aria-disabled`,
   * so Tab still reaches it and its tooltip still says what it is. An icon
   * with no tooltip and no focus would be a mystery, in a table row above all.
   */
  disabled?: boolean
  /**
   * The action is running: a spinner takes the place of the icon and the
   * button ignores clicks, keeping the focus (`aria-busy`, `aria-disabled`).
   */
  loading?: boolean
  /** Show `label` as a tooltip on hover/focus. @default true */
  tooltip?: boolean
  /** Tooltip side. @default "top" */
  tooltipSide?: TooltipProps["side"]
  /** Text for screen readers (`loading`). Defaults in `defaultButtonLabels`. */
  labels?: Partial<ButtonLabels>
  ref?: React.Ref<HTMLButtonElement>
}

/**
 * Square button with only an icon. Unlike `Button`, the accessible name is
 * mandatory (`label`) and shows up as a tooltip, so the action is never a
 * mystery for mouse or screen-reader users.
 *
 * Defaults to `type="button"` so an icon inside a form (clear, copy, toggle
 * visibility) never submits it by accident.
 */
function IconButton({
  icon,
  label,
  variant = "ghost",
  size = "md",
  loading = false,
  tooltip = true,
  tooltipSide,
  disabled = false,
  type = "button",
  labels,
  onClick,
  ref,
  ...props
}: IconButtonProps) {
  const buttonRef = React.useRef<HTMLButtonElement | null>(null)
  const unavailable = disabled || loading
  const appLabels = useLibraryLabels("button")
  useAnnounceWhen(loading, labels?.loading ?? appLabels?.loading ?? defaultButtonLabels.loading)
  const mergedRef = useComposedRefs(buttonRef, ref)

  // On hover and on keyboard focus only, not on focus placed by code.
  const [tooltipOpen, handleTooltipOpenChange] = useHoverOrKeyboardTooltip(buttonRef)

  const button = (
    <button
      ref={mergedRef}
      type={type}
      data-slot="icon-button"
      aria-label={label}
      aria-busy={loading || undefined}
      // Never the native `disabled`: it would hide the tooltip, the only
      // text this button has, and take the button out of the tab order.
      aria-disabled={unavailable || undefined}
      {...omitStyleProps(props)}
      // After the props: a menu's trigger passes its own `data-disabled`
      // (empty) through them, and the dimmed look hangs on this one.
      data-disabled={disabled ? "" : undefined}
      // The trigger of a menu or popover renames `data-slot`; this mark stays,
      // so a ButtonGroup stacked on a phone keeps the square at its size.
      data-icon-action=""
      data-loading={loading ? "" : undefined}
      className={cn(
        buttonVariants({ variant, size }),
        // A square never gives way in a tight row: the text beside it does.
        "shrink-0 p-0",
        controlSquare[size],
        size === "lg" && "[&_svg]:size-5",
      )}
      // Unavailable, it opens nothing either: a DropdownMenu or a Select
      // around it opens on pointerdown and on keys, not on click.
      {...(unavailable ? unavailableHandlers(props.onKeyDown) : null)}
      onClick={unavailable ? ignoreActivation : onClick}
    >
      {loading ? (
        <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        icon
      )}
    </button>
  )

  if (!tooltip) return button
  return (
    <Tooltip
      content={label}
      side={tooltipSide}
      open={tooltipOpen}
      onOpenChange={handleTooltipOpenChange}
    >
      {button}
    </Tooltip>
  )
}

IconButton.displayName = "IconButton"

export { IconButton }

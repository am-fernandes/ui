"use client"

import * as PopoverPrimitive from "@radix-ui/react-popover"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { motionPopover } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { readLibraryClass } from "./_internal/library-class"
import { useModalOpen, useReturnFocus } from "./_internal/modal-state"
import { useOverlayContainer } from "./_internal/overlay-container"
import { asAnchorElement, asTriggerElement } from "./_internal/trigger-child"

type PopoverContentProps = React.ComponentProps<typeof PopoverPrimitive.Content>

export type PopoverWidth = "sm" | "md" | "lg" | "auto" | "trigger"
export type PopoverPadding = "default" | "compact" | "none"

const widthClasses: Record<PopoverWidth, string> = {
  sm: "w-56",
  md: "w-72",
  lg: "w-96",
  auto: "w-auto",
  trigger: "w-(--radix-popover-trigger-width)",
}

const paddingClasses: Record<PopoverPadding, string> = {
  default: "p-4",
  compact: "p-1.25",
  none: "p-0",
}

export interface PopoverProps {
  /** Element that opens and closes the popover, and that it points at. */
  trigger?: React.ReactNode
  /**
   * Element the popover points at without opening it: a table cell, a field,
   * a line of text. Open it with `open`. Use it instead of `trigger` when
   * something else opens the popover; without either one the popover has
   * nowhere to go.
   */
  anchor?: React.ReactNode
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: "start" | "center" | "end"
  /**
   * Where the panel opens. The gap to the trigger (4px) and the room kept
   * from the edges of the screen (8px) are the library's.
   */
  side?: "top" | "right" | "bottom" | "left"
  /**
   * Panel width on the closed scale: `sm` 224px, `md` 288px, `lg` 384px,
   * `auto` hugs content, `trigger` matches the trigger width.
   * @default "md"
   */
  width?: PopoverWidth
  /**
   * Inner spacing: `"default"` 16px, `"compact"` 5px (lists, mini calendars),
   * `"none"` 0px (edge-to-edge panels).
   * @default "default"
   */
  padding?: PopoverPadding
  modal?: boolean
  /**
   * Name of the popover, which is a `role="dialog"`: "Filtros", "Cidades".
   * Without this or `aria-labelledby` it is named by its trigger; with
   * neither a name nor a trigger, a warning in development.
   */
  "aria-label"?: string
  /** Id of the element that names the popover (its title). */
  "aria-labelledby"?: string
  onInteractOutside?: PopoverContentProps["onInteractOutside"]
  onPointerDownOutside?: PopoverContentProps["onPointerDownOutside"]
  onFocusOutside?: PopoverContentProps["onFocusOutside"]
  onEscapeKeyDown?: PopoverContentProps["onEscapeKeyDown"]
  /** The content panel (`[data-slot="popover-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

function Popover({
  trigger,
  anchor,
  children,
  open,
  defaultOpen,
  onOpenChange,
  align = "center",
  side,
  width = "md",
  padding = "default",
  modal,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  onInteractOutside,
  onPointerDownOutside,
  onFocusOutside,
  onEscapeKeyDown,
  ref,
  contentProps,
  ...libraryProps
}: PopoverProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange })
  const interactedOutsideRef = React.useRef(false)
  const handleOpenChange = (next: boolean) => {
    if (next) interactedOutsideRef.current = false
    setOpen(next)
  }
  const returnFocus = useReturnFocus({
    open: isOpen,
    hasTrigger: Boolean(trigger),
    onCloseAutoFocus: (event) => {
      if (interactedOutsideRef.current) {
        interactedOutsideRef.current = false
        event.preventDefault()
      }
    },
  })
  // Inside a Dialog, AlertDialog or Sheet the content renders into the modal
  // (not into <body>), where the wheel and touch scrolling are not locked.
  // `null`: the modal is mounting; its element comes in the next pass.
  const container = useOverlayContainer()
  // Opened from a dark part of the page, the popover is dark too.
  const theme = useLayerTheme()
  const contentRef = useComposedRefs(theme.contentRef, ref)
  const painted = readLibraryClass(libraryProps)

  const placed = Boolean(trigger || anchor)
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !placed) {
      console.warn(
        "[Popover] Sem `trigger` nem `anchor`, o popover não tem onde se posicionar e abre fora da tela. Passe `anchor` com o elemento para onde ele aponta.",
      )
    }
  }, [placed])

  // The content is a role="dialog": it needs a name, read when focus enters.
  // Without one of its own it is named by its trigger, as a menu is by its
  // button. (The trigger keeps an id it already has.)
  const triggerElement = asTriggerElement(trigger)
  const generatedTriggerId = React.useId()
  const triggerId =
    React.isValidElement<{ id?: string }>(triggerElement) && triggerElement.props.id
      ? triggerElement.props.id
      : generatedTriggerId
  const labelledBy = ariaLabelledby ?? (ariaLabel || !trigger ? undefined : triggerId)
  const named = Boolean(ariaLabel || labelledBy)
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !named) {
      console.warn(
        '[Popover] O conteúdo é um role="dialog" sem nome: passe `aria-label` (ex.: "Filtros") ou `aria-labelledby` com o id do título.',
      )
    }
  }, [named])

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange} modal={modal}>
      {trigger ? (
        <PopoverPrimitive.Trigger
          asChild
          data-slot="popover-trigger"
          id={triggerId}
          ref={theme.anchorRef}
        >
          {triggerElement}
        </PopoverPrimitive.Trigger>
      ) : null}
      {anchor ? (
        <PopoverPrimitive.Anchor asChild data-slot="popover-anchor" ref={theme.anchorRef}>
          {asAnchorElement(anchor)}
        </PopoverPrimitive.Anchor>
      ) : null}
      {container === null ? null : (
        <PopoverPrimitive.Portal container={container}>
          <PopoverPrimitive.Content
            {...omitStyleProps(contentProps ?? {})}
            ref={contentRef}
            data-slot="popover-content"
            align={align}
            side={side}
            sideOffset={4}
            collisionPadding={8}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            onInteractOutside={(event) => {
              onInteractOutside?.(event)
              // Not modal, focus stays where the click put it, as in Radix.
              // Modal, the click lands on the inert page and moves no focus:
              // it goes back to the trigger or the opener, as on Escape.
              if (!modal && !event.defaultPrevented) interactedOutsideRef.current = true
            }}
            onPointerDownOutside={onPointerDownOutside}
            onFocusOutside={onFocusOutside}
            onEscapeKeyDown={onEscapeKeyDown}
            onCloseAutoFocus={returnFocus}
            className={cn(
              "z-(--z-popover) rounded-container border border-border-strong bg-popover text-popover-foreground outline-none",
              widthClasses[width],
              paddingClasses[padding],
              // Never taller than the room Radix measures between the trigger
              // and the edge of the screen (less the 8px kept clear): the rest
              // scrolls.
              "max-h-(--radix-popover-content-available-height) overflow-y-auto overscroll-contain",
              motionPopover,
              "data-[state=open]:animate-in data-[state=closed]:animate-out",
              "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
              "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
              "origin-(--radix-popover-content-transform-origin)",
              theme.className,
              painted,
            )}
          >
            {children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      )}
    </PopoverPrimitive.Root>
  )
}

Popover.displayName = "Popover"

export { Popover }

"use client"

import * as DialogPrimitive from "@radix-ui/react-dialog"
import { type VariantProps, cva } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"
import type { ActionSpec, PrimaryActionSpec } from "../primitives/_internal/actions"
import { ButtonGroupAlignContext } from "../primitives/_internal/button-group-align"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TYPE_SCALE } from "../primitives/_internal/type-scale"
import { motionSheet, sheetOverlayBase } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { keepFocusRingInView, modalBodyClass, useBodyTabStop } from "./_internal/modal-body"
import { ModalCloseButton, titleBesideClose, useCloseLabel } from "./_internal/modal-close"
import {
  type ModalFooter,
  useModalFooter,
  useModalOpen,
  useReturnFocus,
} from "./_internal/modal-state"
import { OverlayContainerProvider, useOverlayContainerState } from "./_internal/overlay-container"
import { isToastFocused, isToastPress } from "./_internal/toasts"
import { isTourPress } from "./_internal/tour-press"
import { asTriggerElement } from "./_internal/trigger-child"

// The panel is a column: title, description and footer keep their size, the
// body (`modalBodyClass`) takes what is left and scrolls. Side panels are as
// tall as the screen; top and bottom ones grow with their content up to the
// height of the screen, less 2rem of page left in view.
//
// `translate-0` moves nothing. It makes the panel the containing block of the
// `position: fixed` layers rendered inside it (popover, menu, tooltip) at rest
// too, as the slide animation's transform already does while it runs.
// Otherwise a layer opened during the slide is placed against the panel and,
// when the panel stops, against the screen: it jumps for a frame.
const sheetVariants = cva(
  cn(
    "fixed z-[var(--z-modal)] flex translate-0 flex-col gap-4 border-border-strong bg-popover p-6 text-popover-foreground transition",
    "data-[state=open]:animate-in data-[state=closed]:animate-out",
    motionSheet,
  ),
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 max-h-[calc(100dvh-2rem)] border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom:
          "inset-x-0 bottom-0 max-h-[calc(100dvh-2rem)] border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
        right:
          "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
      },
      // Width of a side panel from the `sm` breakpoint up (below it, 3/4 of
      // the screen). Top and bottom panels take the whole width.
      size: { sm: "", md: "", lg: "" },
    },
    compoundVariants: [
      { side: ["left", "right"], size: "sm", className: "sm:max-w-xs" },
      { side: ["left", "right"], size: "md", className: "sm:max-w-sm" },
      { side: ["left", "right"], size: "lg", className: "sm:max-w-2xl" },
    ],
    defaultVariants: { side: "right", size: "md" },
  },
)

/** The edge a `Sheet` slides in from. */
export type SheetSide = NonNullable<VariantProps<typeof sheetVariants>["side"]>

export interface SheetProps {
  /** @default "right" */
  side?: SheetSide
  /**
   * Width of a side panel (`left`, `right`) from the `sm` breakpoint up:
   * `sm` 320px, `md` 384px, `lg` 672px. Below it, 3/4 of the screen. Top and
   * bottom panels take the whole width.
   * @default "md"
   */
  size?: "sm" | "md" | "lg"
  trigger?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /**
   * Body of the panel. It takes the room between the header and the footer
   * and scrolls when its content is taller than that.
   */
  children?: React.ReactNode
  /**
   * Footer slot, at the bottom of the panel (flex-end, gap-2).
   *
   * Also takes a function, which receives `close`: the way an uncontrolled
   * modal closes from "Cancelar".
   *
   * ```tsx
   * footer={({ close }) => (
   *   <>
   *     <Button variant="outline" onClick={close}>Cancelar</Button>
   *     <Button type="submit" form="proposta">Salvar</Button>
   *   </>
   * )}
   * ```
   */
  footer?: ModalFooter
  /**
   * The main action, as data: the library draws the filled button (red with
   * `tone: "destructive"`) at the right of the footer. It closes the modal
   * when its `onClick` returns or its Promise resolves (with a spinner
   * meanwhile), and stays open when it throws or rejects. With `form`, it
   * submits the form in the body and your `onSubmit` decides. Prefer this to
   * `footer`.
   */
  primaryAction?: PrimaryActionSpec
  /**
   * The second action, outlined, before the main one. Without `onClick`,
   * `href` or `form`, it only closes the modal: `{ label: "Cancelar" }`.
   * With an `onClick` ("Limpar"), it runs it and the modal stays open.
   */
  secondaryAction?: ActionSpec
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * When `false`, Escape and a press outside do not close the panel, and the
   * X is hidden: for a step that has to end on one of the footer's buttons.
   * @default true
   */
  dismissible?: boolean
  /**
   * Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or
   * `defaultDialogLabels.close` ("Fechar").
   */
  closeLabel?: string
  hideCloseButton?: boolean
  /** Radix's auto-focus on open (e.g. to choose the first focused field). */
  onOpenAutoFocus?: (event: Event) => void
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o painel abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** The content panel (`[data-slot="sheet-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

function Sheet({
  trigger,
  title,
  description,
  children,
  footer,
  primaryAction,
  secondaryAction,
  open,
  defaultOpen,
  onOpenChange,
  side = "right",
  size = "md",
  dismissible = true,
  closeLabel: closeLabelProp,
  hideCloseButton = false,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ref,
  contentProps,
}: SheetProps) {
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange })
  const closeLabel = useCloseLabel(closeLabelProp)
  // While the main action works, the modal stays open: the X, Escape, a
  // click outside and the secondary action wait for it, as in AlertDialog.
  const [busy, setBusy] = React.useState(false)
  const handleOpenChange = (next: boolean) => {
    if (!next && busy) return
    setOpen(next)
  }
  // Without a `trigger`, focus goes back to where it was when the panel opened.
  const returnFocus = useReturnFocus({
    open: isOpen,
    hasTrigger: Boolean(trigger),
    onCloseAutoFocus,
  })
  // The popovers, menus and tooltips opened inside the panel render into its
  // content element (see `OverlayContainerProvider`).
  const [overlayContainer, contentRef] = useOverlayContainerState()
  // Opened from a dark part of the page, the modal and its backdrop are dark too.
  const theme = useLayerTheme()
  const composedContentRef = useComposedRefs(contentRef, theme.contentRef, ref)
  // A long text with nothing to focus is still reachable by keyboard.
  const bodyTabStop = useBodyTabStop()
  const footerContent = useModalFooter(
    "Sheet",
    { footer, primaryAction, secondaryAction },
    () => setOpen(false),
    setBusy,
  )

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <DialogPrimitive.Trigger asChild ref={theme.anchorRef}>
          {asTriggerElement(trigger)}
        </DialogPrimitive.Trigger>
      ) : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="sheet-overlay"
          className={cn(sheetOverlayBase, theme.className)}
        />
        <DialogPrimitive.Content
          {...omitStyleProps(contentProps ?? {})}
          ref={composedContentRef}
          data-slot="sheet-content"
          // Without a description Radix may still point at an id no element
          // has: keep only the app's own description, if it gave one.
          {...(description ? {} : { "aria-describedby": contentProps?.["aria-describedby"] })}
          data-side={side}
          data-size={size}
          className={cn(sheetVariants({ side, size }), theme.className)}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={returnFocus}
          // A toast floats above the panel and belongs to no modal: a press on
          // it, or Escape typed in it, is not for the panel.
          onEscapeKeyDown={(e) => {
            if (!dismissible || isToastFocused()) e.preventDefault()
          }}
          onPointerDownOutside={(e) => {
            if (!dismissible || isToastPress(e) || isTourPress(e)) e.preventDefault()
          }}
          onInteractOutside={(e) => {
            if (!dismissible || isToastPress(e) || isTourPress(e)) e.preventDefault()
          }}
        >
          <OverlayContainerProvider container={overlayContainer}>
            <DialogPrimitive.Title
              data-slot="sheet-title"
              className={cn(
                "shrink-0",
                TYPE_SCALE.section,
                dismissible && !hideCloseButton && titleBesideClose,
              )}
            >
              {title}
            </DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description
                data-slot="sheet-description"
                className="shrink-0 text-sm text-muted-foreground"
              >
                {description}
              </DialogPrimitive.Description>
            ) : null}
            {children ? (
              <div
                data-slot="sheet-body"
                ref={bodyTabStop.ref}
                tabIndex={bodyTabStop.tabIndex}
                className={cn(modalBodyClass(), "flex-1")}
                onFocus={keepFocusRingInView}
              >
                {children}
              </div>
            ) : null}
            {footerContent ? (
              // `mt-auto`: with no body to fill the panel, the footer still
              // goes to the bottom.
              <div data-slot="sheet-footer" className="mt-auto flex shrink-0 justify-end gap-2">
                <ButtonGroupAlignContext.Provider value="end">
                  {footerContent}
                </ButtonGroupAlignContext.Provider>
              </div>
            ) : null}
            {dismissible && !hideCloseButton ? (
              <ModalCloseButton label={closeLabel} slot="sheet-close" disabled={busy} />
            ) : null}
          </OverlayContainerProvider>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

Sheet.displayName = "Sheet"

export { Sheet }

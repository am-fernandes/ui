"use client"

import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as React from "react"

import { cn } from "@/lib/utils"
import type { ActionSpec, PrimaryActionSpec } from "../primitives/_internal/actions"
import { ButtonGroupAlignContext } from "../primitives/_internal/button-group-align"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TYPE_SCALE } from "../primitives/_internal/type-scale"
import { dialogContentBase, overlayBase } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { readLibraryClass } from "./_internal/library-class"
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

export interface DialogProps {
  /** Element that opens the dialog. Omit for fully controlled use. */
  trigger?: React.ReactNode
  /** Required for a11y (Radix logs a warning otherwise). */
  title: React.ReactNode
  description?: React.ReactNode
  /**
   * Body content, between the header and the footer. The dialog never grows
   * past the screen: when the body is taller than the room left, it scrolls
   * and title, description and footer stay in place.
   */
  children?: React.ReactNode
  /**
   * Footer slot (renders flex-end justify with gap-2). Stays at the bottom.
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
   * When `false`, prevents Escape key and overlay click from closing the dialog,
   * and hides the X close button. Useful for required confirmations or step flows.
   * Default `true`.
   */
  dismissible?: boolean
  hideCloseButton?: boolean
  /**
   * Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or
   * `defaultDialogLabels.close` ("Fechar").
   */
  closeLabel?: string
  /** Handler do auto-focus do Radix ao abrir (ex.: direcionar o foco inicial). */
  onOpenAutoFocus?: (event: Event) => void
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o diálogo abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** Visual size of the modal. */
  size?: "sm" | "md" | "lg" | "xl"
  /**
   * Inner spacing of the panel, on the same scale as `Card` and `Popover`:
   * `"default"` 24px, `"compact"` 16px (a short confirmation, a dense form),
   * `"none"` for edge-to-edge content (command lists, media lightboxes).
   * @default "default"
   */
  padding?: "default" | "compact" | "none"
  /** The content panel (`[data-slot="dialog-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
} as const

function Dialog({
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
  dismissible = true,
  hideCloseButton = false,
  closeLabel: closeLabelProp,
  onOpenAutoFocus,
  onCloseAutoFocus,
  size = "md",
  padding = "default",
  ref,
  contentProps,
  ...libraryProps
}: DialogProps) {
  const showCloseButton = dismissible && !hideCloseButton
  const [isOpen, setOpen] = useModalOpen({ open, defaultOpen, onOpenChange })
  const closeLabel = useCloseLabel(closeLabelProp)
  // While the main action works, the modal stays open: the X, Escape, a
  // click outside and the secondary action wait for it, as in AlertDialog.
  const [busy, setBusy] = React.useState(false)
  const handleOpenChange = (next: boolean) => {
    if (!next && busy) return
    setOpen(next)
  }
  // Without a `trigger`, focus goes back to where it was when the dialog opened.
  const returnFocus = useReturnFocus({
    open: isOpen,
    hasTrigger: Boolean(trigger),
    onCloseAutoFocus,
  })
  // The popovers, menus and tooltips opened inside the dialog render into its
  // content element (see `OverlayContainerProvider`).
  const [overlayContainer, contentRef] = useOverlayContainerState()
  // Opened from a dark part of the page, the modal and its backdrop are dark too.
  const theme = useLayerTheme()
  const composedContentRef = useComposedRefs(contentRef, theme.contentRef, ref)
  // A long text with nothing to focus is still reachable by keyboard.
  const bodyTabStop = useBodyTabStop()
  const footerContent = useModalFooter(
    "Dialog",
    { footer, primaryAction, secondaryAction },
    () => setOpen(false),
    setBusy,
  )
  const painted = readLibraryClass(libraryProps)

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <DialogPrimitive.Trigger asChild data-slot="dialog-trigger" ref={theme.anchorRef}>
          {asTriggerElement(trigger)}
        </DialogPrimitive.Trigger>
      ) : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="dialog-overlay"
          className={cn(overlayBase, theme.className)}
        />
        <DialogPrimitive.Content
          {...omitStyleProps(contentProps ?? {})}
          ref={composedContentRef}
          data-slot="dialog-content"
          // Without a description Radix may still point at an id no element
          // has: keep only the app's own description, if it gave one.
          {...(description ? {} : { "aria-describedby": contentProps?.["aria-describedby"] })}
          className={cn(
            dialogContentBase,
            SIZE_CLASSES[size],
            padding === "compact" && "gap-3 p-4",
            padding === "none" && "gap-0 p-0",
            theme.className,
            painted,
          )}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={returnFocus}
          onEscapeKeyDown={(e) => {
            if (!dismissible || isToastFocused()) e.preventDefault()
          }}
          // What is "outside" is Radix's call, and it follows the React tree:
          // a press in a popover, menu, calendar or list opened from the
          // dialog (they also render inside its content) is a press inside.
          // The dialog used to add guesses of its own, down to "is there a
          // grid anywhere in the document", and stopped closing on a page
          // with a table, a date field or a command list. The exceptions
          // are a toast or a Tour step: they float above the dialog and belong to no modal.
          onPointerDownOutside={(e) => {
            if (!dismissible || isToastPress(e) || isTourPress(e)) e.preventDefault()
          }}
          onInteractOutside={(e) => {
            if (!dismissible || isToastPress(e) || isTourPress(e)) e.preventDefault()
          }}
        >
          <OverlayContainerProvider container={overlayContainer}>
            <DialogPrimitive.Title
              data-slot="dialog-title"
              className={cn("shrink-0", TYPE_SCALE.section, showCloseButton && titleBesideClose)}
            >
              {title}
            </DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description
                data-slot="dialog-description"
                className="shrink-0 text-sm text-muted-foreground"
              >
                {description}
              </DialogPrimitive.Description>
            ) : null}
            {children ? (
              <div
                data-slot="dialog-body"
                ref={bodyTabStop.ref}
                tabIndex={bodyTabStop.tabIndex}
                className={modalBodyClass(padding === "none" ? "p-0" : painted)}
                onFocus={keepFocusRingInView}
              >
                {children}
              </div>
            ) : null}
            {footerContent ? (
              <div data-slot="dialog-footer" className="flex shrink-0 justify-end gap-2">
                <ButtonGroupAlignContext.Provider value="end">
                  {footerContent}
                </ButtonGroupAlignContext.Provider>
              </div>
            ) : null}
            {showCloseButton ? (
              <ModalCloseButton
                label={closeLabel}
                disabled={busy}
                slot="dialog-close"
                compact={padding === "compact"}
              />
            ) : null}
          </OverlayContainerProvider>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

Dialog.displayName = "Dialog"

export { Dialog }
export { type DialogLabels, defaultDialogLabels } from "./_internal/modal-close"
export type { OverlayContentProps } from "./_internal/content-props"
export type { ModalFooter, ModalFooterHelpers } from "./_internal/modal-state"

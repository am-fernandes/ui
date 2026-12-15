"use client"

import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog"
import { Loader2 } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { ButtonWithClass } from "../primitives/_internal/button-with-class"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { useLibraryLabels } from "../primitives/_internal/library-labels"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TYPE_SCALE } from "../primitives/_internal/type-scale"
import { dialogContentBase, overlayBase } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { libraryClass } from "./_internal/library-class"
import { keepFocusRingInView, modalBodyClass, useBodyTabStop } from "./_internal/modal-body"
import { useModalOpen, useReturnFocus } from "./_internal/modal-state"
import { OverlayContainerProvider, useOverlayContainerState } from "./_internal/overlay-container"
import { isToastFocused } from "./_internal/toasts"
import { asTriggerElement } from "./_internal/trigger-child"

/** The library's texts in `AlertDialog`, when it gives no labels of its own. */
export interface AlertDialogLabels {
  /** The confirm button. `confirmLabel` wins over it. */
  confirm: string
  /** The cancel button. `cancelLabel` wins over it. */
  cancel: string
}

export const defaultAlertDialogLabels: AlertDialogLabels = {
  confirm: "Confirmar",
  cancel: "Cancelar",
}

/** What an `AlertDialog` confirms: an ordinary action, or one that destroys. */
export type AlertDialogTone = "default" | "destructive"

export interface AlertDialogProps {
  trigger?: React.ReactNode
  title: React.ReactNode
  /**
   * What happens if the user confirms ("Esta ação não pode ser desfeita.").
   * Optional, but an alert dialog should have one: it is what a screen
   * reader reads after the title, and Radix warns in development without it.
   */
  description?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Called on the confirm button. Return a Promise (the request behind
   * "Aprovar") and the dialog waits for it: the button shows a spinner, both
   * buttons and Escape are ignored, the dialog closes when it resolves and
   * stays open when it rejects, so the consumer can show the error inside it
   * (in `children`) or in a toast and the user can try again.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing (any function the consumer already has), or a Promise to wait for
  onConfirm: () => void | Promise<unknown>
  /** Called on "Cancelar" and on Escape. */
  onCancel?: () => void
  /**
   * The confirm button, as a verb ("Excluir proposta"). Defaults to the
   * `UIProvider`'s `labels.alertDialog.confirm`, or "Confirmar".
   */
  confirmLabel?: string
  /** Defaults to the `UIProvider`'s `labels.alertDialog.cancel`, or "Cancelar". */
  cancelLabel?: string
  /**
   * What the confirmation does: `"destructive"` (delete, cancel a contract,
   * remove access) paints the confirm button red; `"default"` for the rest
   * (publish, send, activate). A confirmation is never a ghost or a link.
   * @default "default"
   */
  tone?: AlertDialogTone
  children?: React.ReactNode
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o diálogo abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** The content panel (`[data-slot="alert-dialog-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

// The look of a disabled `Button`, for one that keeps the focus.
const pendingClass = "aria-disabled:pointer-events-none aria-disabled:opacity-50"

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === "function"
  )
}

function AlertDialog({
  trigger,
  title,
  description,
  open,
  defaultOpen,
  onOpenChange,
  onConfirm,
  onCancel,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  tone: toneProp,
  children,
  onCloseAutoFocus,
  ref,
  contentProps,
}: AlertDialogProps) {
  const tone: AlertDialogTone = toneProp ?? "default"
  const appLabels = useLibraryLabels("alertDialog")
  const confirmLabel = confirmLabelProp ?? appLabels?.confirm ?? defaultAlertDialogLabels.confirm
  const cancelLabel = cancelLabelProp ?? appLabels?.cancel ?? defaultAlertDialogLabels.cancel
  const [isOpen, handleOpenChange] = useModalOpen({ open, defaultOpen, onOpenChange })
  // Without a `trigger`, focus goes back to where it was when the dialog opened.
  const returnFocus = useReturnFocus({
    open: isOpen,
    hasTrigger: Boolean(trigger),
    onCloseAutoFocus,
  })

  // While an asynchronous `onConfirm` runs. The ref answers at once, before
  // React renders the state: a double click lands in the same frame.
  const [pending, setPending] = React.useState(false)
  const pendingRef = React.useRef(false)
  const mountedRef = React.useRef(true)
  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])
  // The promise settles renders later: close with the handlers of that time.
  const latest = React.useRef({ isOpen, handleOpenChange })
  latest.current = { isOpen, handleOpenChange }

  // A closing dialog stays mounted, with its buttons under the pointer, while
  // the exit animation runs. A second click there (a double click, a held
  // Enter) must not confirm or cancel again; nor any click while the
  // confirmation is pending.
  const whileOpen = (action?: () => void) => (event: React.MouseEvent) => {
    if (!isOpen || pendingRef.current) {
      event.preventDefault()
      return
    }
    action?.()
  }

  const confirm = whileOpen(() => {})
  const handleConfirm = (event: React.MouseEvent) => {
    confirm(event)
    if (event.defaultPrevented) return
    const result = onConfirm()
    // Synchronous: Radix's Action closes the dialog.
    if (!isPromiseLike(result)) return
    event.preventDefault()
    pendingRef.current = true
    setPending(true)
    const settle = (close: boolean) => {
      pendingRef.current = false
      if (!mountedRef.current) return
      setPending(false)
      if (close && latest.current.isOpen) latest.current.handleOpenChange(false)
    }
    // A rejection is the consumer's to show; the dialog only stays open.
    Promise.resolve(result).then(
      () => settle(true),
      () => settle(false),
    )
  }

  // The popovers, menus and tooltips opened inside the dialog render into its
  // content element (see `OverlayContainerProvider`).
  const [overlayContainer, contentRef] = useOverlayContainerState()
  // Opened from a dark part of the page, the modal and its backdrop are dark too.
  const theme = useLayerTheme()
  const composedContentRef = useComposedRefs(contentRef, theme.contentRef, ref)
  // A long text with nothing to focus is still reachable by keyboard.
  const bodyTabStop = useBodyTabStop()

  return (
    <AlertDialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger ? (
        <AlertDialogPrimitive.Trigger asChild ref={theme.anchorRef}>
          {asTriggerElement(trigger)}
        </AlertDialogPrimitive.Trigger>
      ) : null}
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          data-slot="alert-dialog-overlay"
          className={cn(overlayBase, theme.className)}
        />
        <AlertDialogPrimitive.Content
          {...omitStyleProps(contentProps ?? {})}
          ref={composedContentRef}
          data-slot="alert-dialog-content"
          // Without a description Radix may still point at an id no element
          // has: keep only the app's own description, if it gave one.
          {...(description ? {} : { "aria-describedby": contentProps?.["aria-describedby"] })}
          className={cn(dialogContentBase, "max-w-lg", theme.className)}
          onCloseAutoFocus={returnFocus}
          // Escape is the keyboard's "Cancelar", so it calls `onCancel` too
          // (once: not again while the dialog closes). Escape typed with
          // focus in a toast (they float above the dialog) is for the toast.
          onEscapeKeyDown={(e) => {
            if (isToastFocused() || pendingRef.current) {
              e.preventDefault()
              return
            }
            if (isOpen) onCancel?.()
          }}
        >
          <OverlayContainerProvider container={overlayContainer}>
            <AlertDialogPrimitive.Title
              data-slot="alert-dialog-title"
              className={cn("shrink-0", TYPE_SCALE.section)}
            >
              {title}
            </AlertDialogPrimitive.Title>
            {description ? (
              <AlertDialogPrimitive.Description
                data-slot="alert-dialog-description"
                className="shrink-0 text-sm text-muted-foreground"
              >
                {description}
              </AlertDialogPrimitive.Description>
            ) : null}
            {children ? (
              // The children used to be rows of the content itself, 16px apart:
              // the body keeps that gap between them. `shrink-0` on each one
              // makes a tall body scroll instead of squeezing its rows.
              <div
                data-slot="alert-dialog-body"
                ref={bodyTabStop.ref}
                tabIndex={bodyTabStop.tabIndex}
                className={cn(modalBodyClass(), "flex flex-col gap-4 *:shrink-0")}
                onFocus={keepFocusRingInView}
              >
                {children}
              </div>
            ) : null}
            <div
              data-slot="alert-dialog-footer"
              className="flex shrink-0 flex-wrap justify-end gap-2"
            >
              {/* Pending: `aria-disabled`, not `disabled`, so the focus stays
                  on the button instead of falling to <body>. */}
              <AlertDialogPrimitive.Cancel asChild>
                <ButtonWithClass
                  variant="outline"
                  truncate
                  {...{ [libraryClass]: cn("min-w-24", pendingClass) }}
                  aria-disabled={pending || undefined}
                  onClick={whileOpen(onCancel)}
                >
                  {cancelLabel}
                </ButtonWithClass>
              </AlertDialogPrimitive.Cancel>
              <AlertDialogPrimitive.Action asChild>
                <ButtonWithClass
                  variant={tone === "destructive" ? "destructive" : "default"}
                  truncate
                  {...{ [libraryClass]: cn("min-w-24", pendingClass) }}
                  aria-disabled={pending || undefined}
                  aria-busy={pending || undefined}
                  onClick={handleConfirm}
                >
                  {pending ? (
                    <Loader2
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : null}
                  {confirmLabel}
                </ButtonWithClass>
              </AlertDialogPrimitive.Action>
            </div>
          </OverlayContainerProvider>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}

AlertDialog.displayName = "AlertDialog"

export { AlertDialog }

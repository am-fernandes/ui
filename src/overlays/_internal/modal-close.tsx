"use client"

import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"

import { useLibraryLabels } from "../../primitives/_internal/library-labels"
import { IconButton } from "../../primitives/icon-button"

/** The library's texts in `Dialog` and `Sheet`. */
export interface DialogLabels {
  /** Name of the X. A modal's own `closeLabel` wins over it. */
  close: string
}

export const defaultDialogLabels: DialogLabels = {
  close: "Fechar",
}

/** The name of the X: the modal's `closeLabel`, the app's, or the default. */
export function useCloseLabel(closeLabel: string | undefined): string {
  const appLabels = useLibraryLabels("dialog")
  return closeLabel ?? appLabels?.close ?? defaultDialogLabels.close
}

/**
 * Room the title leaves for the X, so a long title wraps before it instead
 * of running under it.
 */
export const titleBesideClose = "pe-8"

/**
 * The X of Dialog and Sheet: a small `IconButton` (32px, so the target passes
 * WCAG 2.5.8 without the spacing exception), with the state layer on hover
 * and press like every other control, in the top-right corner of the modal.
 * No tooltip: the X is self-explanatory, and the label is its name.
 *
 * `top-5` (20px) centres it on the first line of the title: the modal's
 * 24px padding plus half of the title's 24.75px line (`section`,
 * `leading-snug`), less half of the X. With the 16px `compact` padding it is
 * `top-3`, and `right-2` keeps the same 8px from the title.
 */
export function ModalCloseButton({
  label,
  slot,
  compact = false,
  disabled = false,
}: {
  label: string
  slot: string
  compact?: boolean
  /** While the main action works: the modal stays open until it ends. */
  disabled?: boolean
}) {
  return (
    <span className={compact ? "absolute right-2 top-3" : "absolute right-4 top-5"}>
      <DialogPrimitive.Close asChild>
        <IconButton
          data-slot={slot}
          icon={<XIcon />}
          label={label}
          size="sm"
          tooltip={false}
          disabled={disabled}
        />
      </DialogPrimitive.Close>
    </span>
  )
}

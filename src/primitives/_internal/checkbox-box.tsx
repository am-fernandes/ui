"use client"

import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useComposedRefs } from "./compose-refs"

type CheckboxBoxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive.Root>,
  "className" | "style" | "asChild"
> & {
  /** Draws the border in the error colour. */
  invalid?: boolean
  /**
   * Shows the state and takes focus, and the value still goes with the
   * form, but a click, Space or a click on the label does not change it.
   */
  readOnly?: boolean
}

/**
 * The 16px box of a `Checkbox` and of each option of a `CheckboxGroup`:
 * the same border, fill, marks (check and dash), focus and 24px target.
 */
export function CheckboxBox({ invalid, readOnly, form, onClick, ref, ...props }: CheckboxBoxProps) {
  // A disabled box is already out of reach: read-only adds nothing to it.
  const isReadOnly = Boolean(readOnly) && !props.disabled
  // Radix gives `form` to its hidden input, not to the button, and listens
  // for the reset on the button's form: outside the <form> (`form="id"`), a
  // reset left the box checked. The button names the form too.
  const nameForm = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node == null) return
      if (form) node.setAttribute("form", form)
      else node.removeAttribute("form")
    },
    [form],
  )
  const composedRef = useComposedRefs(ref, nameForm)
  return (
    <CheckboxPrimitive.Root
      {...props}
      ref={composedRef}
      form={form}
      // Radix toggles in its own click handler, which skips an event already
      // prevented. Space on the button and a click on its <label> arrive here
      // as clicks too; Enter never toggles a checkbox.
      onClick={(event) => {
        onClick?.(event)
        if (isReadOnly) event.preventDefault()
      }}
      aria-readonly={isReadOnly || undefined}
      data-readonly={isReadOnly ? "" : undefined}
      className={cn(
        // 2px down: centred on the first 20px line of the label, however
        // many lines the label takes.
        "peer mt-0.5 size-4 shrink-0 cursor-pointer rounded-inner border border-border-strong",
        "focus-visible:focus-outline",
        "disabled:cursor-default",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        // Forced colours: checked and mixed take the system's selection
        // colours. On paper the fill is kept, or the white mark would
        // print on nothing.
        "forced-colors:data-[state=checked]:border-[Highlight] forced-colors:data-[state=checked]:bg-[Highlight] forced-colors:data-[state=checked]:text-[HighlightText]",
        "forced-colors:data-[state=indeterminate]:border-[Highlight] forced-colors:data-[state=indeterminate]:bg-[Highlight] forced-colors:data-[state=indeterminate]:text-[HighlightText]",
        "[print-color-adjust:exact]",
        // The box stays 16px; the target grows to 24 × 24 (WCAG 2.5.8).
        "relative before:absolute before:-inset-1",
        // Read-only, as a read-only field: a muted fill instead of the
        // primary one, so a locked value does not look like a control to
        // click. The mark still says checked or mixed; focus is unchanged.
        isReadOnly &&
          "cursor-default bg-muted data-[state=checked]:border-border-strong data-[state=checked]:bg-muted data-[state=checked]:text-foreground data-[state=indeterminate]:border-border-strong data-[state=indeterminate]:bg-muted data-[state=indeterminate]:text-foreground",
        invalid && "border-destructive-text",
      )}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center text-current"
      >
        <CheckIcon className="size-3.5 group-data-[state=indeterminate]/indicator:hidden" />
        <MinusIcon className="hidden size-3.5 group-data-[state=indeterminate]/indicator:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

"use client"

import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon, MinusIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"

type CheckboxBoxProps = Omit<
  React.ComponentProps<typeof CheckboxPrimitive.Root>,
  "className" | "style" | "asChild"
> & {
  /** Draws the border in the error colour. */
  invalid?: boolean
}

/**
 * The 16px box of a `Checkbox` and of each option of a `CheckboxGroup`:
 * the same border, fill, marks (check and dash), focus and 24px target.
 */
export function CheckboxBox({ invalid, ...props }: CheckboxBoxProps) {
  return (
    <CheckboxPrimitive.Root
      {...props}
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

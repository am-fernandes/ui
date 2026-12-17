"use client"

import type * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { CheckboxBox } from "./_internal/checkbox-box"
import type { ClosedDomProps } from "./_internal/dom-props"
import { Label } from "./_internal/label"
import { omitStyleProps } from "./_internal/strip-style-props"
import { useFieldIds } from "./_internal/use-field-ids"
import { useNativeError } from "./_internal/use-native-error"

export interface CheckboxProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof CheckboxPrimitive.Root>,
      "name" | "value" | "disabled" | "form",
      React.ButtonHTMLAttributes<HTMLButtonElement>
    >,
    // The control is a button: onChange/onInput never fire. The value comes
    // through onCheckedChange (react-hook-form: a Controller, not register).
    "id" | "checked" | "defaultChecked" | "onCheckedChange" | "asChild" | "onChange" | "onInput"
  > {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  /**
   * `true`, `false` ou `"indeterminate"`: o estado misto de um "selecionar
   * todos" quando só parte dos itens está marcada. Um clique no estado misto
   * marca a caixa.
   */
  checked?: boolean | "indeterminate"
  defaultChecked?: boolean | "indeterminate"
  /** Recebe sempre `true` ou `false`: um clique nunca produz o estado misto. */
  onCheckedChange?: (checked: boolean) => void
  id?: string
  ref?: React.Ref<HTMLButtonElement>
}

function Checkbox({
  id,
  label,
  description,
  error: errorProp,
  required,
  disabled,
  checked,
  onCheckedChange,
  "aria-describedby": describedBy,
  ref,
  ...props
}: CheckboxProps) {
  const ids = useFieldIds(id)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  const hasError = error != null && error !== ""
  const hasDescription = description != null && description !== ""
  const hasLabel = label != null && label !== ""

  return (
    <div
      ref={fieldRef}
      data-slot="checkbox-field"
      data-disabled={disabled ? "" : undefined}
      // Disabled dims the whole field once, here: box, label and messages.
      className={cn("flex w-full flex-col gap-1.5", disabled && "opacity-50")}
    >
      <div className="flex items-start gap-2">
        <CheckboxBox
          ref={ref}
          id={ids.controlId}
          data-slot="checkbox"
          checked={checked}
          onCheckedChange={onCheckedChange ? (state) => onCheckedChange(state === true) : undefined}
          disabled={disabled}
          required={required}
          invalid={hasError}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={ids.describedBy(
            { description: hasDescription, error: hasError },
            describedBy,
          )}
          {...omitStyleProps(props)}
        />

        {/* The description shows with or without a label: aria-describedby points at it. */}
        {hasLabel || hasDescription ? (
          <div className="flex flex-col gap-0.5">
            {hasLabel ? (
              <Label
                htmlFor={ids.controlId}
                required={required}
                disabled={disabled}
                id={ids.labelId}
              >
                {label}
              </Label>
            ) : null}
            {hasDescription ? (
              <p
                id={ids.descriptionId}
                data-slot="checkbox-description"
                className="text-xs text-muted-foreground"
              >
                {description}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {hasError ? (
        <p
          id={ids.errorId}
          data-slot="checkbox-error"
          role="alert"
          className="text-xs text-destructive-text"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}

Checkbox.displayName = "Checkbox"

export { Checkbox }

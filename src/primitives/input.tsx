"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useComposedRefs } from "./_internal/compose-refs"
import { type ControlSize, controlHeight, controlPaddingX } from "./_internal/control-size"
import type { ClosedDomProps, FieldDomProp } from "./_internal/dom-props"
import { FieldShell, type LabelPosition, fieldReadOnlyClass } from "./_internal/field-shell"
import { omitStyleProps } from "./_internal/strip-style-props"
import { useFieldIds } from "./_internal/use-field-ids"
import { useNativeError } from "./_internal/use-native-error"

// The icon slots take the horizontal padding of the size on their outer side.
const affixPadding: Record<ControlSize, { leading: string; trailing: string }> = {
  sm: { leading: "pl-2.5", trailing: "pr-2.5" },
  md: { leading: "pl-3", trailing: "pr-3" },
  lg: { leading: "pl-4", trailing: "pr-4" },
}

/**
 * The text kinds of `<input>`. Every other `type` draws the browser's own UI
 * (a date or colour picker, a range, a file chooser, number spinners), which
 * the library replaces: `DateInput`, `TimePicker`, `Slider`, `FileUpload`,
 * `NumberInput`, `Checkbox`.
 */
export type InputType = "text" | "email" | "password" | "search" | "tel" | "url"

const INPUT_TYPES: Readonly<Record<InputType, true>> = {
  text: true,
  email: true,
  password: true,
  search: true,
  tel: true,
  url: true,
}

export interface InputProps
  extends ClosedDomProps<React.InputHTMLAttributes<HTMLInputElement>, FieldDomProp> {
  /**
   * The kind of text. Only text kinds: the others draw the browser's own
   * picker, and the library has a component for each.
   * @default "text"
   */
  type?: InputType
  label?: React.ReactNode
  labelPosition?: LabelPosition
  description?: React.ReactNode
  error?: string
  required?: boolean
  /** Icon at the start of the box (`<SearchIcon />`): the field sizes it to 16px. */
  leadingIcon?: React.ReactNode
  /**
   * Icon or `IconButton` at the end of the box (show password, clear). An
   * icon is sized to 16px.
   */
  trailingIcon?: React.ReactNode
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the bordered box, the same
   * as a `Button` of that size. (Not the native `size` attribute.)
   * @default "md"
   */
  size?: ControlSize
  ref?: React.Ref<HTMLInputElement>
}

function Input({
  id,
  label,
  labelPosition,
  description,
  error: errorProp,
  required,
  leadingIcon,
  trailingIcon,
  size = "md",
  type,
  disabled,
  readOnly,
  "aria-describedby": describedBy,
  ref,
  ...rawProps
}: InputProps) {
  // `list` opens the browser's own suggestion box: `Combobox` is the one.
  const { list: _list, ...props } = omitStyleProps(rawProps) as typeof rawProps & { list?: string }
  const safeType = type == null || Object.hasOwn(INPUT_TYPES, type) ? type : "text"
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || type == null || Object.hasOwn(INPUT_TYPES, type))
      return
    console.warn(
      `[Input] type="${type}" draws the browser's own picker and is not supported: rendering a text field. Use DateInput, TimePicker, Slider, FileUpload or NumberInput.`,
    )
  }, [type])
  const ids = useFieldIds(id)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const mergedRef = useComposedRefs(inputRef, ref)
  // Disabled wins: a disabled field is dimmed, not filled.
  const isReadOnly = Boolean(readOnly) && !disabled
  const hasError = error != null && error !== ""
  const hasDescription = description != null && description !== ""

  const inputEl = (
    <div
      data-slot="input-wrapper"
      data-readonly={isReadOnly ? "" : undefined}
      // The whole box is the field: a press on an icon or on the padding
      // focuses the input, as one on its text does. A button or a link in a
      // slot (show password, clear) keeps its own click.
      onMouseDown={(event) => {
        const input = inputRef.current
        if (!input || disabled || event.button !== 0) return
        const target = event.target as Element
        if (target === input || target.closest("button, a, input, select, textarea, [tabindex]"))
          return
        event.preventDefault()
        input.focus()
      }}
      className={cn(
        "relative flex w-full items-center rounded-element border border-border-strong bg-card text-sm field-states",
        fieldReadOnlyClass,
        controlHeight[size],
        hasError && "border-destructive-text field-error",
        disabled && "cursor-default",
      )}
    >
      {leadingIcon ? (
        <span
          data-slot="input-leading"
          className={cn(
            "flex items-center text-muted-foreground [&>svg]:size-4 [&>svg]:shrink-0",
            affixPadding[size].leading,
          )}
        >
          {leadingIcon}
        </span>
      ) : null}
      <input
        ref={mergedRef}
        id={ids.controlId}
        data-slot="input"
        aria-invalid={hasError ? true : undefined}
        aria-describedby={ids.describedBy(
          { description: hasDescription, error: hasError },
          describedBy,
        )}
        type={safeType}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        {...props}
        className={cn(
          "h-full w-full min-w-0 bg-transparent placeholder:text-placeholder outline-none disabled:cursor-default",
          controlPaddingX[size],
          leadingIcon && "pl-2",
          trailingIcon && "pr-2",
          // A number keeps columns, and 16px on a coarse pointer so iOS does not zoom in.
          props.role === "spinbutton" && "tabular-nums pointer-coarse:text-base",
        )}
        // Read-only, no placeholder: a hint to type in a field that takes no
        // typing, drawn on the muted fill below 4.5:1.
        placeholder={isReadOnly ? undefined : props.placeholder}
      />
      {trailingIcon ? (
        <span
          data-slot="input-trailing"
          className={cn(
            "flex items-center text-muted-foreground [&>svg]:size-4 [&>svg]:shrink-0",
            affixPadding[size].trailing,
          )}
        >
          {trailingIcon}
        </span>
      ) : null}
    </div>
  )

  return (
    <FieldShell
      ref={fieldRef}
      controlId={ids.controlId}
      labelId={ids.labelId}
      descriptionId={ids.descriptionId}
      errorId={ids.errorId}
      label={label}
      description={description}
      error={error}
      labelPosition={labelPosition}
      required={required}
      nativeRequired
      disabled={disabled}
      size={size}
    >
      {inputEl}
    </FieldShell>
  )
}

Input.displayName = "Input"

export { Input }

"use client"

import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { FieldShell, type LabelPosition } from "../primitives/_internal/field-shell"
import { useFieldIds } from "../primitives/_internal/use-field-ids"
import { useNativeError } from "../primitives/_internal/use-native-error"
import { ValidationLabelsContext } from "../primitives/_internal/validation-labels-context"

export interface InputOTPProps {
  length: number
  /** The code typed so far. Without it, the field keeps its own value from `defaultValue`. */
  value?: string
  /** Initial code of an uncontrolled field. */
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (value: string) => void
  /** Regular expression every character must match. Default: digits only. */
  pattern?: string
  /**
   * Virtual keyboard on phones. Default: `"numeric"` when `pattern` accepts
   * only digits, `"text"` when it accepts letters.
   */
  inputMode?: "numeric" | "text"
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  labelPosition?: LabelPosition
  required?: boolean
  disabled?: boolean
  /**
   * Shows the code without letting it change (typing, pasting or deleting).
   * It still takes focus, can be copied, and is sent with the form.
   */
  readOnly?: boolean
  /** Name of the field in a native form, which receives the code as typed. */
  name?: string
  /** The id of the `<form>` the field goes with, when it sits outside it. */
  form?: string
  /** Called when the focus leaves the code. */
  onBlur?: React.FocusEventHandler<HTMLInputElement>
  id?: string
  ref?: React.Ref<HTMLInputElement>
}

function Slot({
  slot,
  invalid,
  readOnly,
}: {
  slot: SlotProps
  invalid: boolean
  readOnly: boolean
}) {
  return (
    <div
      data-slot="input-otp-slot"
      data-active={slot.isActive || undefined}
      data-invalid={invalid || undefined}
      className={cn(
        "relative flex h-10 w-10 items-center justify-center border-y border-r border-border-strong font-mono text-sm tabular-nums transition-colors",
        "first:rounded-l-element first:border-l last:rounded-r-element",
        "data-[active=true]:z-10 data-[active=true]:outline-1 data-[active=true]:-outline-offset-1 data-[active=true]:outline-ring data-[active=true]:shadow-[inset_0_0_0_2px_var(--field-focus-ring)]",
        // With an error the boxes are red, like the border of any other field,
        // and the focused one stays red too.
        invalid && "border-destructive-text data-[active=true]:outline-destructive-text",
        // Read-only: the muted fill of the library's read-only fields.
        readOnly && "bg-muted",
      )}
    >
      {slot.char ?? slot.placeholderChar}
      {slot.hasFakeCaret && !readOnly ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      ) : null}
    </div>
  )
}

/** Whether a code of this pattern can hold letters, so needs a text keyboard. */
function acceptsLetters(pattern: string) {
  try {
    const re = new RegExp(pattern)
    return ["a", "A", "z", "Z", "F"].some((c) => re.test(c))
  } catch {
    // An invalid pattern rejects nothing in particular: keep every key.
    return true
  }
}

/**
 * The code in a pasted text. A text with other numbers in it ("2FA:
 * 482913", "Em 15/12, use 482913") gives the one block of `length`
 * characters. Failing that, blocks split by one space, dot or hyphen are
 * joined ("123 456", "123-456"). Otherwise, every character the pattern
 * takes, so a piece of the code still goes in.
 */
function pastedCode(pattern: string, pasted: string, length: number): string {
  let re: RegExp
  try {
    re = new RegExp(pattern)
  } catch {
    return pasted
  }
  const chars = Array.from(pasted)
  const accepted = chars.map((char) => re.test(char))
  const runs: string[] = []
  const groups: string[] = []
  let run = ""
  let group = ""
  for (const [i, char] of chars.entries()) {
    if (accepted[i]) {
      run += char
      group += char
      continue
    }
    if (run !== "") runs.push(run)
    run = ""
    // One separator between two accepted characters keeps the group going.
    const joins = group !== "" && /^[ .\u00a0-]$/.test(char) && accepted[i + 1] === true
    if (!joins && group !== "") {
      groups.push(group)
      group = ""
    }
  }
  if (run !== "") runs.push(run)
  if (group !== "") groups.push(group)
  for (const candidates of [runs, groups]) {
    const whole = candidates.filter((candidate) => candidate.length === length)
    if (whole.length === 1) return whole[0] as string
  }
  return chars.filter((_, i) => accepted[i]).join("")
}

function InputOTP({
  length,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  pattern = REGEXP_ONLY_DIGITS,
  inputMode,
  label,
  description,
  error: errorProp,
  labelPosition,
  required,
  disabled,
  readOnly: readOnlyProp = false,
  name,
  form,
  onBlur,
  id,
  ref,
}: InputOTPProps) {
  const ids = useFieldIds(id)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  // Disabled wins: a disabled field is dimmed, not filled.
  const readOnly = readOnlyProp && !disabled
  // The code is always handed to input-otp as controlled, so a read-only
  // field can refuse a change: the package's paste handler (with a paste
  // transformer, or on iOS) writes the value without the input's say.
  const [inner, setInner] = React.useState(defaultValue ?? "")
  const current = value ?? inner
  const inputRef = React.useRef<HTMLInputElement>(null)
  const composedRef = useComposedRefs(inputRef, ref)
  // A code cut short is not a code. The input only has maxLength, and the
  // pattern takes "123", so a native submit sent three digits of six. Like
  // a native minLength, it stops the submit now, with the library's message
  // under the field. An empty field is up to `required`.
  const validation = React.useContext(ValidationLabelsContext)
  const shortBy = (code: string) =>
    code.length > 0 && code.length < length ? validation.tooShort(length, code.length) : ""
  // The input is written only when this check changes its mind. A message
  // the app set through the ref (setCustomValidity, as react-hook-form
  // does) stays until the code changes, instead of being wiped by the next
  // render. A new input starts with no message. The one exception: someone
  // cleared the input (the app's setCustomValidity(""), react-hook-form
  // after a valid check) while the code is still short. The size message
  // goes back, or a short code is sent again.
  const lastShort = React.useRef("")
  const setShort = (message: string) => {
    const input = inputRef.current
    if (input == null) return
    const wiped = message !== "" && !input.validity.customError
    if (lastShort.current === message && !wiped) return
    lastShort.current = message
    input.setCustomValidity(message)
  }
  // A controlled field renders again after every change, so the check
  // below runs even when the app refuses the code.
  const [, resync] = React.useReducer((n: number) => n + 1, 0)
  const change = (next: string) => {
    if (readOnly) return
    // Before the app hears of it: an app that submits the form from
    // onValueChange, on the last character, is checked against this code,
    // not against the one before it.
    setShort(shortBy(next))
    if (value === undefined) setInner(next)
    else resync()
    onValueChange?.(next)
  }
  // After every render, the code in the field decides: a reset, a value
  // from the app, or a change the app refused.
  const incomplete = shortBy(current)
  React.useLayoutEffect(() => {
    setShort(incomplete)
  })

  // An uncontrolled field goes back to `defaultValue` when its form is reset,
  // like a native input. The code lives in state (input-otp is always
  // controlled here), so the browser's reset alone left the old code on
  // screen and in the form.
  const onFormReset = React.useRef(() => {})
  onFormReset.current = () => {
    if (value !== undefined) return
    const initial = defaultValue ?? ""
    setInner(initial)
    if (initial !== inner) onValueChange?.(initial)
  }
  React.useEffect(() => {
    const form = inputRef.current?.form
    if (form == null) return
    const reset = () => onFormReset.current()
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [])
  const hasError = error != null && error !== ""
  const hasDescription = description != null && description !== ""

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
      // The input carries required and aria-required: the label draws only the asterisk, so
      // "obrigatório" is not read twice.
      nativeRequired
      disabled={disabled}
    >
      <OTPInput
        ref={composedRef}
        id={ids.controlId}
        data-slot="input-otp"
        maxLength={length}
        value={current}
        onChange={change}
        readOnly={readOnly}
        data-readonly={readOnly ? "" : undefined}
        name={name}
        form={form}
        onBlur={onBlur}
        required={required}
        aria-required={required ? true : undefined}
        onComplete={onComplete}
        pattern={pattern}
        pasteTransformer={readOnly ? undefined : (pasted) => pastedCode(pattern, pasted, length)}
        // input-otp puts the pasted text in place of the selection, and the
        // focus selects the last box: a whole code pasted in a full field
        // kept five old characters. A whole code replaces the field. The
        // capture phase runs before input-otp's own paste handler.
        onPasteCapture={(event) => {
          if (readOnly || disabled) return
          const pasted = event.clipboardData?.getData("text/plain") ?? ""
          const code = pastedCode(pattern, pasted, length)
          if (code.length < length) return
          const input = event.currentTarget
          input.setSelectionRange(0, input.value.length)
        }}
        inputMode={inputMode ?? (acceptsLetters(pattern) ? "text" : "numeric")}
        disabled={disabled}
        aria-invalid={hasError ? true : undefined}
        aria-describedby={ids.describedBy({ description: hasDescription, error: hasError })}
        // The field shell already fades the whole field when disabled.
        containerClassName="flex items-center"
        render={({ slots }) => (
          <div className="flex items-center">
            {slots.map((slot, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: slots are positional and fixed-length
              <Slot key={i} slot={slot} invalid={hasError} readOnly={readOnly} />
            ))}
          </div>
        )}
      />
    </FieldShell>
  )
}

InputOTP.displayName = "InputOTP"

export { InputOTP, REGEXP_ONLY_DIGITS }

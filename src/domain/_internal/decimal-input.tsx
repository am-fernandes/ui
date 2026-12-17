"use client"

import * as React from "react"

import { roundDecimal } from "@/lib/_internal/round-decimal"
import { parseBRNumber } from "@/lib/currency"
import { parseTypedNumber, readTypedNumber } from "../../primitives/_internal/typed-number"
import { useLimitError } from "../../primitives/_internal/use-limit-error"
import { isSubmitInProgress } from "../../primitives/_internal/use-native-error"
import {
  type Decimals,
  MAX_UNITS,
  applyNumberEdit,
  caretBeforeDigits,
  formatUnits,
  fromUnits,
  toUnits,
} from "./decimal-engine"
import { FieldInput, type FieldInputProps } from "./field-input"

/** The field chrome and native attributes; `min` and `max` are numbers here. */
export type DecimalFieldProps = Omit<FieldInputProps, "min" | "max">

interface DecimalInputProps extends DecimalFieldProps {
  /** `data-slot` of the wrapper (`currency-input`, `percentage-input`). */
  slot: string
  /** Fixed text before the value (`R$`). */
  leading?: React.ReactNode
  /** Fixed text after the value (`%`). */
  trailing?: React.ReactNode
  /** Decimal places shown and kept. */
  decimals: Decimals
  /** Controlled value. `undefined`: the field keeps its own value. */
  value: number | null | undefined
  /** Initial value of an uncontrolled field. */
  defaultValue?: number | null
  /** `null` only reaches it when `allowEmpty`. */
  onValueChange?: (value: number | null) => void
  /** An empty field is `null` (and shows the placeholder) instead of zero. */
  allowEmpty: boolean
  allowNegative: boolean
  directEntry?: boolean
  min?: number
  max?: number
  limitLabels: { belowMin: (min: string) => string; aboveMax: (max: string) => string }
  writeLimit: (text: string) => string
}

function plainUnits(units: number | null, decimals: Decimals, negativeDraft: boolean): string {
  if (units == null) return negativeDraft ? "-" : ""
  const value = fromUnits(units, decimals)
  const sign = value < 0 || (units === 0 && negativeDraft) ? "-" : ""
  return `${sign}${String(Math.abs(value)).replace(".", ",")}`
}

/**
 * Direct entry keeps the text as `NumberInput` does (`readTypedNumber`), with
 * no zeros before the number ("007" is 7, ",5" is 0,5) and at most the fifteen
 * digits a value holds (`MAX_UNITS`).
 */
function tidyDirect(text: string, decimals: Decimals): string {
  const sign = text.startsWith("-") ? "-" : ""
  let body = text.slice(sign.length)
  const comma = body.indexOf(",")
  const fractionDigits = decimals > 0 ? decimals : 2
  let integer = comma === -1 ? body : body.slice(0, comma)
  const fraction = comma === -1 ? null : body.slice(comma + 1)
  integer = integer.replace(/^0+(?=\d)/, "")
  if (fraction != null && integer === "") integer = "0"
  const room = fraction == null ? 15 : 15 - fractionDigits
  if (integer.length + (fraction?.length ?? 0) > 15) integer = integer.slice(0, room)
  body = fraction == null ? integer : `${integer},${fraction}`
  return `${sign}${body}`
}

function parseDirect(
  text: string,
  decimals: Decimals,
  allowEmpty: boolean,
  allowNegative: boolean,
): { units: number | null; negativeDraft: boolean } {
  const negative = allowNegative && text.startsWith("-")
  const parsed = parseTypedNumber(text)
  if (parsed == null) return { units: allowEmpty ? null : 0, negativeDraft: negative }
  let units = toUnits(roundDecimal(parsed, decimals), decimals) ?? 0
  if (Math.abs(units) > MAX_UNITS) units = Math.sign(units) * MAX_UNITS
  if (Object.is(units, -0)) units = 0
  return { units, negativeDraft: false }
}

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref != null) (ref as React.RefObject<T | null>).current = node
}

/**
 * The numeric field behind `CurrencyInput` and `PercentageInput`.
 *
 * Typed digits fill the smallest unit first; a pasted text is read as a
 * number written by a Brazilian and replaces the value. The caret is put
 * back after every edit by the digits that follow it (see `decimal-engine`).
 */
function DecimalInput({
  slot,
  leading,
  trailing,
  decimals,
  value,
  defaultValue,
  onValueChange,
  allowEmpty,
  allowNegative,
  directEntry = false,
  min,
  max,
  limitLabels,
  writeLimit,
  ref,
  onFocus,
  onPaste,
  onBlur,
  onKeyDown,
  onInvalid,
  error,
  ...props
}: DecimalInputProps) {
  // Anything that is not a number (undefined, NaN) is an empty field, never
  // "NaN,NaN": `null` when the field can be empty, zero otherwise.
  const normalize = (input: number | null | undefined) =>
    toUnits(input, decimals) ?? (allowEmpty ? null : 0)

  const isControlled = value !== undefined
  const initial = normalize(defaultValue)
  const [internal, setInternal] = React.useState(initial)
  const units = isControlled ? normalize(value) : internal

  // A minus sign typed before any digit: shown, not part of the value yet.
  const [negativeDraft, setNegativeDraft] = React.useState(false)
  const [draft, setDraft] = React.useState<string | null>(null)
  // The comma of the draft came from a lone dot (see `readTypedNumber`).
  const dotDecimal = React.useRef(false)
  const display = directEntry && draft != null ? draft : formatUnits(units, decimals, negativeDraft)

  const minUnits = toUnits(min, decimals) ?? undefined
  const maxUnits = toUnits(max, decimals) ?? undefined

  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  // The caret to restore once the field shows `text`. React rewrites the
  // input's value after every edit, which throws the caret to the end.
  const pendingCaret = React.useRef<{ text: string; caret: number } | null>(null)
  const [, forceRender] = React.useReducer((n: number) => n + 1, 0)
  // Whether the user changed the value since the field took focus: only
  // then does leaving it show the limit message.
  const editedSinceFocus = React.useRef(false)

  const written = (limit: number) => writeLimit(formatUnits(limit, decimals))
  let problem: string | null = null
  if (!props.disabled && !props.readOnly && units != null) {
    if (minUnits != null && units < minUnits) {
      problem = limitLabels.belowMin(written(minUnits))
    } else if (maxUnits != null && units > maxUnits) {
      problem = limitLabels.aboveMax(written(maxUnits))
    }
  }
  const { limitError, setShown: setLimitShown } = useLimitError(inputRef, problem)

  React.useLayoutEffect(() => {
    const pending = pendingCaret.current
    const el = inputRef.current
    if (pending == null || el == null) return
    // The parent has not taken the new value (yet): wait for it.
    if (pending.text !== display) return
    pendingCaret.current = null
    if (el.value !== display) el.value = display
    const root = el.getRootNode() as Document | ShadowRoot
    if (root.activeElement === el) el.setSelectionRange(pending.caret, pending.caret)
  })

  const change = (next: number | null) => {
    if (next === units) return
    if (!isControlled) setInternal(next)
    onValueChange?.(next == null ? null : fromUnits(next, decimals))
  }

  // An uncontrolled field goes back to its default when the form is reset.
  const onReset = React.useRef(() => {})
  onReset.current = () => {
    if (isControlled) return
    setNegativeDraft(false)
    dotDecimal.current = false
    setDraft(null)
    change(initial)
    setLimitShown(false)
  }
  React.useEffect(() => {
    const form = inputRef.current?.form
    if (form == null) return
    const reset = () => onReset.current()
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [])

  const commit = (next: number | null, draft: boolean, caret: (text: string) => number) => {
    const text = formatUnits(next, decimals, draft)
    pendingCaret.current = { text, caret: caret(text) }
    if (directEntry) {
      dotDecimal.current = false
      setDraft(null)
    }
    setNegativeDraft(draft)
    editedSinceFocus.current = true
    change(next)
    // Always render again: the caret is restored in the layout effect even
    // when the value did not change.
    forceRender()
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    if (directEntry) {
      const raw = el.value
      const caret = el.selectionStart ?? raw.length
      const read = readTypedNumber(raw, decimals, allowNegative, dotDecimal.current)
      dotDecimal.current = read.dotDecimal
      const text = tidyDirect(read.text, decimals)
      const nextCaret = Math.max(0, text.length - (raw.length - caret))
      if (el.value !== text) {
        el.value = text
        el.setSelectionRange(nextCaret, nextCaret)
      }
      pendingCaret.current = { text, caret: nextCaret }
      setDraft(text)
      const parsed = parseDirect(text, decimals, allowEmpty, allowNegative)
      setNegativeDraft(parsed.negativeDraft)
      editedSinceFocus.current = true
      change(parsed.units)
      forceRender()
      return
    }
    const edit = applyNumberEdit({
      previous: units,
      previousText: display,
      edited: el.value,
      caret: el.selectionStart ?? el.value.length,
      inputType: (e.nativeEvent as InputEvent).inputType,
      allowNegative,
      allowEmpty,
    })
    const refused = edit.refused
    commit(edit.units, edit.negativeDraft, (text) =>
      refused ? refused.caret : caretBeforeDigits(text, edit.digitsAfterCaret, edit.stick),
    )
  }

  // A pasted text is a number someone wrote ("1.500", "R$ 2.350,90",
  // "12,5%"): it is read whole and replaces the value.
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(e)
    // A read-only field takes no paste; the browser already ignores it.
    if (e.defaultPrevented || props.readOnly) return
    e.preventDefault()
    const pasted = parseBRNumber(e.clipboardData?.getData("text") ?? "")
    if (pasted == null) {
      if (directEntry) {
        dotDecimal.current = false
        setDraft(null)
      }
      return
    }
    const next = toUnits(
      roundDecimal(allowNegative ? pasted : Math.abs(pasted), decimals),
      decimals,
    )
    if (next == null || Math.abs(next) > MAX_UNITS) return
    commit(next, false, (text) => text.length)
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    onBlur?.(e)
    if (directEntry) {
      pendingCaret.current = null
      dotDecimal.current = false
      setDraft(null)
    }
    setNegativeDraft(false)
    // While typing the value passes below `min` on its way up, so the message
    // waits until the user is done.
    if (editedSinceFocus.current) setLimitShown(true)
    editedSinceFocus.current = false
  }

  React.useEffect(() => {
    if (!directEntry) return
    setDraft((text) => {
      if (text == null) return text
      const parsed = parseDirect(text, decimals, allowEmpty, allowNegative)
      return parsed.units === units ? text : plainUnits(units, decimals, negativeDraft)
    })
  }, [units, decimals, allowEmpty, allowNegative, directEntry, negativeDraft])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e)
    if (e.key === "Enter" && !e.defaultPrevented) setLimitShown(true)
  }

  const handleInvalid = (e: React.FormEvent<HTMLInputElement>) => {
    onInvalid?.(e)
    // The app's `checkValidity()` must not show the limit error; only a
    // submit being validated (user, `submitForm`, `reportFormValidity`).
    if (isSubmitInProgress(e.currentTarget.ownerDocument)) setLimitShown(true)
  }

  return (
    <FieldInput
      // iOS has no minus key on its numeric keypad.
      inputMode={allowNegative ? "text" : directEntry && decimals > 0 ? "decimal" : "numeric"}
      {...props}
      ref={setRefs}
      slot={slot}
      leading={leading}
      trailing={trailing}
      display={display}
      // The form receives the number itself ("1234.56"), not "1.234,56".
      formValue={units == null ? "" : String(fromUnits(units, decimals))}
      onFocus={(e) => {
        if (directEntry && !props.readOnly) {
          pendingCaret.current = null
          dotDecimal.current = false
          setDraft(plainUnits(units, decimals, negativeDraft))
        }
        onFocus?.(e)
      }}
      onChange={handleChange}
      onPaste={handlePaste}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onInvalid={handleInvalid}
      error={error != null && error !== "" ? error : limitError}
    />
  )
}

DecimalInput.displayName = "DecimalInput"

export { DecimalInput }

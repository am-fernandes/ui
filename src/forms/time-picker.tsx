"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  type ControlSize,
  controlHeight,
  controlPaddingX,
} from "../primitives/_internal/control-size"
import { FieldShell, type LabelPosition } from "../primitives/_internal/field-shell"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"
import { RequiredProxy } from "../primitives/_internal/required-proxy"
import { useFieldIds } from "../primitives/_internal/use-field-ids"
import { isSubmitInProgress, useNativeError } from "../primitives/_internal/use-native-error"
import { assignRef } from "./_internal/assign-ref"

const MIN_HOUR = 0
const MAX_HOUR = 23
const MIN_MINUTE = 0
const MAX_MINUTE = 59

// The height comes from the control size, like every field in a row. 16px
// text on touch screens: iOS zooms the page into a focused field whose text
// is smaller.
const containerClasses =
  "inline-flex items-center gap-1 rounded-element border border-border-strong bg-card text-sm pointer-coarse:text-base field-states"

const fieldClasses =
  "w-7 bg-transparent text-center tabular-nums outline-none placeholder:text-placeholder disabled:cursor-default"

export interface TimePickerLabels {
  /** Accessible name of the hour field. */
  hours: string
  /** Accessible name of the minute field. */
  minutes: string
  /** Name of the group when it has neither a text `label` nor `aria-label`. */
  group: string
  /**
   * Read with the label of a required field: the control cannot say it
   * itself, so the label does.
   */
  required: string
  /** Shown when the field is left with an hour or minute out of range. */
  invalidTime: string
}

export const defaultTimePickerLabels: TimePickerLabels = {
  hours: "Horas",
  minutes: "Minutos",
  group: "Horário",
  required: "obrigatório",
  invalidTime: "Horário inválido. Use o formato HH:MM.",
}

export interface TimePickerProps {
  /** The time as `"HH:MM"`, or `""` while it is incomplete. */
  value?: string
  /** Initial time (`"HH:MM"`) of an uncontrolled picker, used without `value`. */
  defaultValue?: string
  /**
   * Called on every edit that changes the time: with `"HH:MM"` once both
   * fields hold a valid time, and with `""` while one is empty, incomplete
   * or out of range (the digits stay on screen to be fixed).
   */
  onValueChange?: (value: string) => void
  disabled?: boolean
  id?: string
  "aria-label"?: string
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  labelPosition?: LabelPosition
  required?: boolean
  /**
   * Height of the box: `sm` 32px, `md` 40px, `lg` 44px, the same as a button
   * or input of that size.
   * @default "md"
   */
  size?: ControlSize
  /**
   * Shows the time without letting it be edited: the fields stay readable,
   * take focus and are submitted with the form, but typing, the arrows and
   * paste change nothing. For a view-only screen; `disabled` is for a field
   * that does not apply.
   */
  readOnly?: boolean
  /**
   * Called when the focus leaves the picker as a whole, after the field left
   * was completed or cleared. Moving between the hour and the minutes does
   * not count.
   */
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void
  /**
   * Name of the field in a native form. A hidden input sends `"HH:MM"`, or
   * `""` while the time is incomplete; the two visible fields have no name.
   * An hour or minute out of range makes the picker invalid for the browser,
   * so a native submit (Enter included) stops on it with the field's message.
   */
  name?: string
  /** Id of a `<form>` elsewhere in the page that the value belongs to. */
  form?: string
  /** Texts of the picker. Defaults in `defaultTimePickerLabels`. */
  labels?: Partial<TimePickerLabels>
  /** Forwarded to the hour input. */
  ref?: React.Ref<HTMLInputElement>
}

function pad(n: number) {
  return n.toString().padStart(2, "0")
}

function isInRange(n: number, min: number, max: number) {
  return Number.isFinite(n) && n >= min && n <= max
}

function parseValue(value: string | undefined): { hour: string; minute: string } {
  if (!value) return { hour: "", minute: "" }
  const [h = "", m = ""] = value.split(":")
  return { hour: h.slice(0, 2), minute: m.slice(0, 2) }
}

/**
 * A whole time inside a pasted text: "14:30", "9h05", "Início às 9:05" or
 * "1430". `null` when there is none, or it is not a time of day.
 */
function parseTime(text: string): { hour: string; minute: string } | null {
  const match =
    /(?:^|\D)(\d{1,2})\s*[:hH]\s*(\d{2})(?!\d)/.exec(text) ?? /^\s*(\d{2})(\d{2})\s*$/.exec(text)
  if (!match) return null
  const hour = Number.parseInt(match[1] ?? "", 10)
  const minute = Number.parseInt(match[2] ?? "", 10)
  if (!isInRange(hour, MIN_HOUR, MAX_HOUR) || !isInRange(minute, MIN_MINUTE, MAX_MINUTE)) {
    return null
  }
  return { hour: pad(hour), minute: pad(minute) }
}

/** `"HH:MM"` when both fields hold a valid time, `""` otherwise. */
function timeOf(hour: string, minute: string): string {
  let time = ""
  emitIfComplete(hour, minute, (value) => {
    time = value
  })
  return time
}

function normalizeSegment(raw: string, min: number, max: number) {
  if (raw === "") return ""
  const n = Number.parseInt(raw, 10)
  if (!isInRange(n, min, max)) return ""
  return pad(n)
}

function emitIfComplete(hour: string, minute: string, onChange: (value: string) => void) {
  if (hour === "" || minute === "") return
  const hNum = Number.parseInt(hour, 10)
  const mNum = Number.parseInt(minute, 10)
  if (!isInRange(hNum, MIN_HOUR, MAX_HOUR) || !isInRange(mNum, MIN_MINUTE, MAX_MINUTE)) return
  onChange(`${pad(hNum)}:${pad(mNum)}`)
}

interface TimeFieldProps {
  id?: string
  min: number
  max: number
  value: string
  ariaLabel: string
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  ariaRequired?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  onChange: (raw: string) => void
  onBlur: () => void
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void
  onInvalid?: () => void
  /** The picker's `form`: the fields go with it, for Enter and validation. */
  form?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: React.Ref<HTMLInputElement>
}

function TimeField({
  id,
  value,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  ariaRequired,
  inputMode = "numeric",
  onChange,
  onBlur,
  onKeyDown,
  onPaste,
  onInvalid,
  form,
  disabled,
  readOnly,
  ref,
}: TimeFieldProps) {
  // A click that focuses the box selects its two digits, so typing replaces
  // them. Safari puts the caret where the mouse went up, after the focus:
  // the selection went, and "3" on "09" left "09". The mouseup of that click
  // keeps it.
  const focusedByPress = React.useRef(false)
  return (
    <input
      ref={ref}
      id={id}
      form={form}
      type="text"
      inputMode={inputMode}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid ? true : undefined}
      aria-describedby={ariaDescribedBy}
      aria-required={ariaRequired ? true : undefined}
      maxLength={2}
      // Read-only, no "--": nothing is typed here, and the hint would be
      // drawn on the muted fill below 4.5:1.
      placeholder={readOnly ? undefined : "--"}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 2))}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      onInvalid={onInvalid}
      onMouseDown={(e) => {
        focusedByPress.current = e.currentTarget.ownerDocument.activeElement !== e.currentTarget
      }}
      onFocus={(e) => e.target.select()}
      onMouseUp={(e) => {
        if (focusedByPress.current) e.preventDefault()
        focusedByPress.current = false
      }}
      disabled={disabled}
      readOnly={readOnly}
      className={fieldClasses}
    />
  )
}
TimeField.displayName = "TimeField"

function TimePicker({
  value,
  defaultValue,
  onValueChange,
  disabled,
  id,
  "aria-label": ariaLabel,
  label,
  description,
  error: errorProp,
  labelPosition,
  required,
  size = "md",
  labels,
  name,
  form,
  readOnly = false,
  onBlur,
  ref,
}: TimePickerProps) {
  const l: TimePickerLabels = mergeLabels(
    defaultTimePickerLabels,
    useLibraryLabels("timePicker"),
    labels,
  )
  const ids = useFieldIds(id)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  const [ownError, setOwnError] = React.useState<string | null>(null)
  const minuteRef = React.useRef<HTMLInputElement>(null)
  const hourRef = React.useRef<HTMLInputElement | null>(null)
  const setHourRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      hourRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )
  const skipHourBlurRef = React.useRef(false)
  const hasLabel = label != null && label !== ""
  const shownError = error != null && error !== "" ? error : (ownError ?? undefined)
  const hasError = shownError != null
  const hasDescription = description != null && description !== ""
  const describedBy = ids.describedBy({ description: hasDescription, error: hasError })

  const [hour, setHour] = React.useState(() => parseValue(value ?? defaultValue).hour)
  const [minute, setMinute] = React.useState(() => parseValue(value ?? defaultValue).minute)

  // An uncontrolled picker goes back to `defaultValue` when its form is
  // reset. A controlled one shows its `value` again, as a native input does:
  // digits that never became the value go, and the app's own reset brings
  // any new one. The warning goes in both. Read through a ref, so the
  // listener is attached once.
  const onFormReset = React.useRef(() => {})
  onFormReset.current = () => {
    setOwnError(null)
    if (value !== undefined) {
      const shown = parseValue(value)
      setHour(shown.hour)
      setMinute(shown.minute)
      return
    }
    const initial = parseValue(defaultValue)
    setHour(initial.hour)
    setMinute(initial.minute)
    // Told, like the other fields: the time it reports is the default again.
    emit(initial.hour, initial.minute)
  }
  React.useEffect(() => {
    const owner = form ? document.getElementById(form) : hourRef.current?.form
    if (!(owner instanceof HTMLFormElement)) return
    const reset = () => onFormReset.current()
    owner.addEventListener("reset", reset)
    return () => owner.removeEventListener("reset", reset)
  }, [form])

  // The fields follow `value` when it changes from outside, but not when it
  // changes because this picker reported it: an invalid hour reported as ""
  // must not take the minutes with it. A time from outside replaces the
  // digits the warning was about, so the warning goes too.
  const [synced, setSynced] = React.useState(value)
  if (value !== undefined && value !== synced) {
    setSynced(value)
    const next = parseValue(value)
    setHour(next.hour)
    setMinute(next.minute)
    setOwnError(null)
  }
  const report = (next: string) => {
    setSynced(next)
    reported.current = next
    onValueChange?.(next)
  }
  // The time last reported (or received): every edit reports what the two
  // fields now hold, once it differs. An hour left incomplete or out of range
  // reported nothing, so the app (react-hook-form included) kept the old
  // time while the screen showed another.
  const [initialTime] = React.useState(() => {
    const initial = parseValue(value ?? defaultValue)
    return timeOf(initial.hour, initial.minute)
  })
  const reported = React.useRef(initialTime)
  if (value !== undefined) reported.current = value
  const emit = (nextHour: string, nextMinute: string) => {
    const next = timeOf(nextHour, nextMinute)
    if (next !== reported.current) report(next)
  }

  // An hour or minute out of range, on screen or cleared with the warning,
  // makes the picker invalid for the browser: a native submit (Enter
  // included, which leaves no blur behind) stops here with the field's
  // message, instead of sending "" for the time on screen. An incomplete
  // time is not out of range: it is sent as "", and `required` checks it.
  const outOfRange = (raw: string, min: number, max: number) =>
    raw !== "" && normalizeSegment(raw, min, max) === ""
  const typedProblem =
    ownError ??
    (outOfRange(hour, MIN_HOUR, MAX_HOUR) || outOfRange(minute, MIN_MINUTE, MAX_MINUTE)
      ? l.invalidTime
      : null)
  React.useEffect(() => {
    hourRef.current?.setCustomValidity(typedProblem ?? "")
  }, [typedProblem])

  const focusMinute = () => {
    skipHourBlurRef.current = true
    minuteRef.current?.focus()
    minuteRef.current?.select()
  }

  // The warning goes with a whole valid time, or with both fields empty: an
  // empty time is not an invalid one.
  const handleHourChange = (raw: string) => {
    setHour(raw)
    if (timeOf(raw, minute) !== "" || (raw === "" && minute === "")) setOwnError(null)
    emit(raw, minute)
    if (raw.length !== 2) return
    const hNum = Number.parseInt(raw, 10)
    if (!isInRange(hNum, MIN_HOUR, MAX_HOUR)) return
    focusMinute()
  }

  const handleMinuteChange = (raw: string) => {
    setMinute(raw)
    if (timeOf(hour, raw) !== "" || (hour === "" && raw === "")) setOwnError(null)
    emit(hour, raw)
  }

  const handleHourBlur = () => {
    if (readOnly) return
    if (skipHourBlurRef.current) {
      skipHourBlurRef.current = false
      return
    }
    const nextHour = normalizeSegment(hour, MIN_HOUR, MAX_HOUR)
    setHour(nextHour)
    if (hour !== "" && nextHour === "") setOwnError(l.invalidTime)
    else if (timeOf(nextHour, minute) !== "") setOwnError(null)
    emit(nextHour, minute)
  }

  const handleMinuteBlur = () => {
    if (readOnly) return
    const nextMinute = normalizeSegment(minute, MIN_MINUTE, MAX_MINUTE)
    setMinute(nextMinute)
    if (minute !== "" && nextMinute === "") setOwnError(l.invalidTime)
    else if (timeOf(hour, nextMinute) !== "") setOwnError(null)
    emit(hour, nextMinute)
  }

  // A pasted time fills both fields, whichever has the focus. A pasted text
  // with a separator that is not a time changes nothing; digits alone go in
  // as typed.
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    // A read-only field takes no paste; the browser already ignores it.
    if (readOnly) return
    const text = e.clipboardData?.getData("text") ?? ""
    const time = parseTime(text)
    if (time) {
      e.preventDefault()
      setHour(time.hour)
      setMinute(time.minute)
      setOwnError(null)
      emit(time.hour, time.minute)
    } else if (/[:hH]/.test(text)) {
      e.preventDefault()
    }
  }

  const handleHourKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return
    if (e.key === ":") {
      e.preventDefault()
      // "9:" is 09: the colon completes the hour and moves to the minutes.
      const padded = hour.length === 1 ? `0${hour}` : hour
      const valid = padded === "" || isInRange(Number.parseInt(padded, 10), MIN_HOUR, MAX_HOUR)
      if (padded !== hour) setHour(padded)
      if (valid) {
        emit(padded, minute)
        focusMinute()
      } else {
        // Leaving normally: the blur clears the invalid hour.
        minuteRef.current?.focus()
        minuteRef.current?.select()
      }
      return
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      const current = hour === "" ? 0 : Number.parseInt(hour, 10)
      const delta = e.key === "ArrowUp" ? 1 : -1
      const span = MAX_HOUR - MIN_HOUR + 1
      const wrapped = ((((current - MIN_HOUR + delta) % span) + span) % span) + MIN_HOUR
      const next = pad(wrapped)
      setHour(next)
      if (timeOf(next, minute) !== "") setOwnError(null)
      emit(next, minute)
    }
  }

  const handleMinuteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return
    if (e.key === ":") {
      e.preventDefault()
      return
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      const current = minute === "" ? 0 : Number.parseInt(minute, 10)
      const delta = e.key === "ArrowUp" ? 1 : -1
      const span = MAX_MINUTE - MIN_MINUTE + 1
      const wrapped = ((((current - MIN_MINUTE + delta) % span) + span) % span) + MIN_MINUTE
      const next = pad(wrapped)
      setMinute(next)
      if (timeOf(hour, next) !== "") setOwnError(null)
      emit(hour, next)
      return
    }
    if (e.key === "Backspace" && minute === "") {
      e.preventDefault()
      hourRef.current?.focus()
      hourRef.current?.select()
    }
  }

  return (
    <FieldShell
      ref={fieldRef}
      controlId={ids.controlId}
      labelId={ids.labelId}
      descriptionId={ids.descriptionId}
      errorId={ids.errorId}
      label={label}
      description={description}
      error={shownError}
      labelPosition={labelPosition}
      required={required}
      requiredLabel={l.required}
      disabled={disabled}
      size={size}
    >
      <div
        // biome-ignore lint/a11y/useSemanticElements: a <fieldset> would force a <legend>, breaking the inline flex layout intended.
        role="group"
        // Named by the label itself, so a label that is not plain text and
        // its "obrigatório" mark are read; aria-label only without a label
        // (or when the consumer passes one).
        aria-labelledby={ariaLabel == null && hasLabel ? ids.labelId : undefined}
        aria-label={ariaLabel ?? (hasLabel ? undefined : l.group)}
        data-slot="time-picker"
        onBlur={(e) => {
          const next = e.relatedTarget as Node | null
          if (next && e.currentTarget.contains(next)) return
          onBlur?.(e)
        }}
        // A press on the box outside the digits (the ":", the padding) keeps
        // the focus where it is: the browser would drop it on the page before
        // the click below brings it back, and the app's onBlur would run in
        // the middle of the edit. The digits keep their own press.
        onMouseDown={(e) => {
          if (disabled) return
          const target = e.target as Node
          if (target === hourRef.current || target === minuteRef.current) return
          e.preventDefault()
        }}
        onClickCapture={(e) => {
          if (disabled) return
          const target = e.target as Node
          if (target === hourRef.current || target === minuteRef.current) return
          const hourInput = hourRef.current
          const minuteInput = minuteRef.current
          if (!hourInput || !minuteInput) return
          const hourRect = hourInput.getBoundingClientRect()
          const minuteRect = minuteInput.getBoundingClientRect()
          if (hourRect.width === 0 && minuteRect.width === 0) {
            hourInput.focus()
            return
          }
          const middle = (hourRect.right + minuteRect.left) / 2
          const field = e.clientX < middle ? hourInput : minuteInput
          field.focus()
        }}
        data-disabled={disabled ? "true" : undefined}
        className={cn(
          containerClasses,
          controlHeight[size],
          controlPaddingX[size],
          hasError && "border-destructive-text field-error",
          disabled && "cursor-default",
          // Read-only: a muted box that does not answer to hover; the focus
          // look stays, because the fields still take focus.
          readOnly && "bg-muted [--field-hover-ring:transparent]!",
        )}
      >
        <TimeField
          ref={setHourRef}
          id={ids.controlId}
          value={hour}
          ariaLabel={l.hours}
          ariaInvalid={hasError}
          ariaDescribedBy={describedBy}
          ariaRequired={required}
          min={MIN_HOUR}
          max={MAX_HOUR}
          onChange={handleHourChange}
          onBlur={handleHourBlur}
          onKeyDown={handleHourKeyDown}
          onPaste={handlePaste}
          // A native submit stopped on a time out of range: the field shows
          // why, as it does when it is left. `checkValidity()` by the app
          // shows nothing.
          onInvalid={() => {
            if (typedProblem != null && isSubmitInProgress()) setOwnError(typedProblem)
          }}
          form={form}
          disabled={disabled}
          readOnly={readOnly}
        />
        <span aria-hidden className="text-muted-foreground">
          :
        </span>
        <TimeField
          ref={minuteRef}
          value={minute}
          ariaLabel={l.minutes}
          ariaInvalid={hasError}
          ariaDescribedBy={describedBy}
          ariaRequired={required}
          min={MIN_MINUTE}
          max={MAX_MINUTE}
          onChange={handleMinuteChange}
          onBlur={handleMinuteBlur}
          onKeyDown={handleMinuteKeyDown}
          onPaste={handlePaste}
          form={form}
          disabled={disabled}
          readOnly={readOnly}
        />
        {name != null && name !== "" ? (
          <input
            type="hidden"
            name={name}
            form={form}
            value={timeOf(hour, minute)}
            disabled={disabled}
          />
        ) : null}
        {/* Empty and required: the browser stops on the proxy. A time out of
            range stops on the hour instead, with its own message. */}
        {required &&
        !disabled &&
        !readOnly &&
        timeOf(hour, minute) === "" &&
        typedProblem == null ? (
          <RequiredProxy form={form} />
        ) : null}
      </div>
    </FieldShell>
  )
}
TimePicker.displayName = "TimePicker"

export { TimePicker }

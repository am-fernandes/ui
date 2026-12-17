"use client"

import { CalendarIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { type MaskSpec, applyEdit, applyPaste } from "../domain/_internal/masked-input"
import { Popover } from "../overlays/popover"
import {
  type ControlSize,
  controlHeight,
  controlPaddingX,
} from "../primitives/_internal/control-size"
import { FieldShell, type LabelPosition } from "../primitives/_internal/field-shell"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"
import { useFieldIds } from "../primitives/_internal/use-field-ids"
import {
  isSubmitInProgress,
  useFinishBeforeSubmit,
  useNativeError,
} from "../primitives/_internal/use-native-error"
import { assignRef } from "./_internal/assign-ref"
import {
  dateToIso,
  digitsToIso,
  formatIsoDate,
  isoToDate,
  isoToDigits,
  maskDateDigits,
  toIsoDate,
  todayIn,
} from "./_internal/date-only"
import {
  type DisabledDayPreset,
  type DisabledDays,
  resolveDisabledDays,
} from "./_internal/disabled-days"
import { Calendar } from "./calendar"

export interface DateInputLabels {
  /** Accessible name of the button that opens the calendar. */
  openCalendar: string
  /** Shown when the field is left with an incomplete date or a day that does not exist. */
  invalidDate: string
  /** Accessible name of the field when it has neither `label` nor `aria-label`. */
  field: string
  /** Shown when the field is left with a date before `min` (given as dd/mm/aaaa). */
  beforeMin: (min: string) => string
  /** Shown when the field is left with a date after `max` (given as dd/mm/aaaa). */
  afterMax: (max: string) => string
  /** Shown when the field is left with a day that `disabledDays` rules out. */
  unavailableDate: string
}

export const defaultDateInputLabels: DateInputLabels = {
  openCalendar: "Abrir calendário",
  invalidDate: "Data inválida. Use o formato dd/mm/aaaa.",
  field: "Data",
  beforeMin: (min) => `A data deve ser a partir de ${min}.`,
  afterMax: (max) => `A data deve ser até ${max}.`,
  unavailableDate: "Esta data não está disponível.",
}

// The calendar button sits 4px inside the field's border, and the text stops
// before it.
const calendarButtonClasses: Record<ControlSize, { button: string; input: string }> = {
  sm: { button: "size-6", input: "pr-8" },
  md: { button: "size-8", input: "pr-11" },
  lg: { button: "size-9", input: "pr-12" },
}

/** The years a field takes, `[lowest, highest]` as "yyyy"; "" is open. */
type YearRange = [string, string]

/**
 * The digits with a two-digit year completed: up to 20 years ahead of this
 * year stays in this century, beyond that in the previous one. When that
 * year is outside the years the field takes and the other century's is
 * inside, the other one: "15/03/40" in a birth date (no future days) is 1940.
 */
function withFullYear(digits: string, [lowest, highest]: YearRange): string {
  if (!/^\d{6}$/.test(digits)) return digits
  const shortYear = digits.slice(4)
  const pivot = Number(shortYear) > (todayIn().getFullYear() % 100) + 20 ? "19" : "20"
  const other = pivot === "19" ? "20" : "19"
  const takes = (century: string) => {
    const year = `${century}${shortYear}`
    return (lowest === "" || year >= lowest) && (highest === "" || year <= highest)
  }
  const century = !takes(pivot) && takes(other) ? other : pivot
  return `${digits.slice(0, 4)}${century}${shortYear}`
}

/** Whether `days` rules out `preset`, alone or in a list. */
function hasPreset(days: DisabledDays | undefined, preset: DisabledDayPreset): boolean {
  if (days === preset) return true
  return Array.isArray(days) && (days as Array<Date | DisabledDayPreset>).includes(preset)
}

const dateSpec: MaskSpec = {
  maxLength: 8,
  filter: (text) => text.replace(/\D/g, ""),
  mask: maskDateDigits,
  // A whole date in a pasted text, written as ISO (aaaa-mm-dd) or dd/mm/aaaa,
  // with or without leading zeros and with a four- or two-digit year, as
  // typed: "5/3/2024" is 05/03/2024, and "1/1/26" is 01/01/26, completed
  // when the field is left.
  extract: (text) => {
    const iso = /(?:^|\D)(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec(text)
    if (iso) return `${iso[3]}${iso[2]}${iso[1]}`
    const br = /(?:^|\D)(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/.exec(text)
    if (!br) return null
    const [, day = "", month = "", year = ""] = br
    return `${day.padStart(2, "0")}${month.padStart(2, "0")}${year}`
  },
}

export interface DateInputProps {
  id?: string
  /**
   * The date as an ISO string (`"yyyy-MM-dd"`), or `""` for no date,
   * controlled. It is the date the text shows: the typed ISO once the text
   * is a whole valid date, the day picked in the calendar, and `""` while
   * the text is empty, incomplete or not a date the field takes (as a
   * native `<input type="date">`). The text stays on screen to be fixed.
   * Leave it out to let the field keep its own date, starting from
   * `defaultValue`.
   */
  value?: string
  /** Initial date (ISO) of an uncontrolled field. */
  defaultValue?: string
  /** Called with the new ISO date, or `""`. */
  onValueChange?: (value: string) => void
  disabled?: boolean
  /** @default "dd/mm/aaaa" */
  placeholder?: string
  label?: React.ReactNode
  description?: React.ReactNode
  /**
   * Error message. While it is set, it replaces the field's own message for
   * an invalid date.
   */
  error?: string
  labelPosition?: LabelPosition
  required?: boolean
  /**
   * Forwarded to the underlying Calendar's `disabledDays` — accepts a
   * preset ("past" | "future" | "weekends" | "weekdays" | "today"), a
   * Date, a list mixing dates and presets, or a custom predicate. Use this to lock the picker
   * to a valid range (e.g. `disabledDays="future"` for birthdates or
   * event entry dates).
   */
  disabledDays?: DisabledDays
  /**
   * First date allowed (ISO). Days before it are off in the calendar, and a
   * typed date before it is reported as `""` and shown as an error when the
   * field is left.
   */
  min?: string
  /** Last date allowed (ISO), as `min`. */
  max?: string
  /**
   * Name of the field in a native form. The form receives the ISO date (what
   * `onValueChange` reports), carried by a hidden input; the visible input,
   * which shows `dd/mm/aaaa`, has no name. A text that is not a valid date
   * makes the field invalid for the browser, so a native submit (Enter
   * included) stops on it with the field's message.
   */
  name?: string
  /** The id of the `<form>` the field goes with, when it sits outside it. */
  form?: string
  /**
   * Called when the focus leaves the field as a whole, after an invalid date
   * was turned into `""`. Moving between the text, the calendar button and
   * the open calendar does not count.
   */
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void
  /**
   * Shows the date without letting it be edited: it stays readable, takes
   * focus, can be copied and is submitted with the form; the calendar button
   * goes away. For a view-only screen; `disabled` is for a field that does
   * not apply.
   */
  readOnly?: boolean
  /**
   * Height of the field: `sm` 32px, `md` 40px, `lg` 44px, the same as a
   * button or input of that size.
   * @default "md"
   */
  size?: ControlSize
  /** Texts of the field. Defaults in `defaultDateInputLabels`. */
  labels?: Partial<DateInputLabels>
  "aria-label"?: string
  /** The text field. */
  ref?: React.Ref<HTMLInputElement>
}

/**
 * A date field: type it (`dd/mm/aaaa`, the separators come by themselves) or
 * pick it in the calendar of the button at the end. The value is the ISO
 * date (`yyyy-MM-dd`), with no time and no time zone.
 */
function DateInput({
  id,
  value,
  defaultValue,
  onValueChange,
  disabled,
  placeholder = "dd/mm/aaaa",
  label,
  description,
  error: errorProp,
  labelPosition,
  required,
  disabledDays,
  min,
  max,
  labels,
  name,
  form,
  onBlur,
  readOnly = false,
  size = "md",
  "aria-label": ariaLabel,
  ref,
}: DateInputProps) {
  const l: DateInputLabels = mergeLabels(
    defaultDateInputLabels,
    useLibraryLabels("dateInput"),
    labels,
  )
  const ids = useFieldIds(id)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  const [open, setOpen] = React.useState(false)
  const hasLabel = label != null && label !== ""
  const hasDescription = description != null && description !== ""

  const isControlled = value !== undefined
  const [internal, setInternal] = React.useState(() => toIsoDate(defaultValue))
  const current = isControlled ? (value ?? "") : internal
  // What is typed, as digits. It follows `value` when that changes from
  // outside, but not when it changes because this field reported it: an
  // invalid text reported as "" stays on screen to be fixed.
  const [digits, setDigits] = React.useState(() => isoToDigits(current))
  // Why the text could not be taken, shown once the field is left.
  const [ownError, setOwnError] = React.useState<string | null>(null)
  // The last value seen from outside or reported from here.
  const [synced, setSynced] = React.useState(current)
  if (current !== synced) {
    setSynced(current)
    if (digitsToIso(digits) !== current) setDigits(isoToDigits(current))
    // A date from outside replaces the text, as on mount: nothing to warn
    // about until the field is left again.
    setOwnError(null)
  }

  // min, max and disabledDays hold for typed dates as for the calendar.
  const minIso = toIsoDate(min)
  const maxIso = toIsoDate(max)
  const isDayOff = React.useMemo(() => resolveDisabledDays(disabledDays), [disabledDays])
  /** Why a real day cannot be taken, or `null` when it can. */
  const problemWith = (iso: string): string | null => {
    if (minIso !== "" && iso < minIso) return l.beforeMin(formatIsoDate(minIso))
    if (maxIso !== "" && iso > maxIso) return l.afterMax(formatIsoDate(maxIso))
    const date = isoToDate(iso)
    if (date && isDayOff?.(date)) return l.unavailableDate
    return null
  }
  // The years a two-digit year can land in. Only the range counts (min, max,
  // "past", "future"): a weekday rule would swap a Sunday in 2030 for a
  // Monday in 1930, and a day ahead in this year is a typo, not 1926.
  const thisYear = String(todayIn().getFullYear())
  const years = (...list: string[]) => list.filter((year) => year !== "").sort()
  const yearRange: YearRange = [
    years(minIso.slice(0, 4), hasPreset(disabledDays, "past") ? thisYear : "").at(-1) ?? "",
    years(maxIso.slice(0, 4), hasPreset(disabledDays, "future") ? thisYear : "")[0] ?? "",
  ]
  const minDate = isoToDate(minIso)
  const maxDate = isoToDate(maxIso)
  const calendarDisabled =
    minDate || maxDate || isDayOff
      ? (date: Date) =>
          (minDate != null && date < minDate) ||
          (maxDate != null && date > maxDate) ||
          isDayOff?.(date) === true
      : undefined

  const shownError = error != null && error !== "" ? error : (ownError ?? undefined)
  const hasError = shownError != null

  const report = (next: string) => {
    setSynced(next)
    if (next === current) return
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }

  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const setInputRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )
  const wrapperRef = React.useRef<HTMLDivElement>(null)

  // An uncontrolled field goes back to `defaultValue` when its form is reset,
  // like a native input. A controlled one shows its `value` again: text that
  // never became the value goes, and the app's own reset brings any new one.
  // The warning goes in both. Read through a ref, so the listener is
  // attached once.
  const onFormReset = React.useRef(() => {})
  onFormReset.current = () => {
    setOwnError(null)
    if (isControlled) {
      setDigits(isoToDigits(current))
      return
    }
    const initial = toIsoDate(defaultValue)
    setDigits(isoToDigits(initial))
    // Told, like the other fields: the date it reports is the default again.
    report(initial)
  }
  React.useEffect(() => {
    const form = inputRef.current?.form
    if (form == null) return
    const reset = () => onFormReset.current()
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [])
  const popoverBodyRef = React.useRef<HTMLDivElement>(null)

  // React rewrites the input's value after every edit, which throws the caret
  // to the end; put it back where the edit left it.
  const pendingCaret = React.useRef<number | null>(null)
  const display = maskDateDigits(digits)
  React.useLayoutEffect(() => {
    const caret = pendingCaret.current
    const el = inputRef.current
    if (caret == null || el == null) return
    pendingCaret.current = null
    if (el.value !== display) el.value = display
    const root = el.getRootNode() as Document | ShadowRoot
    if (root.activeElement === el) el.setSelectionRange(caret, caret)
  })
  const [, forceRender] = React.useReducer((n: number) => n + 1, 0)

  /** Why the text cannot be taken (incomplete, impossible, not allowed), or `null`. */
  const problemOf = (text: string): string | null => {
    if (text === "") return null
    const iso = digitsToIso(text)
    return iso == null ? l.invalidDate : problemWith(iso)
  }

  const takeDigits = (next: string) => {
    setDigits(next)
    const iso = next === "" ? "" : digitsToIso(next)
    if (iso != null && (iso === "" || problemWith(iso) == null)) {
      setOwnError(null)
      report(iso)
      return
    }
    // Incomplete, impossible or not allowed: the date the field had is no
    // longer the one on screen, so it reports "" (the text stays, to be
    // fixed). Reporting nothing kept the old date: Enter sent it while the
    // screen showed another. The message waits for the field to be left.
    report("")
  }

  // A text that is not a date makes the field invalid for the browser: a
  // native submit (Enter included, which leaves no blur behind) stops here
  // and shows the field's own message, instead of sending "" for a date the
  // user typed. `required` with an empty field is the browser's own check.
  const typedProblem = problemOf(digits)
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(typedProblem ?? "")
  }, [typedProblem])

  const commit = (edit: { raw: string; caret: number }) => {
    pendingCaret.current = edit.caret
    takeDigits(edit.raw)
    forceRender()
  }

  const completeShortYear = () => {
    const full = withFullYear(digits, yearRange)
    const iso = digitsToIso(full)
    if (full === digits || iso == null) return false
    setDigits(full)
    const problem = problemWith(iso)
    if (problem == null) {
      setOwnError(null)
      report(iso)
    } else {
      setOwnError(problem)
      report("")
    }
    return true
  }

  // `submitForm()` from a shortcut, with the focus still here, sends the
  // completed year, as leaving the field would.
  useFinishBeforeSubmit(inputRef, {
    due: () => {
      const full = withFullYear(digits, yearRange)
      return full !== digits && digitsToIso(full) != null
    },
    finish: completeShortYear,
  })

  /** The focus left the field: the text box, its button and the calendar. */
  const leaveField = () => {
    if (completeShortYear()) return
    const problem = problemOf(digits)
    if (problem == null) return
    setOwnError(problem)
    report("")
  }

  const isInsideField = (node: Node | null) =>
    node != null &&
    (wrapperRef.current?.contains(node) === true || popoverBodyRef.current?.contains(node) === true)

  const selected = isoToDate(digitsToIso(digits) ?? "")

  const calendarButton = (
    <button
      type="button"
      aria-label={l.openCalendar}
      disabled={disabled}
      data-slot="date-input-calendar-button"
      className={cn(
        "absolute top-1/2 right-1 inline-flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-inner text-muted-foreground state-layer focus-visible:focus-outline disabled:pointer-events-none disabled:cursor-default",
        calendarButtonClasses[size].button,
      )}
    >
      <CalendarIcon aria-hidden="true" className="size-4" />
    </button>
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
      error={shownError}
      labelPosition={labelPosition}
      required={required}
      // The input carries required and aria-required: the label draws only the asterisk, so
      // "obrigatório" is not read twice.
      nativeRequired
      disabled={disabled}
      size={size}
    >
      <div
        ref={wrapperRef}
        className="relative"
        data-slot="date-input"
        // React brings the focus events of the calendar's portal here too.
        onBlur={(e) => {
          if (isInsideField(e.relatedTarget as Node | null)) {
            completeShortYear()
            return
          }
          if (completeShortYear()) {
            onBlur?.(e)
            return
          }
          leaveField()
          onBlur?.(e)
        }}
      >
        <input
          ref={setInputRef}
          form={form}
          id={ids.controlId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          // Read-only, no "dd/mm/aaaa": nothing is typed here, and the hint
          // would be drawn on the muted fill below 4.5:1.
          placeholder={readOnly ? undefined : placeholder}
          aria-label={ariaLabel ?? (hasLabel ? undefined : l.field)}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={ids.describedBy({ description: hasDescription, error: hasError })}
          required={required}
          aria-required={required ? true : undefined}
          disabled={disabled}
          readOnly={readOnly}
          value={display}
          onChange={(e) => {
            const el = e.target
            const inputType = (e.nativeEvent as InputEvent).inputType
            const data = (e.nativeEvent as InputEvent).data
            const caret = el.selectionStart ?? el.value.length
            if (
              (inputType === "insertText" || inputType === "insertCompositionText") &&
              data != null &&
              /^[/.-]$/.test(data) &&
              caret === el.value.length
            ) {
              const before = el.value.slice(0, caret - data.length).replace(/\D/g, "")
              if (before.length === 1 && digits.length === 1) {
                commit({ raw: `0${digits}`, caret: 2 })
                return
              }
              if (before.length === 3 && digits.length === 3) {
                const raw = `${digits.slice(0, 2)}0${digits.slice(2)}`
                commit({ raw, caret: maskDateDigits(raw).length })
                return
              }
            }
            commit(applyEdit(dateSpec, digits, el.value, caret, inputType))
          }}
          onPaste={(e) => {
            // A read-only field takes no paste; the browser already ignores it.
            if (readOnly) return
            e.preventDefault()
            const el = e.currentTarget
            const start = el.selectionStart ?? el.value.length
            const end = el.selectionEnd ?? start
            commit(applyPaste(dateSpec, digits, e.clipboardData?.getData("text") ?? "", start, end))
          }}
          // A native submit stopped on a text that is not a date: the
          // field shows why, as it does when it is left.
          onInvalid={() => {
            // `checkValidity()` by the app shows nothing; a real submit shows
            // the typed-date problem in the field's own error.
            if (typedProblem != null && isSubmitInProgress()) setOwnError(typedProblem)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !readOnly) {
              if (!completeShortYear()) leaveField()
            }
            // Alt + ↓ opens the calendar, as in a native date field.
            if (e.altKey && e.key === "ArrowDown" && !disabled && !readOnly) {
              e.preventDefault()
              setOpen(true)
            }
          }}
          className={cn(
            // 16px on touch screens: iOS zooms the page into a focused field
            // whose text is smaller.
            "flex w-full rounded-element border border-border-strong bg-card text-sm pointer-coarse:text-base tabular-nums field-states disabled:cursor-default",
            controlHeight[size],
            controlPaddingX[size],
            // Room for the calendar button.
            !readOnly && calendarButtonClasses[size].input,
            hasError && "border-destructive-text field-error",
            // Read-only: a muted box that does not answer to hover (important,
            // so it also wins over the hover tint of `field-error`).
            readOnly && "bg-muted [--field-hover-ring:transparent]!",
          )}
        />
        {readOnly ? null : (
          <Popover
            open={open}
            onOpenChange={(next) => !disabled && setOpen(next)}
            align="end"
            width="auto"
            padding="none"
            trigger={calendarButton}
            aria-labelledby={hasLabel ? ids.labelId : undefined}
            aria-label={hasLabel ? undefined : (ariaLabel ?? l.field)}
          >
            <div ref={popoverBodyRef}>
              <Calendar
                mode="single"
                // The chosen day stays chosen when picked again: emptying the
                // field is how a date is removed. Otherwise Enter on the day the
                // calendar opens on would erase the date.
                required
                selected={selected}
                onSelect={(date: Date | undefined) => {
                  if (!date) return
                  const iso = dateToIso(date)
                  setDigits(isoToDigits(iso))
                  setOwnError(null)
                  report(iso)
                  setOpen(false)
                }}
                defaultMonth={selected}
                // The chosen day (or today) takes the focus when the calendar opens.
                autoFocus
                disabledDays={calendarDisabled}
                startMonth={minDate}
                endMonth={maxDate}
              />
            </div>
          </Popover>
        )}
        {name != null && name !== "" ? (
          <input
            type="hidden"
            name={name}
            form={form}
            value={toIsoDate(current)}
            disabled={disabled}
          />
        ) : null}
      </div>
    </FieldShell>
  )
}
DateInput.displayName = "DateInput"

export { DateInput }

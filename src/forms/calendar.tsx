"use client"

import { format } from "date-fns"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { type DayButton, DayPicker, type Labels, getDefaultClassNames } from "react-day-picker"
// The locale of react-day-picker, not date-fns': besides the month and day
// names, it translates the accessible names (navigation buttons, "selecionado",
// "Hoje"), which date-fns' locale leaves in English.
import { ptBR } from "react-day-picker/locale"

import { cn } from "@/lib/utils"
import { libraryClass } from "../overlays/_internal/library-class"
import { ButtonWithClass, buttonVariants } from "../primitives/_internal/button-with-class"
import { useLibraryLabels } from "../primitives/_internal/library-labels"
import { CALENDAR_ROOT_CLASS } from "./_internal/calendar-root"
import { todayIn } from "./_internal/date-only"
import { type DisabledDays, resolveDisabledDays } from "./_internal/disabled-days"
import {
  type CalendarLabels,
  CalendarQuickNav,
  type CalendarQuickNavView,
  defaultCalendarLabels,
} from "./calendar-quick-nav"

export type { DisabledDayPreset, DisabledDays } from "./_internal/disabled-days"
export { type CalendarLabels, defaultCalendarLabels }

/**
 * The react-day-picker props a `Calendar` passes on: what is picked and how
 * (`mode`, `selected`, `onSelect`, `required`, `min`/`max`, `excludeDisabled`,
 * `resetOnSelect`), which months show (`month`, `defaultMonth`,
 * `onMonthChange`, `startMonth`, `endMonth`, `numberOfMonths`,
 * `showOutsideDays`, `captionLayout`), which days are off or marked
 * (`disabled`, `modifiers`, `today`), focus and accessible names. Not the look
 * (`classNames`, `styles`, `components`, `animate`, `fixedWeeks`,
 * `showWeekNumber`, `hideWeekdays`, `navLayout`, `footer`) nor the calendar
 * system (`locale`, `timeZone`, `weekStartsOn`, `formatters`, `dateLib`,
 * `numerals`, `ISOWeek`): the library's are pt-BR in São Paulo.
 */
const DAY_PICKER_PROPS = [
  "mode",
  "selected",
  "onSelect",
  "required",
  "min",
  "max",
  "excludeDisabled",
  "resetOnSelect",
  "month",
  "defaultMonth",
  "onMonthChange",
  "startMonth",
  "endMonth",
  "numberOfMonths",
  "showOutsideDays",
  "captionLayout",
  "disabled",
  "modifiers",
  "today",
  "autoFocus",
  "id",
  "title",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
] as const

type DayPickerProp = (typeof DAY_PICKER_PROPS)[number]

/** Per selection mode (single, multiple, range), only the allowed props. */
type OpenDayPickerProps<T> = T extends unknown ? Pick<T, Extract<keyof T, DayPickerProp>> : never

/** `captionLayout` without the label-less variants: the quick nav needs the label. */
type CaptionLayout = "label" | "dropdown" | "dropdown-months" | "dropdown-years"

export type CalendarProps = OpenDayPickerProps<React.ComponentProps<typeof DayPicker>> & {
  /**
   * Disable specific days. Accepts a Date, a preset string, a list mixing dates and presets, or a custom predicate.
   * Takes precedence over `disabled` if both are provided.
   */
  disabledDays?: DisabledDays
  /**
   * Texts read by screen readers: react-day-picker's (`labelNext`,
   * `labelDayButton`…, Portuguese by default) and the quick navigation's
   * (`chooseYear`, `chooseMonth`, `backToYears`, defaults in
   * `defaultCalendarLabels`).
   */
  labels?: Partial<Labels> & Partial<CalendarLabels>
  /**
   * `"label"` (default): the month name opens the year and month panels.
   * `"dropdown"`: react-day-picker's native selects.
   */
  captionLayout?: CaptionLayout
  ref?: React.Ref<HTMLDivElement>
}

// Hoisted once at module load: `getDefaultClassNames()` returns a frozen
// object of react-day-picker's stock per-slot classes — there's no reason to
// call it on every render.
const RDP_DEFAULTS = getDefaultClassNames()

// Hoisted formatter (locale and format are static). The previous inline
// `formatters={{ formatMonthDropdown: ..., ...formatters }}` rebuilt the
// object on every Calendar render, which made DayPicker treat it as a new
// prop and re-do its own internal work.
const STATIC_FORMATTERS = {
  formatMonthDropdown: (date: Date) => date.toLocaleString(ptBR.code, { month: "short" }),
}

const BUTTON_NAV_CLASS =
  "pointer-events-auto size-(--cell-size) rounded-(--cell-radius) p-0 select-none aria-disabled:opacity-50"
const GHOST_NAV_CLASS = buttonVariants({ variant: "ghost" })

// Static class strings for the DayPicker `classNames` slots, pre-joined once
// instead of going through `cn()` on every render.
const STATIC_CLASS_NAMES = {
  root: `w-fit ${RDP_DEFAULTS.root}`,
  months: `relative flex flex-col gap-4 md:flex-row ${RDP_DEFAULTS.months}`,
  month: `flex w-full flex-col gap-4 ${RDP_DEFAULTS.month}`,
  // The nav is absolutely positioned full-width over the caption row. Its empty
  // middle would otherwise swallow clicks meant for the (now interactive)
  // caption beneath it, so let clicks pass through the container and re-enable
  // pointer events only on the prev/next buttons themselves.
  nav: `pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1 ${RDP_DEFAULTS.nav}`,
  button_previous: cn(GHOST_NAV_CLASS, BUTTON_NAV_CLASS, RDP_DEFAULTS.button_previous),
  button_next: cn(GHOST_NAV_CLASS, BUTTON_NAV_CLASS, RDP_DEFAULTS.button_next),
  month_caption: `flex h-(--cell-size) w-full items-center justify-center px-(--cell-size) ${RDP_DEFAULTS.month_caption}`,
  caption_label: `text-sm font-medium select-none ${RDP_DEFAULTS.caption_label}`,
  table: "w-full border-collapse",
  weekdays: `flex ${RDP_DEFAULTS.weekdays}`,
  weekday: `flex-1 rounded-(--cell-radius) text-xs font-normal text-muted-foreground select-none ${RDP_DEFAULTS.weekday}`,
  week: `mt-2 flex w-full ${RDP_DEFAULTS.week}`,
  day: `group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius) [&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius) ${RDP_DEFAULTS.day}`,
  range_start: `relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted ${RDP_DEFAULTS.range_start}`,
  range_middle: `rounded-none ${RDP_DEFAULTS.range_middle}`,
  range_end: `relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted ${RDP_DEFAULTS.range_end}`,
  // In forced colours the fill is gone; today keeps a thick underline.
  today: `rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none forced-colors:[&>button]:underline forced-colors:[&>button]:decoration-2 forced-colors:[&>button]:underline-offset-4 ${RDP_DEFAULTS.today}`,
  outside: `text-muted-foreground aria-selected:text-muted-foreground ${RDP_DEFAULTS.outside}`,
  disabled: `text-muted-foreground opacity-50 ${RDP_DEFAULTS.disabled}`,
  hidden: `invisible ${RDP_DEFAULTS.hidden}`,
}

function pickDayPickerProps(props: Record<string, unknown>): Record<string, unknown> {
  const picked: Record<string, unknown> = {}
  for (const key of DAY_PICKER_PROPS) {
    if (props[key] !== undefined) picked[key] = props[key]
  }
  // `data-*` is how tests and analytics find an element; it carries no look.
  for (const key of Object.keys(props)) {
    if (key.startsWith("data-")) picked[key] = props[key]
  }
  return picked
}

function Calendar({
  showOutsideDays = true,
  captionLayout = "label",
  disabledDays,
  disabled,
  month,
  defaultMonth,
  onMonthChange,
  labels,
  today: todayProp,
  ref,
  ...rawProps
}: CalendarProps) {
  // Only the allowed react-day-picker props, whatever reaches here at runtime
  // (`classNames`, `components`, `locale`, `formatters` via spread or `as any`).
  const props = pickDayPickerProps(rawProps as Record<string, unknown>)

  // Today in São Paulo, as the rest of the library: the same day on the
  // server and in the browser. react-day-picker's own `today` is the
  // machine's, which differs between 21:00 and midnight in Brasília from a
  // server in UTC (the day marked, the month shown, the "past" preset).
  // `today` still overrides it.
  const [zoneToday] = React.useState(() => todayIn())
  const today = todayProp ?? zoneToday
  const appLabels = useLibraryLabels("calendar")
  const { chooseYear, chooseMonth, backToYears, ...dayPickerLabels } = { ...appLabels, ...labels }
  const quickNavLabels: CalendarLabels = {
    chooseYear: chooseYear ?? defaultCalendarLabels.chooseYear,
    chooseMonth: chooseMonth ?? defaultCalendarLabels.chooseMonth,
    backToYears: backToYears ?? defaultCalendarLabels.backToYears,
  }
  const disabledFn = resolveDisabledDays(disabledDays, today)
  const resolvedDisabled = disabledFn ?? disabled

  // ── Quick nav (jump to a year/month, MUI-style) ────────────────────────────
  // Clicking the caption swaps the day grid for a years panel, then a months
  // panel. Active only for the default caption; `captionLayout="dropdown"`
  // keeps react-day-picker's native dropdowns.
  const quickNavEnabled = captionLayout === "label"
  const [quickNavView, setQuickNavView] = React.useState<"days" | CalendarQuickNavView>("days")
  const [pendingYear, setPendingYear] = React.useState<number>(() =>
    (month ?? defaultMonth ?? today).getFullYear(),
  )

  // The displayed month becomes controllable here so a year/month pick can
  // jump the grid. A consumer-controlled `month` keeps working: picks are
  // forwarded through their `onMonthChange`.
  const [internalMonth, setInternalMonth] = React.useState<Date>(
    () => month ?? defaultMonth ?? today,
  )
  const displayedMonth = month ?? internalMonth
  const displayedMonthRef = React.useRef(displayedMonth)
  displayedMonthRef.current = displayedMonth

  const handleMonthChange = React.useCallback(
    (next: Date) => {
      setInternalMonth(next)
      onMonthChange?.(next)
    },
    [onMonthChange],
  )

  // Returning to the day grid (month picked or Escape) remounts the caption as
  // a fresh element, so move focus back to it — otherwise keyboard focus drops
  // to <body> and the keyboard flow breaks.
  const captionButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const wasQuickNavOpenRef = React.useRef(false)
  React.useEffect(() => {
    if (wasQuickNavOpenRef.current && quickNavView === "days") {
      captionButtonRef.current?.focus()
    }
    wasQuickNavOpenRef.current = quickNavView !== "days"
  }, [quickNavView])

  const memoizedComponents = React.useMemo(
    () => ({
      Root: ({
        className,
        rootRef,
        ...rootProps
      }: React.ComponentProps<"div"> & {
        rootRef?: React.Ref<HTMLDivElement>
      }) => (
        <div
          data-slot="calendar"
          ref={(node) => {
            if (typeof rootRef === "function") rootRef(node)
            else if (rootRef)
              (rootRef as React.MutableRefObject<HTMLDivElement | null>).current = node
            if (typeof ref === "function") ref(node)
            else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
          }}
          {...rootProps}
          className={cn(className)}
        />
      ),
      Chevron: ({
        className,
        orientation,
      }: {
        className?: string
        orientation?: "left" | "right" | "up" | "down"
      }) => {
        if (orientation === "left")
          return <ChevronLeftIcon aria-hidden="true" className={cn("size-4", className)} />
        if (orientation === "right")
          return <ChevronRightIcon aria-hidden="true" className={cn("size-4", className)} />
        return <ChevronDownIcon aria-hidden="true" className={cn("size-4", className)} />
      },
      DayButton: (dayButtonProps: React.ComponentProps<typeof DayButton>) => (
        <CalendarDayButton {...dayButtonProps} />
      ),
      ...(quickNavEnabled && {
        CaptionLabel: ({ className, children }: React.ComponentProps<"span">) => (
          <>
            <ButtonWithClass
              ref={captionButtonRef}
              type="button"
              variant="ghost"
              data-slot="calendar-caption-button"
              aria-expanded={false}
              {...{ [libraryClass]: cn("h-(--cell-size) gap-1 px-2 select-none", className) }}
              onClick={() => {
                setPendingYear(displayedMonthRef.current.getFullYear())
                setQuickNavView("years")
              }}
            >
              {children}
              <ChevronDownIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            </ButtonWithClass>
            {/* react-day-picker announces the month through its caption
                (role="status"); a button cannot be a live region, so the
                announcement gets its own hidden element. */}
            {/* biome-ignore lint/a11y/useSemanticElements: <output> is for the result of a calculation; this announces the month shown. */}
            <span role="status" aria-live="polite" className="sr-only">
              {children}
            </span>
          </>
        ),
      }),
    }),
    [ref, quickNavEnabled],
  )

  if (quickNavEnabled && quickNavView !== "days") {
    return (
      <CalendarQuickNav
        view={quickNavView}
        displayedMonth={displayedMonth}
        pendingYear={pendingYear}
        startMonth={props.startMonth as Date | undefined}
        endMonth={props.endMonth as Date | undefined}
        numberOfMonths={props.numberOfMonths as number | undefined}
        currentYear={today.getFullYear()}
        labels={quickNavLabels}
        onSelectYear={(year) => {
          setPendingYear(year)
          setQuickNavView("months")
        }}
        onSelectMonth={(monthIndex) => {
          handleMonthChange(new Date(pendingYear, monthIndex, 1))
          setQuickNavView("days")
        }}
        onBackToYears={() => setQuickNavView("years")}
        onCancel={() => setQuickNavView("days")}
      />
    )
  }

  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      disabled={resolvedDisabled}
      captionLayout={captionLayout}
      locale={ptBR}
      // The app's (UIProvider) and the instance's, merged above: react-day-picker
      // keeps its own for the rest.
      labels={Object.keys(dayPickerLabels).length > 0 ? dayPickerLabels : undefined}
      formatters={STATIC_FORMATTERS}
      {...(props as React.ComponentProps<typeof DayPicker>)}
      classNames={STATIC_CLASS_NAMES}
      components={memoizedComponents}
      {...(quickNavEnabled
        ? { month: displayedMonth, onMonthChange: handleMonthChange }
        : { month, defaultMonth: defaultMonth ?? today, onMonthChange })}
      today={today}
      className={CALENDAR_ROOT_CLASS}
    />
  )
}
Calendar.displayName = "Calendar"

type CalendarDayButtonProps = React.ComponentProps<typeof DayButton>

// Hoisted so it isn't re-created (and re-frozen) on every day-cell render.
const DAY_BUTTON_DEFAULTS = getDefaultClassNames()

// Stable base class — concatenated once at module load instead of going through
// `cn()` (and tailwind-merge) on every day cell every render. With
// `numberOfMonths={2}` we render ~138 day buttons, so doing this work per cell
// adds up — especially under React StrictMode's double-invoke in dev.
//
// `transition-colors duration-150` smooths the bg/text shift when a cell
// becomes selected — combined with React's faster commit, it makes the click
// feel instant even when the actual JS work is a few frames behind.
const DAY_BUTTON_BASE_CLASS = [
  // A day is --day-size wide, whatever the width of its number: the quick
  // navigation panels are sized from it.
  "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--day-size) rounded-(--cell-radius) px-0 flex-col gap-1 border-0 leading-none font-normal",
  "transition-colors duration-150",
  "data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground",
  "data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground",
  "data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground",
  "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground",
  // Forced colours (Windows high contrast) drop every fill: the chosen days
  // get a solid outline, the days between the ends of a range a dashed one.
  "forced-colors:data-[selected-single=true]:outline-2 forced-colors:data-[selected-single=true]:outline-solid forced-colors:data-[selected-single=true]:-outline-offset-2",
  "forced-colors:data-[range-start=true]:outline-2 forced-colors:data-[range-start=true]:outline-solid forced-colors:data-[range-start=true]:-outline-offset-2",
  "forced-colors:data-[range-end=true]:outline-2 forced-colors:data-[range-end=true]:outline-solid forced-colors:data-[range-end=true]:-outline-offset-2",
  "forced-colors:data-[range-middle=true]:outline-1 forced-colors:data-[range-middle=true]:outline-dashed forced-colors:data-[range-middle=true]:-outline-offset-2",
  DAY_BUTTON_DEFAULTS.day,
]
  .filter(Boolean)
  .join(" ")

const CalendarDayButton = React.memo(function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: CalendarDayButtonProps) {
  const isOutside = !!modifiers.outside

  // react-day-picker moves the keyboard focus by marking another day as
  // `focused` (arrows, Home, End, PageUp, PageDown); its own day button then
  // focuses itself. This one replaces it, so it has to do the same.
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) buttonRef.current?.focus()
  }, [modifiers.focused])

  return (
    <ButtonWithClass
      ref={buttonRef}
      variant="ghost"
      data-slot="calendar-day-button"
      {...(!isOutside && { "data-day": format(day.date, "yyyy-MM-dd") })}
      data-selected-single={
        !isOutside &&
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={!isOutside && modifiers.range_start}
      data-range-end={!isOutside && modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      {...props}
      {...{
        [libraryClass]: className ? cn(DAY_BUTTON_BASE_CLASS, className) : DAY_BUTTON_BASE_CLASS,
      }}
    />
  )
})
CalendarDayButton.displayName = "CalendarDayButton"

export { Calendar }

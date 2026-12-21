"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { type TruncationTooltip, useTruncationTooltip } from "../../overlays/_internal/tooltip-open"
import { Popover } from "../../overlays/popover"
import { Tooltip } from "../../overlays/tooltip"
import {
  type ScheduleColor,
  type ScheduleEventInput,
  eventNameAsShown,
  formatEventTime,
  formatRowTime,
  formatTime,
} from "./schedule-dates"

export interface ScheduleEventData extends ScheduleEventInput {
  description?: React.ReactNode
}

export interface ScheduleContextValue {
  allDayLabel: string
  onEventClick?: (event: ScheduleEventData) => void
  renderEventDetails?: (event: ScheduleEventData) => React.ReactNode
  /**
   * "Now" — today's date and the time used by the current-time line, in the
   * schedule's zone. `null` on the server and while hydrating when the app
   * gives no `today`: the server cannot know the browser's clock.
   */
  now: Date | null
  /** Click or keyboard on an empty day or time slot. */
  onSlotClick?: (date: Date) => void
  /** Name of the button that creates an event on a day ("Novo evento em …"). */
  newEventLabel: (day: string) => string
  /** Language of day and month names and of the date formats. */
  locale: string
}

export const ScheduleContext = React.createContext<ScheduleContextValue>({
  allDayLabel: "Dia inteiro",
  now: new Date(0),
  newEventLabel: (day) => `Novo evento em ${day}`,
  locale: "pt-BR",
})

export const DEFAULT_EVENT_COLOR: ScheduleColor = "blue"

// Literal class strings: Tailwind only generates classes it can find verbatim.
export const EVENT_COLOR_CLASSES: Record<
  ScheduleColor,
  { surface: string; border: string; dot: string }
> = {
  gray: {
    surface: "bg-category-gray-bg text-category-gray-text",
    border: "border-category-gray-solid",
    dot: "bg-category-gray-solid",
  },
  red: {
    surface: "bg-category-red-bg text-category-red-text",
    border: "border-category-red-solid",
    dot: "bg-category-red-solid",
  },
  orange: {
    surface: "bg-category-orange-bg text-category-orange-text",
    border: "border-category-orange-solid",
    dot: "bg-category-orange-solid",
  },
  yellow: {
    surface: "bg-category-yellow-bg text-category-yellow-text",
    border: "border-category-yellow-solid",
    dot: "bg-category-yellow-solid",
  },
  green: {
    surface: "bg-category-green-bg text-category-green-text",
    border: "border-category-green-solid",
    dot: "bg-category-green-solid",
  },
  teal: {
    surface: "bg-category-teal-bg text-category-teal-text",
    border: "border-category-teal-solid",
    dot: "bg-category-teal-solid",
  },
  blue: {
    surface: "bg-category-blue-bg text-category-blue-text",
    border: "border-category-blue-solid",
    dot: "bg-category-blue-solid",
  },
  purple: {
    surface: "bg-category-purple-bg text-category-purple-text",
    border: "border-category-purple-solid",
    dot: "bg-category-purple-solid",
  },
  pink: {
    surface: "bg-category-pink-bg text-category-pink-text",
    border: "border-category-pink-solid",
    dot: "bg-category-pink-solid",
  },
}

export function eventColors(event: ScheduleEventInput) {
  return EVENT_COLOR_CLASSES[event.color ?? DEFAULT_EVENT_COLOR]
}

const focusRing = "focus-visible:focus-outline-inset"

export type ScheduleEventVariant = "chip" | "bar" | "block" | "row"

interface ScheduleEventButtonProps {
  event: ScheduleEventData
  variant: ScheduleEventVariant
  continuesBefore?: boolean
  continuesAfter?: boolean
  /** Block variant: show the time line under the title. */
  showTime?: boolean
  /** Row variant: the day the row is listed under (for "22:00 – …"). */
  day?: Date
  style?: React.CSSProperties
  className?: string
}

/**
 * One event, rendered as a button with its full accessible name (title + day
 * + time). With `renderEventDetails`, the button opens a popover.
 */
export function ScheduleEventButton({
  event,
  variant,
  continuesBefore = false,
  continuesAfter = false,
  showTime = true,
  day,
  style,
  className,
}: ScheduleEventButtonProps) {
  const { allDayLabel, onEventClick, renderEventDetails, locale } =
    React.useContext(ScheduleContext)
  const colors = eventColors(event)
  const name = eventNameAsShown(variant, event, allDayLabel, locale, { showTime, day })
  // A title cut by the ellipsis shows whole in the library's Tooltip on hover
  // and keyboard focus ("Vencimento (aviso)" in a narrow month cell). A title
  // that fits opens nothing.
  const titleRef = React.useRef<HTMLSpanElement | null>(null)
  const eventRef = React.useRef<HTMLElement | null>(null)
  const truncation = useTruncationTooltip(titleRef, eventRef)

  let content: React.ReactNode
  let variantClass: string
  switch (variant) {
    case "chip":
      variantClass =
        "flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-inner px-1 text-xs leading-6 state-layer"
      content = (
        <>
          <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-full forced-colors:bg-[CanvasText]", colors.dot)}
          />
          {/* Narrow month cells have no room for the time: dot + title only. */}
          <span
            aria-hidden="true"
            className="hidden shrink-0 tabular-nums text-muted-foreground sm:inline"
          >
            {formatTime(event.start, locale)}
          </span>{" "}
          <span ref={titleRef} aria-hidden="true" className="min-w-0 truncate">
            {event.title}
          </span>
        </>
      )
      break
    case "bar":
      variantClass = cn(
        "flex w-full min-w-0 items-center rounded-inner border-l-[3px] px-1.5 text-xs font-medium leading-6 state-layer forced-colors:border",
        colors.surface,
        colors.border,
        continuesBefore && "rounded-l-none border-l-0 pl-2",
        continuesAfter && "rounded-r-none",
      )
      content = (
        <span ref={titleRef} aria-hidden="true" className="min-w-0 truncate">
          {event.title}
        </span>
      )
      break
    case "block":
      variantClass = cn(
        "absolute flex flex-col overflow-hidden rounded-inner border-l-[3px] px-1.5 py-0.5 text-xs leading-4 state-layer forced-colors:border",
        colors.surface,
        colors.border,
      )
      content = (
        <>
          <span ref={titleRef} aria-hidden="true" className="truncate font-medium">
            {event.title}
          </span>{" "}
          {showTime ? (
            <span aria-hidden="true" className="truncate tabular-nums">
              {formatEventTime(event, allDayLabel, locale)}
            </span>
          ) : null}
        </>
      )
      break
    default:
      variantClass =
        "flex w-full min-w-0 items-center gap-3 rounded-element px-3 py-2 text-sm state-layer"
      content = (
        <>
          <span aria-hidden="true" className="w-28 shrink-0 tabular-nums text-muted-foreground">
            {formatRowTime(event, day ?? event.start, allDayLabel, locale)}
          </span>{" "}
          <span
            aria-hidden="true"
            className={cn(
              "size-2.5 shrink-0 rounded-full forced-colors:bg-[CanvasText]",
              colors.dot,
            )}
          />
          <span ref={titleRef} aria-hidden="true" className="min-w-0 flex-1 truncate font-medium">
            {event.title}
          </span>
        </>
      )
  }

  // Nothing to do with the event: plain content, not a tab stop. The
  // visible parts are aria-hidden, so the full name is read from here.
  if (!onEventClick && !renderEventDetails) {
    return (
      <Tooltip content={event.title} open={truncation.open} onOpenChange={truncation.onOpenChange}>
        <div
          ref={eventRef as React.Ref<HTMLDivElement>}
          data-slot="schedule-event"
          data-event-id={event.id}
          data-variant={variant}
          onPointerEnter={truncation.measure}
          style={style}
          className={cn("text-left", variantClass, className)}
        >
          {content}
          <span className="sr-only">{name}</span>
        </div>
      </Tooltip>
    )
  }

  const button = (
    <EventTrigger
      ref={eventRef as React.Ref<HTMLButtonElement>}
      truncation={truncation}
      fullTitle={event.title}
      data-event-id={event.id}
      data-variant={variant}
      aria-label={name}
      onClick={() => onEventClick?.(event)}
      style={style}
      className={cn("cursor-pointer text-left transition", focusRing, variantClass, className)}
    >
      {content}
    </EventTrigger>
  )

  if (!renderEventDetails) return button
  return (
    <Popover trigger={button} align="start" aria-label={event.title}>
      {renderEventDetails(event)}
    </Popover>
  )
}

type EventTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: React.Ref<HTMLButtonElement>
  "data-event-id": string
  "data-variant": ScheduleEventVariant
  truncation: TruncationTooltip
  /** The whole title, for the Tooltip (not the native `title`). */
  fullTitle: string
}

/**
 * The event's button inside the title Tooltip. A component of its own so
 * that, as a Popover trigger, the props and ref the Popover puts on it reach
 * the `<button>` (an `IconButton` in a DropdownMenu works the same way).
 */
function EventTrigger({
  ref,
  truncation,
  fullTitle,
  onPointerEnter,
  onFocus,
  ...props
}: EventTriggerProps) {
  return (
    <Tooltip content={fullTitle} open={truncation.open} onOpenChange={truncation.onOpenChange}>
      <button
        {...props}
        ref={ref}
        type="button"
        data-slot="schedule-event"
        onPointerEnter={(e) => {
          truncation.measure()
          onPointerEnter?.(e)
        }}
        onFocus={(e) => {
          truncation.measure()
          onFocus?.(e)
        }}
      />
    </Tooltip>
  )
}

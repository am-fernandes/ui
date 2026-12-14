/**
 * The root of the day grid and of the quick navigation that replaces it: the
 * same padding and sizes, so the popover keeps its width between the two.
 * `--cell-size` is the caption and navigation row; `--day-size` a day;
 * `--week-gap` the space between two weeks and `--month-gap` the space under
 * the caption. A picker with little room (the `DateRangePicker` on a short
 * screen) sets smaller ones on `[data-slot=calendar]`.
 */
export const CALENDAR_ROOT_CLASS =
  "group/calendar p-1.25 [--cell-radius:var(--radius-inner)] [--cell-size:--spacing(7)] [--day-size:--spacing(10)] [--week-gap:--spacing(2)] [--month-gap:--spacing(4)]"

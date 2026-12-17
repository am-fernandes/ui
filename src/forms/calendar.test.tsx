import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { UIProvider } from "../overlays/ui-provider"
import { Calendar } from "./calendar"

// Stable visible month used across tests. June 2025 contains:
//   - Sun 1, Sat 7 (weekend)
//   - Mon 2, Fri 6 (weekday)
//   - many days far enough from "today" to be past/future
const FIXED_MONTH = new Date(2025, 5, 15) // June 2025

/** Helper: pull a day-cell button by ISO `data-day` attribute. */
function dayButton(iso: string): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(`button[data-day="${iso}"]`)
}

describe("Calendar labels", () => {
  it("an undefined label keeps the text the app gave in UIProvider", async () => {
    const user = userEvent.setup({ delay: null })
    render(
      <UIProvider labels={{ calendar: { chooseYear: "Ano do app" } }}>
        <Calendar mode="single" defaultMonth={FIXED_MONTH} labels={{ chooseYear: undefined }} />
      </UIProvider>,
    )
    await user.click(screen.getByRole("button", { name: /junho 2025/i }))
    expect(screen.getByRole("group", { name: "Ano do app" })).toBeInTheDocument()
  })
})

describe("Calendar", () => {
  it("renders with ptBR locale by default", () => {
    render(<Calendar mode="single" defaultMonth={new Date(2025, 0, 15)} />)
    // ptBR -> Portuguese month name (January = "janeiro")
    expect(screen.getByRole("grid", { name: /janeiro 2025/i })).toBeInTheDocument()
  })

  it("keeps pt-BR, the library's look and its parts whatever is passed at runtime", () => {
    const { enUS } = require("react-day-picker/locale") as typeof import("react-day-picker/locale")
    const smuggled = {
      locale: enUS,
      weekStartsOn: 1,
      formatters: { formatCaption: () => "legenda-do-app" },
      classNames: { root: "hack" },
      components: { Day: () => <td data-testid="dia-do-app" /> },
      footer: <p>rodape-do-app</p>,
      showWeekNumber: true,
      timeZone: "Asia/Tokyo",
    } as Record<string, unknown>
    render(<Calendar mode="single" defaultMonth={new Date(2025, 0, 15)} {...smuggled} />)
    expect(screen.getByRole("grid", { name: /janeiro 2025/i })).toBeInTheDocument()
    expect(screen.queryByText("legenda-do-app")).toBeNull()
    expect(screen.queryByText("rodape-do-app")).toBeNull()
    expect(screen.queryByTestId("dia-do-app")).toBeNull()
    expect(document.querySelector(".hack")).toBeNull()
    // The week starts on Sunday ("domingo"), and there is no week-number column.
    const headers = document.querySelectorAll("thead th")
    expect(headers).toHaveLength(7)
    expect(headers[0]).toHaveAttribute("aria-label", "domingo")
  })

  it("renders a grid", () => {
    render(<Calendar mode="single" defaultMonth={new Date(2025, 0, 15)} />)
    expect(screen.getByRole("grid")).toBeInTheDocument()
  })

  it("returns undefined disabledDays predicate when input is nullish", async () => {
    // disabledDays={undefined} should leave every day enabled.
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    const btn = dayButton("2025-06-10")
    expect(btn).not.toBeNull()
    expect(btn).not.toBeDisabled()
  })

  it("falls back to the bare `disabled` prop when disabledDays is undefined", () => {
    // `disabled` accepts the same matcher as react-day-picker; pass a single Date matcher
    const target = new Date(2025, 5, 9)
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabled={target} />)
    const btn = dayButton("2025-06-09")
    expect(btn).toBeDisabled()
  })

  it("disabledDays takes precedence over the bare `disabled` prop", () => {
    // disabled would block 09; disabledDays blocks 10 only.
    const blockedByDisabled = new Date(2025, 5, 9)
    const blockedByDisabledDays = new Date(2025, 5, 10)
    render(
      <Calendar
        mode="single"
        defaultMonth={FIXED_MONTH}
        disabled={blockedByDisabled}
        disabledDays={blockedByDisabledDays}
      />,
    )
    // 09 is no longer disabled because disabledDays replaces `disabled`.
    expect(dayButton("2025-06-09")).not.toBeDisabled()
    // 10 is disabled by the resolved matcher.
    expect(dayButton("2025-06-10")).toBeDisabled()
  })

  it("disabledDays accepts a single Date", () => {
    const target = new Date(2025, 5, 17)
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays={target} />)
    expect(dayButton("2025-06-17")).toBeDisabled()
    expect(dayButton("2025-06-18")).not.toBeDisabled()
  })

  it("an invalid Date in disabledDays blocks no day instead of throwing", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays={new Date("")} />)
    expect(dayButton("2025-06-17")).not.toBeDisabled()
  })

  it("disabledDays accepts a custom predicate function", () => {
    render(
      <Calendar
        mode="single"
        defaultMonth={FIXED_MONTH}
        disabledDays={(d) => d.getDate() === 13}
      />,
    )
    expect(dayButton("2025-06-13")).toBeDisabled()
    expect(dayButton("2025-06-12")).not.toBeDisabled()
  })

  it("disabledDays preset 'past' disables days before today", () => {
    // Use a fake clock so 'today' is fixed inside June 2025.
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0))
    try {
      render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays="past" />)
      expect(dayButton("2025-06-14")).toBeDisabled() // yesterday -> past
      expect(dayButton("2025-06-15")).not.toBeDisabled() // today -> not past
      expect(dayButton("2025-06-16")).not.toBeDisabled() // tomorrow -> not past
    } finally {
      vi.useRealTimers()
    }
  })

  it("disabledDays preset 'future' disables days after today", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0))
    try {
      render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays="future" />)
      expect(dayButton("2025-06-16")).toBeDisabled() // future
      expect(dayButton("2025-06-15")).not.toBeDisabled() // today
      expect(dayButton("2025-06-14")).not.toBeDisabled() // past
    } finally {
      vi.useRealTimers()
    }
  })

  it("disabledDays preset 'today' disables only the current day", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0))
    try {
      render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays="today" />)
      expect(dayButton("2025-06-15")).toBeDisabled()
      expect(dayButton("2025-06-14")).not.toBeDisabled()
      expect(dayButton("2025-06-16")).not.toBeDisabled()
    } finally {
      vi.useRealTimers()
    }
  })

  it("disabledDays preset 'weekends' disables Saturdays and Sundays", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays="weekends" />)
    // June 2025: Sun 1, Sat 7
    expect(dayButton("2025-06-01")).toBeDisabled()
    expect(dayButton("2025-06-07")).toBeDisabled()
    // Mid-week (Mon 2) stays enabled.
    expect(dayButton("2025-06-02")).not.toBeDisabled()
  })

  it("disabledDays preset 'weekdays' disables Monday through Friday", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays="weekdays" />)
    // Mon 2 to Fri 6 should be disabled.
    expect(dayButton("2025-06-02")).toBeDisabled()
    expect(dayButton("2025-06-06")).toBeDisabled()
    // Weekend stays enabled.
    expect(dayButton("2025-06-01")).not.toBeDisabled()
    expect(dayButton("2025-06-07")).not.toBeDisabled()
  })

  it("disabledDays accepts a mixed array of Date and preset", () => {
    const blocked = new Date(2025, 5, 10)
    // Cast: implementation accepts mixed arrays but type is union of homogeneous arrays.
    const mixed = ["weekends", blocked] as unknown as Date[]
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} disabledDays={mixed} />)
    // Date entry
    expect(dayButton("2025-06-10")).toBeDisabled()
    // 'weekends' preset entry
    expect(dayButton("2025-06-01")).toBeDisabled()
    expect(dayButton("2025-06-07")).toBeDisabled()
    // Other weekday still enabled.
    expect(dayButton("2025-06-03")).not.toBeDisabled()
  })

  it("clicking an enabled day fires onSelect with that date", async () => {
    const onSelect = vi.fn()
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} onSelect={onSelect} />)
    const target = dayButton("2025-06-12")
    expect(target).not.toBeNull()
    if (target) await userEvent.click(target)
    expect(onSelect).toHaveBeenCalled()
    const arg = onSelect.mock.calls.at(-1)?.[0] as Date | undefined
    expect(arg).toBeInstanceOf(Date)
    expect(arg?.getDate()).toBe(12)
    expect(arg?.getMonth()).toBe(5)
  })

  it("memoized components are reused across re-renders", () => {
    // Render twice; the inner DayPicker should accept identical `components`
    // references (smoke test for the memoization path).
    const { rerender } = render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    rerender(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    expect(screen.getByRole("grid")).toBeInTheDocument()
  })

  it("forwards the ref to the root element via the Root component", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} ref={ref} />)
    expect(ref.current).not.toBeNull()
    expect(ref.current?.tagName.toLowerCase()).toBe("div")
  })

  it("renders next/previous month navigation buttons (Chevron)", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    // react-day-picker labels navigation buttons via aria-label
    const nav = screen.getAllByRole("button", { name: /(previous|next|próx|anterior)/i })
    expect(nav.length).toBeGreaterThanOrEqual(2)
  })

  it("uses dropdown captionLayout — shows month/year selects", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} captionLayout="dropdown" />)
    // The dropdown layout renders <select> elements for month and year.
    const selects = document.querySelectorAll("select")
    expect(selects.length).toBeGreaterThanOrEqual(1)
  })

  it("arrow keys, Home, End, PageUp and PageDown move the focus between days", async () => {
    const user = userEvent.setup()
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    dayButton("2025-06-10")?.focus()
    expect(dayButton("2025-06-10")).toHaveFocus()

    await user.keyboard("{ArrowRight}")
    expect(dayButton("2025-06-11")).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(dayButton("2025-06-18")).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(dayButton("2025-06-17")).toHaveFocus()
    await user.keyboard("{ArrowUp}")
    expect(dayButton("2025-06-10")).toHaveFocus()
    // Weeks start on Sunday (ptBR in react-day-picker).
    await user.keyboard("{Home}")
    expect(dayButton("2025-06-08")).toHaveFocus()
    await user.keyboard("{End}")
    expect(dayButton("2025-06-14")).toHaveFocus()

    // A new month comes in and the focus goes with it, never to <body>.
    await user.keyboard("{PageDown}")
    expect(dayButton("2025-07-14")).toHaveFocus()
    await user.keyboard("{PageUp}")
    expect(dayButton("2025-06-14")).toHaveFocus()
    expect(document.activeElement).not.toBe(document.body)
  })

  it("names the navigation and the days in Portuguese", () => {
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} selected={new Date(2025, 5, 10)} />)
    expect(screen.getByRole("button", { name: "Ir para o mês anterior" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Ir para o próximo mês" })).toBeInTheDocument()
    expect(screen.getByRole("navigation", { name: "Barra de navegação" })).toBeInTheDocument()
    expect(dayButton("2025-06-10")).toHaveAccessibleName(
      /^terça-feira, 10 de junho de 2025, selecionado$/,
    )
    expect(document.body.textContent).not.toMatch(/Go to|selected|Today/)
  })

  it("announces the month when it changes (polite live region)", async () => {
    const user = userEvent.setup()
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    const status = screen.getByRole("status")
    expect(status).toHaveAttribute("aria-live", "polite")
    expect(status).toHaveTextContent("junho 2025")
    await user.click(screen.getByRole("button", { name: "Ir para o próximo mês" }))
    expect(screen.getByRole("status")).toHaveTextContent("julho 2025")
    // The caption is still the button that opens the quick navigation.
    expect(screen.getByRole("button", { name: /julho 2025/ })).toBeInTheDocument()
  })

  it("lets clicks pass through the nav overlay to the caption beneath it", () => {
    // The nav is absolutely positioned full-width over the caption row. jsdom
    // can't reproduce real hit-testing, so guard the fix structurally: the nav
    // container must not capture pointer events (its empty middle would swallow
    // clicks meant for the interactive caption), while the prev/next buttons
    // must keep them.
    render(<Calendar mode="single" defaultMonth={FIXED_MONTH} />)
    const nav = document.querySelector('[class*="rdp-nav"]')
    expect(nav?.className).toContain("pointer-events-none")
    for (const btn of screen.getAllByRole("button", {
      name: /(previous|next|próx|anterior)/i,
    })) {
      expect(btn.className).toContain("pointer-events-auto")
    }
  })
})

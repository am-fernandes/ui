import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { ScheduleContext, type ScheduleContextValue, ScheduleEventButton } from "./schedule-event"

const visita = {
  id: "a",
  title: "Visita",
  start: new Date(2026, 10, 18, 9),
  end: new Date(2026, 10, 18, 10),
}

const vencimento = {
  id: "b",
  title: "Vencimento da garantia (aviso)",
  start: new Date(2026, 10, 18),
  end: new Date(2026, 10, 18),
  allDay: true,
}

const baseContext: ScheduleContextValue = {
  allDayLabel: "Dia inteiro",
  now: new Date(0),
  newEventLabel: (day) => `Novo evento em ${day}`,
  locale: "pt-BR",
}

function withContext(ui: React.ReactNode, value: Partial<ScheduleContextValue> = {}) {
  return render(
    <ScheduleContext.Provider value={{ ...baseContext, ...value }}>{ui}</ScheduleContext.Provider>,
  )
}

/** Makes the title span report that its text is wider than the room it has. */
function cutTitle(title: HTMLElement, cut = true) {
  Object.defineProperty(title, "scrollWidth", { configurable: true, value: cut ? 240 : 80 })
  Object.defineProperty(title, "clientWidth", { configurable: true, value: 80 })
}

function titleOf(container: HTMLElement, title: string) {
  const span = [...container.querySelectorAll('[data-slot="schedule-event"] span')].find(
    (node) => node.textContent === title,
  )
  if (!(span instanceof HTMLElement)) throw new Error(`no title "${title}"`)
  return span
}

describe("ScheduleEventButton", () => {
  it("works outside a Schedule with the default context, and a row falls back to the event's day", () => {
    const { container } = render(<ScheduleEventButton variant="row" event={visita} />)
    // The default context has no click handler: plain content with its full name.
    const event = container.querySelector('[data-slot="schedule-event"]') as HTMLElement
    expect(event.tagName).toBe("DIV")
    expect(event).toHaveTextContent("09:00 – 10:00")
    expect(screen.getByText("09:00 – 10:00 Visita, quarta-feira, 18 de novembro")).toHaveClass(
      "sr-only",
    )
  })

  describe("a title cut by the ellipsis", () => {
    it.each(["chip", "bar", "block", "row"] as const)(
      "shows whole in the library Tooltip on hover (%s), never in a native title",
      async (variant) => {
        const { container } = render(<ScheduleEventButton variant={variant} event={vencimento} />)
        const title = titleOf(container, vencimento.title)
        cutTitle(title)
        const event = container.querySelector('[data-slot="schedule-event"]') as HTMLElement
        await userEvent.hover(event)
        expect(await screen.findByRole("tooltip")).toHaveTextContent(vencimento.title)
        expect(event).not.toHaveAttribute("title")
      },
    )

    it("opens nothing when the title fits", async () => {
      const { container } = render(<ScheduleEventButton variant="bar" event={vencimento} />)
      cutTitle(titleOf(container, vencimento.title), false)
      await userEvent.hover(container.querySelector('[data-slot="schedule-event"]') as HTMLElement)
      await new Promise((resolve) => setTimeout(resolve, 300))
      expect(screen.queryByRole("tooltip")).toBeNull()
    })

    it("shows on keyboard focus of a clickable event, which still reports the click", async () => {
      const onEventClick = vi.fn()
      const { container } = withContext(<ScheduleEventButton variant="chip" event={vencimento} />, {
        onEventClick,
      })
      cutTitle(titleOf(container, vencimento.title))
      await userEvent.tab()
      const button = screen.getByRole("button", { name: /Vencimento da garantia \(aviso\)/ })
      expect(button).toHaveFocus()
      expect(await screen.findByRole("tooltip")).toHaveTextContent(vencimento.title)
      await userEvent.keyboard("{Enter}")
      expect(onEventClick).toHaveBeenCalledWith(vencimento)
    })

    it("keeps the details popover of an event that opens one", async () => {
      const { container } = withContext(<ScheduleEventButton variant="bar" event={vencimento} />, {
        renderEventDetails: (event) => `Detalhes de ${event.title}`,
      })
      cutTitle(titleOf(container, vencimento.title))
      const button = screen.getByRole("button", { name: /Vencimento da garantia \(aviso\)/ })
      await userEvent.hover(button)
      expect(await screen.findByRole("tooltip")).toHaveTextContent(vencimento.title)
      await userEvent.click(button)
      expect(button).toHaveAttribute("aria-expanded", "true")
      expect(await screen.findByRole("dialog")).toHaveTextContent(
        "Detalhes de Vencimento da garantia (aviso)",
      )
      await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    })
  })
})

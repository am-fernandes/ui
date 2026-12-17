import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { KpiCard } from "./kpi-card"

describe("KpiCard", () => {
  it("names the indicator as a heading, shows the number, the trend in words and the note", () => {
    render(
      <KpiCard
        label="Vendas do mês"
        value="R$ 120.000,00"
        description="+12% sobre março"
        headingLevel={2}
        trend={{ data: [80, 100, 120], label: "Vendas de 3 meses, de 80 para 120 mil" }}
      />,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Vendas do mês" })).toBeInTheDocument()
    expect(screen.getByText("R$ 120.000,00")).toHaveClass("tabular-nums")
    expect(
      screen.getByRole("img", { name: "Vendas de 3 meses, de 80 para 120 mil" }),
    ).toBeInTheDocument()
    expect(screen.getByText("+12% sobre março")).toBeInTheDocument()
  })

  it("keeps the value and the trend on the same row, letting the sparkline shrink", () => {
    const { container } = render(
      <KpiCard
        label="Vendas do mês"
        value="R$ 1,2 mi"
        trend={{ data: [8, 9, 11, 12], label: "Vendas: 8, 9, 11, 12" }}
      />,
    )
    const row = container.querySelector('[data-slot="kpi-card-value"]')?.parentElement
    expect(row).not.toHaveClass("flex-wrap")
    const trend = container.querySelector('[data-slot="kpi-card-trend"]')
    expect(trend).toHaveClass("min-w-0", "flex-1", "justify-end")
    const spark = screen.getByRole("img", { name: "Vendas: 8, 9, 11, 12" })
    expect(spark).toHaveClass("min-w-0", "max-w-full", "h-auto")
    expect(spark).not.toHaveClass("shrink-0")
  })

  it("loading shows the card's skeleton in place of the number", () => {
    const { container } = render(<KpiCard label="Leads" value="320" loading />)
    expect(container.querySelector('[data-slot="card"]')).toHaveAttribute("aria-busy", "true")
    expect(screen.queryByText("320")).not.toBeInTheDocument()
  })

  // The card's three generic lines are taller than a number (and a note):
  // the row of KPIs shrank when the numbers came in.
  it("loading draws the number's line, and the note's line with a description", () => {
    const { container, rerender } = render(<KpiCard label="Leads" value="" loading />)
    const group = container.querySelector('[data-slot="skeleton-group"]') as HTMLElement
    expect(group.querySelector('[data-lines="3"]')).toBeNull()
    expect(group.querySelectorAll('[data-slot="skeleton-text"]')).toHaveLength(1)
    rerender(<KpiCard label="Leads" value="" description="+12% sobre março" loading />)
    expect(container.querySelectorAll('[data-slot="skeleton-text"]')).toHaveLength(2)
    // One status for the card, as any Card.
    expect(screen.getAllByRole("status")).toHaveLength(1)
  })
})

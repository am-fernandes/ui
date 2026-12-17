import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Sparkline } from "./sparkline"

describe("Sparkline", () => {
  it("is an image named by its label, at the size of the closed scale", () => {
    const { rerender } = render(<Sparkline data={[14, 18, 22]} label="Vendas de 14 para 22" />)
    const spark = screen.getByRole("img", { name: "Vendas de 14 para 22" })
    expect(spark).toHaveAttribute("width", "96")
    expect(spark).toHaveAttribute("height", "28")
    rerender(<Sparkline data={[14, 18, 22]} label="Vendas de 14 para 22" size="sm" />)
    expect(spark).toHaveAttribute("width", "64")
    expect(spark).toHaveAttribute("height", "20")
  })

  it("draws the line in the de-emphasis colour and the latest point in the accent", () => {
    const { container } = render(<Sparkline data={[1, 3, 2, 5]} label="Tendência" />)
    expect(container.querySelector('[data-slot="sparkline-line"]')).toHaveClass(
      "stroke-muted-foreground",
    )
    const end = container.querySelector('[data-slot="sparkline-end"]') as SVGCircleElement
    expect(end).toHaveClass("fill-chart-1")
    expect(end).toHaveAttribute("r", "4")
    // The latest point is the highest here: at the top padding.
    expect(Number(end.getAttribute("cy"))).toBe(6)
    expect(Number(end.getAttribute("cx"))).toBe(90)
  })

  it("puts a flat series in the middle", () => {
    const { container } = render(<Sparkline data={[5, 5, 5]} label="Estável" />)
    expect(container.querySelector('[data-slot="sparkline-end"]')).toHaveAttribute("cy", "14")
  })

  it("breaks the line at a missing value and marks the last value there is", () => {
    const { container } = render(
      <Sparkline data={[1, 2, Number.NaN, 4, 5, Number.NaN]} label="Com falhas" />,
    )
    expect(container.querySelectorAll('[data-slot="sparkline-line"]')).toHaveLength(2)
    const end = container.querySelector('[data-slot="sparkline-end"]') as SVGCircleElement
    expect(Number(end.getAttribute("cx"))).toBeCloseTo(6 + (4 * 84) / 5)
  })

  it("has no axes, ticks or tooltip", () => {
    const { container } = render(<Sparkline data={[1, 2, 3]} label="Tendência" />)
    expect(container.querySelector("text")).toBeNull()
    expect(container.querySelector("[tabindex]")).toBeNull()
  })

  it("keeps its size in a row: only a component that allows it lets it shrink", () => {
    render(<Sparkline data={[1, 2, 3]} label="Tendência" />)
    const svg = screen.getByRole("img", { name: "Tendência" })
    expect(svg).toHaveClass("shrink-0")
    expect(svg).not.toHaveClass("min-w-0")
  })
})

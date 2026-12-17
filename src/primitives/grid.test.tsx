import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Grid } from "./grid"

describe("Grid", () => {
  it("wraps by its own width: 1 → 2 → 4 for KPIs, with the md space", () => {
    const { container } = render(
      <Grid columns={4} as="section" aria-label="Indicadores">
        <p>a</p>
      </Grid>,
    )
    const section = screen.getByRole("region", { name: "Indicadores" })
    expect(section).toHaveClass("@container")
    const cells = container.querySelector('[data-slot="grid-cells"]') as HTMLElement
    expect(cells).toHaveClass("grid", "grid-cols-1", "gap-4", "@lg:grid-cols-2", "@4xl:grid-cols-4")
  })

  it("defaults to 2 columns for wide blocks, from 672px of its own width", () => {
    const { container } = render(
      <Grid gap="lg">
        <p>a</p>
      </Grid>,
    )
    const cells = container.querySelector('[data-slot="grid-cells"]') as HTMLElement
    expect(cells).toHaveClass("@2xl:grid-cols-2", "gap-6")
    expect(cells).not.toHaveClass("@lg:grid-cols-2")
  })

  it("drops className and style", () => {
    const props = { className: "grid-cols-7", style: { gap: 1 } } as Record<string, unknown>
    const { container } = render(
      <Grid {...props}>
        <p>a</p>
      </Grid>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).not.toHaveClass("grid-cols-7")
    expect(root).not.toHaveAttribute("style")
  })
})

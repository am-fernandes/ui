import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Inline } from "./inline"
import { Stack } from "./stack"

describe("Stack", () => {
  it("stacks with the md space and stretches by default", () => {
    const { container } = render(
      <Stack>
        <p>Um</p>
        <p>Dois</p>
      </Stack>,
    )
    const stack = container.firstElementChild as HTMLElement
    expect(stack).toHaveAttribute("data-slot", "stack")
    expect(stack).toHaveClass("flex", "flex-col", "gap-4", "items-stretch")
  })

  it("takes the closed scale and a section with a name", () => {
    render(
      <Stack gap="lg" align="start" as="section" aria-label="Resumo">
        <p>Um</p>
      </Stack>,
    )
    const section = screen.getByRole("region", { name: "Resumo" })
    expect(section.tagName).toBe("SECTION")
    expect(section).toHaveClass("gap-6", "items-start")
  })

  it("drops className and style", () => {
    const props = { className: "space-y-9", style: { gap: 3 } } as Record<string, unknown>
    const { container } = render(
      <Stack {...props}>
        <p>Um</p>
      </Stack>,
    )
    const stack = container.firstElementChild as HTMLElement
    expect(stack).not.toHaveClass("space-y-9")
    expect(stack).not.toHaveAttribute("style")
  })
})

describe("Inline", () => {
  it("wraps, with the sm space, centred across by default", () => {
    const { container } = render(
      <Inline>
        <span>a</span>
        <span>b</span>
      </Inline>,
    )
    const row = container.firstElementChild as HTMLElement
    expect(row).toHaveAttribute("data-slot", "inline")
    expect(row).toHaveClass("flex", "flex-wrap", "gap-2", "justify-start", "items-center")
  })

  it("aligns field boxes at the bottom in a row of filters", () => {
    render(
      <Inline as="section" aria-label="Filtros" gap="md" align="between" alignY="end">
        <span>a</span>
      </Inline>,
    )
    expect(screen.getByRole("region", { name: "Filtros" })).toHaveClass(
      "gap-4",
      "justify-between",
      "items-end",
    )
  })
})

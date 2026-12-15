import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Card } from "./card"

describe("Card", () => {
  it("renders title + description + children + footer", () => {
    render(
      <Card title="T" description="D" footer={<button type="button">F</button>}>
        body
      </Card>,
    )
    expect(screen.getByText("T")).toBeInTheDocument()
    expect(screen.getByText("D")).toBeInTheDocument()
    expect(screen.getByText("body")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "F" })).toBeInTheDocument()
  })

  it("renders the title as a heading (h3)", () => {
    render(<Card title="Heading text">body</Card>)
    const heading = screen.getByRole("heading", { level: 3 })
    expect(heading).toHaveTextContent("Heading text")
  })

  it("renders headerAction in the header right slot", () => {
    render(
      <Card
        title="T"
        headerAction={
          <button type="button" data-testid="act">
            act
          </button>
        }
      >
        body
      </Card>,
    )
    expect(screen.getByTestId("act")).toBeInTheDocument()
  })

  it("renders the header even when only headerAction is provided", () => {
    const { container } = render(
      <Card headerAction={<span data-testid="ph">only-action</span>}>body</Card>,
    )
    expect(screen.getByTestId("ph")).toBeInTheDocument()
    expect(container.querySelector('[data-slot="card-header"]')).toBeTruthy()
  })

  it("omits the header entirely when no title/description/headerAction is provided", () => {
    const { container } = render(<Card>only body</Card>)
    expect(container.querySelector('[data-slot="card-header"]')).toBeNull()
  })

  it("renders as plain container when no header/footer", () => {
    render(<Card>only body</Card>)
    expect(screen.getByText("only body")).toBeInTheDocument()
  })

  it("omits the footer slot when no `footer` is provided", () => {
    const { container } = render(<Card title="T">body</Card>)
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull()
  })

  it("renders the footer slot when `footer` is provided", () => {
    const { container } = render(
      <Card footer={<span data-testid="ft">footer-content</span>}>body</Card>,
    )
    expect(container.querySelector('[data-slot="card-footer"]')).toBeTruthy()
    expect(screen.getByTestId("ft")).toBeInTheDocument()
  })

  it("forwards arbitrary HTMLDivAttributes (id, role, data-*)", () => {
    const { container } = render(
      // biome-ignore lint/a11y/useSemanticElements: testing arbitrary prop forwarding
      <Card id="my-card" role="region" data-foo="bar">
        body
      </Card>,
    )
    const card = container.querySelector('[data-slot="card"]') as HTMLElement
    expect(card.id).toBe("my-card")
    expect(card.getAttribute("role")).toBe("region")
    expect(card.getAttribute("data-foo")).toBe("bar")
  })

  it("forwards ref", () => {
    let captured: HTMLDivElement | null = null
    render(
      <Card
        ref={(el) => {
          captured = el
        }}
      >
        x
      </Card>,
    )
    expect(captured).toBeInstanceOf(HTMLDivElement)
  })

  it("pads the content by default, less when compact, and not at all with padding none", () => {
    const { rerender } = render(<Card title="Leads">conteúdo</Card>)
    const content = () => screen.getByText("conteúdo")
    expect(content()).toHaveClass("p-6", "pt-4")
    rerender(
      <Card title="Leads" padding="compact">
        conteúdo
      </Card>,
    )
    expect(content()).toHaveClass("p-4", "pt-3")
    rerender(
      <Card title="Leads" padding="none">
        conteúdo
      </Card>,
    )
    expect(content().className).toBe("")
    expect(content()).toHaveAttribute("data-padding", "none")
  })

  // `padding="none"` is for content with its own edges (a table, a list): the
  // skeleton lines have none, and touched the card's border.
  it("keeps the default room around the loading skeleton with padding none", () => {
    const { container, rerender } = render(
      <Card title="Contratos" padding="none" loading>
        conteúdo
      </Card>,
    )
    const content = () => container.querySelector('[data-slot="card-content"]') as HTMLElement
    expect(content()).toHaveClass("px-6", "pb-6")
    rerender(
      <Card padding="none" loading>
        conteúdo
      </Card>,
    )
    expect(content()).toHaveClass("p-6")
    rerender(
      <Card title="Contratos" padding="none">
        conteúdo
      </Card>,
    )
    expect(content().className).toBe("")
  })

  it("titles with an h3 by default and with the heading level given", () => {
    const { rerender } = render(<Card title="Receita do mês">x</Card>)
    expect(screen.getByRole("heading", { level: 3, name: "Receita do mês" })).toBeInTheDocument()
    rerender(
      <Card title="Receita do mês" headingLevel={2}>
        x
      </Card>,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Receita do mês" })).toBeInTheDocument()
  })
})

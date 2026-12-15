import { render, screen } from "@testing-library/react"
import { Check } from "lucide-react"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { LinkProvider } from "@/lib/render-link"
import { Badge } from "./badge"

describe("Badge", () => {
  it("loading keeps the app's attributes and the shape of the dot badge", () => {
    render(
      <Badge loading dot data-testid="status">
        Ativo
      </Badge>,
    )
    expect(screen.getByTestId("status")).toHaveClass("px-0")
  })

  it("loading reserves the width of the icon", () => {
    const { container } = render(
      <Badge loading icon={Check}>
        Ativo
      </Badge>,
    )
    expect(container.querySelector("svg")).toBeInTheDocument()
  })

  it("renders default variant", () => {
    render(<Badge>Default</Badge>)
    const badge = screen.getByText("Default")
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveClass("bg-primary")
  })

  it("renders secondary variant", () => {
    render(<Badge variant="secondary">Secondary</Badge>)
    expect(screen.getByText("Secondary")).toHaveClass("bg-secondary")
  })

  it("renders destructive variant", () => {
    render(<Badge variant="destructive">Destructive</Badge>)
    expect(screen.getByText("Destructive")).toHaveClass("bg-destructive")
  })

  it("renders info variant", () => {
    render(<Badge variant="info">Info</Badge>)
    expect(screen.getByText("Info")).toHaveClass("bg-info")
    expect(screen.getByText("Info")).toHaveClass("text-info-foreground")
  })

  it("renders success variant", () => {
    render(<Badge variant="success">Success</Badge>)
    expect(screen.getByText("Success")).toHaveClass("bg-success")
    expect(screen.getByText("Success")).toHaveClass("text-success-foreground")
  })

  it("renders warning variant", () => {
    render(<Badge variant="warning">Warning</Badge>)
    expect(screen.getByText("Warning")).toHaveClass("bg-warning")
    expect(screen.getByText("Warning")).toHaveClass("text-warning-foreground")
  })

  it("renders outline variant", () => {
    render(<Badge variant="outline">Outline</Badge>)
    expect(screen.getByText("Outline")).toHaveClass("border")
  })

  it("dot: paints only the dot in the variant colour and inherits the text colour", () => {
    render(
      <Badge variant="success" dot>
        Aprovado
      </Badge>,
    )
    const badge = screen.getByText("Aprovado")
    expect(badge).toHaveAttribute("data-dot", "true")
    expect(badge).toHaveClass("before:bg-success", "bg-transparent", "text-inherit")
    expect(badge).not.toHaveClass("bg-success")
    expect(badge).not.toHaveClass("text-success-foreground")
  })

  // A surface the colour of `secondary` (the Tabs track) finds it by this.
  it("says its variant in data-variant, as a span and as a link", () => {
    render(
      <>
        <Badge variant="secondary">Rascunho</Badge>
        <Badge href="/tag">Tag</Badge>
      </>,
    )
    expect(screen.getByText("Rascunho")).toHaveAttribute("data-variant", "secondary")
    expect(screen.getByRole("link", { name: "Tag" })).toHaveAttribute("data-variant", "default")
  })

  it("dot: the default variant uses the primary", () => {
    render(<Badge dot>Ativo</Badge>)
    expect(screen.getByText("Ativo")).toHaveClass("before:bg-primary")
  })

  it("renders as a link when href is provided and supports renderLink", () => {
    render(
      <LinkProvider
        renderLink={({ href, ...props }) => <a data-router="" href={href} {...props} />}
      >
        <Badge href="/tag" target="_blank">
          Tag
        </Badge>
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "Tag" })
    expect(link.tagName).toBe("A")
    expect(link).toHaveAttribute("href", "/tag")
    expect(link).toHaveAttribute("data-slot", "badge")
    expect(link).toHaveAttribute("data-router")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(link).toHaveClass("bg-primary")
  })

  it("blocks unsafe href protocols and renders as a span", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Badge href="javascript:alert(1)">Evil</Badge>)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(screen.getByText("Evil").tagName).toBe("SPAN")
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Badge]"))
    warn.mockRestore()
  })

  it("renders counter shape as a 20px pill", () => {
    render(
      <Badge variant="destructive" shape="counter">
        99+
      </Badge>,
    )
    const badge = screen.getByText("99+")
    expect(badge).toHaveAttribute("data-shape", "counter")
    expect(badge).toHaveClass("h-5", "min-w-5", "rounded-full", "px-1")
  })

  // A <div> inside a <p> (a badge in a sentence) is invalid HTML: React
  // reports it and the server markup does not hydrate.
  it("icon: drawn before the label at 12px, hidden from screen readers", () => {
    const Check = (props: { className?: string }) => <svg data-testid="icon" {...props} />
    const { rerender } = render(<Badge icon={Check}>Aprovado</Badge>)
    const icon = screen.getByTestId("icon")
    expect(icon).toHaveClass("size-3")
    expect(icon).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("Aprovado")).toContainElement(icon)
    rerender(
      <Badge icon={Check} dot>
        Aprovado
      </Badge>,
    )
    expect(screen.queryByTestId("icon")).not.toBeInTheDocument()
    rerender(
      <Badge icon={Check} shape="counter">
        3
      </Badge>,
    )
    expect(screen.queryByTestId("icon")).not.toBeInTheDocument()
  })

  it("is a <span>, so it can sit inside a paragraph", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    const ref = React.createRef<HTMLSpanElement>()
    render(
      <p>
        Proposta{" "}
        <Badge ref={ref} variant="success">
          Aprovada
        </Badge>{" "}
        ontem.
      </p>,
    )
    expect(screen.getByText("Aprovada").tagName).toBe("SPAN")
    expect(ref.current).toBe(screen.getByText("Aprovada"))
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })
})

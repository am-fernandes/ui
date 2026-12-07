import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Typography } from "./typography"

describe("Typography", () => {
  it("renders heading as h1 with heading class", () => {
    render(<Typography variant="heading">Hello</Typography>)
    const el = screen.getByText("Hello")
    expect(el.tagName).toBe("H1")
    expect(el).toHaveClass("text-3xl")
  })

  it("renders title as h2", () => {
    render(<Typography variant="title">Title</Typography>)
    const el = screen.getByText("Title")
    expect(el.tagName).toBe("H2")
    expect(el).toHaveClass("text-2xl")
  })

  it("renders subtitle as h3", () => {
    render(<Typography variant="subtitle">Sub</Typography>)
    const el = screen.getByText("Sub")
    expect(el.tagName).toBe("H3")
    expect(el).toHaveClass("text-xl")
  })

  it("renders lead as p", () => {
    render(<Typography variant="lead">Lead</Typography>)
    const el = screen.getByText("Lead")
    expect(el.tagName).toBe("P")
    expect(el).toHaveClass("text-base")
  })

  it("renders body as p by default", () => {
    render(<Typography variant="body">Body</Typography>)
    const el = screen.getByText("Body")
    expect(el.tagName).toBe("P")
    expect(el).toHaveClass("text-sm")
  })

  it("renders caption as span", () => {
    render(<Typography variant="caption">Caption</Typography>)
    const el = screen.getByText("Caption")
    expect(el.tagName).toBe("SPAN")
    expect(el).toHaveClass("text-xs")
  })

  it("falls back to body variant (and <p>) when variant is omitted", () => {
    render(<Typography>Default</Typography>)
    const el = screen.getByText("Default")
    expect(el.tagName).toBe("P")
    expect(el).toHaveClass("text-sm", "leading-6")
  })

  it("respects `as` override", () => {
    render(
      <Typography variant="heading" as="h3">
        Custom
      </Typography>,
    )
    const el = screen.getByText("Custom")
    expect(el.tagName).toBe("H3")
    expect(el).toHaveClass("text-3xl")
  })

  it("respects `as` override on a non-heading element", () => {
    render(
      <Typography variant="body" as="blockquote">
        Quote
      </Typography>,
    )
    const el = screen.getByText("Quote")
    expect(el.tagName).toBe("BLOCKQUOTE")
    expect(el).toHaveClass("text-sm")
  })

  it("respects `as` override to span/small/label/div", () => {
    const { rerender } = render(
      <Typography variant="caption" as="small">
        sm
      </Typography>,
    )
    expect(screen.getByText("sm").tagName).toBe("SMALL")
    rerender(
      <Typography variant="caption" as="label">
        lbl
      </Typography>,
    )
    expect(screen.getByText("lbl").tagName).toBe("LABEL")
    rerender(
      <Typography variant="caption" as="div">
        dv
      </Typography>,
    )
    expect(screen.getByText("dv").tagName).toBe("DIV")
  })

  it("paints tone and align without a className", () => {
    render(
      <Typography variant="body" tone="muted" align="center">
        Secundário
      </Typography>,
    )
    const el = screen.getByText("Secundário")
    expect(el).toHaveClass("text-sm", "text-muted-foreground", "text-center")
    expect(el).toHaveAttribute("data-tone", "muted")
    expect(el).toHaveAttribute("data-align", "center")
  })

  it("uses the destructive tone", () => {
    render(<Typography tone="destructive">Falhou</Typography>)
    expect(screen.getByText("Falhou")).toHaveClass("text-destructive-text")
  })

  it("forwards arbitrary HTML attributes (id, data-*)", () => {
    render(
      <Typography variant="body" id="my-id" data-testid="t1">
        Attrs
      </Typography>,
    )
    const el = screen.getByTestId("t1")
    expect(el).toHaveAttribute("id", "my-id")
  })

  it("marks its element with data-slot", () => {
    render(<Typography variant="title">Propostas</Typography>)
    expect(screen.getByText("Propostas")).toHaveAttribute("data-slot", "typography")
  })

  // On a filled surface (a status fill, the primary colour, a selected row)
  // text-foreground forced dark text instead of the surface's -foreground.
  // The colour itself is measured in tests/e2e/primitives.spec.ts.
  it("inherits the text colour around it, except the caption", () => {
    render(
      <>
        <Typography variant="body">Corpo</Typography>
        <Typography variant="caption">Legenda</Typography>
      </>,
    )
    expect(screen.getByText("Corpo").className).not.toMatch(/(^|\s)text-foreground(\s|$)/)
    expect(screen.getByText("Legenda")).toHaveClass("text-muted-foreground")
  })
})

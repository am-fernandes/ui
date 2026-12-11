import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Card } from "../data/card"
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

  it("renders section as h3, the size of a Card or Dialog title", () => {
    render(<Typography variant="section">Seção</Typography>)
    const el = screen.getByText("Seção")
    expect(el.tagName).toBe("H3")
    expect(el).toHaveClass("text-lg", "font-semibold")
  })

  it("is the same scale the library's own panel titles use", () => {
    render(
      <>
        <Typography variant="section">Painel do app</Typography>
        <Card title="Painel da lib">x</Card>
      </>,
    )
    expect(screen.getByText("Painel do app").className).toBe(
      screen.getByText("Painel da lib").className,
    )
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

  it("as a label, names its control with htmlFor; elsewhere htmlFor is dropped", () => {
    const { rerender } = render(
      <>
        <Typography as="label" htmlFor="cidade">
          Cidade
        </Typography>
        <input id="cidade" />
      </>,
    )
    expect(screen.getByRole("textbox", { name: "Cidade" })).toBeInTheDocument()
    rerender(
      <Typography as="span" htmlFor="cidade">
        Cidade
      </Typography>,
    )
    expect(screen.getByText("Cidade")).not.toHaveAttribute("for")
  })

  it("paints tone, align, weight, tabular and truncate without a className", () => {
    render(
      <Typography variant="body" tone="muted" align="center" weight="medium" tabular truncate>
        Secundário
      </Typography>,
    )
    const el = screen.getByText("Secundário")
    expect(el).toHaveClass(
      "text-sm",
      "text-muted-foreground",
      "text-center",
      "font-medium",
      "tabular-nums",
      "min-w-0",
      "truncate",
    )
    expect(el).toHaveAttribute("data-tone", "muted")
    expect(el).toHaveAttribute("data-align", "center")
  })

  it("sets an ID or a code in Geist Mono with `mono`", () => {
    render(
      <Typography as="span" variant="caption" mono>
        CT-2026-0042
      </Typography>,
    )
    expect(screen.getByText("CT-2026-0042")).toHaveClass("font-mono")
  })

  it("gives an inline caption a box when it needs truncation or alignment", () => {
    render(
      <Typography variant="caption" align="center" truncate>
        Legenda longa
      </Typography>,
    )
    const el = screen.getByText("Legenda longa")
    expect(el.tagName).toBe("SPAN")
    expect(el).toHaveClass("inline-block", "w-full", "max-w-full", "truncate", "text-center")
  })

  it("uses inherit tone to override caption muted colour and destructive for errors", () => {
    const { rerender } = render(
      <Typography variant="caption" tone="inherit">
        Herdado
      </Typography>,
    )
    expect(screen.getByText("Herdado")).toHaveClass("text-inherit")
    expect(screen.getByText("Herdado")).not.toHaveClass("text-muted-foreground")

    rerender(<Typography tone="destructive">Falhou</Typography>)
    expect(screen.getByText("Falhou")).toHaveClass("text-destructive-text")
  })

  it("drops className and style smuggled at runtime without wiping variant classes", () => {
    const smuggled = { className: "bg-pink-500", style: { color: "red" } }
    render(
      <Typography variant="title" {...(smuggled as Record<string, unknown>)}>
        Título
      </Typography>,
    )
    const el = screen.getByText("Título")
    expect(el).toHaveClass("text-2xl", "font-semibold")
    expect(el).not.toHaveClass("bg-pink-500")
    expect(el.getAttribute("style")).toBeNull()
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

  it("does not take raw HTML, editing or a CSS part from the app", () => {
    const smuggled = {
      dangerouslySetInnerHTML: { __html: "<img src=x data-testid='injetado'>" },
      contentEditable: true,
      popover: "auto",
      part: "titulo",
    } as Record<string, unknown>
    render(<Typography {...smuggled}>texto</Typography>)
    expect(screen.queryByTestId("injetado")).toBeNull()
    const el = screen.getByText("texto")
    expect(el).not.toHaveAttribute("contenteditable")
    expect(el).not.toHaveAttribute("popover")
    expect(el).not.toHaveAttribute("part")
  })

  it("truncate shows the whole text in the library Tooltip when it is cut", async () => {
    render(<Typography truncate>Residencial Bosque das Araucárias — Torre Norte</Typography>)
    const text = screen.getByText("Residencial Bosque das Araucárias — Torre Norte")
    Object.defineProperty(text, "scrollWidth", { configurable: true, value: 300 })
    Object.defineProperty(text, "clientWidth", { configurable: true, value: 120 })
    await userEvent.hover(text)
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Residencial Bosque das Araucárias — Torre Norte",
    )
  })

  it("truncate opens nothing when the text fits", async () => {
    render(<Typography truncate>Curto</Typography>)
    await userEvent.hover(screen.getByText("Curto"))
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.queryByRole("tooltip")).toBeNull()
  })
})

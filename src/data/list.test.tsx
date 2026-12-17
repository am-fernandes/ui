import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { LinkProvider, type RenderLink } from "@/lib/render-link"
import { FilterBar } from "../forms/filter-bar"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Card } from "./card"
import { List } from "./list"

const routerLink: RenderLink = ({ href, ...props }) => (
  <a data-router-link={href} href={href} {...props} />
)

describe("List", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("draws each record as a row: title, description and the value at the right", () => {
    render(
      <List
        aria-label="Contratos"
        items={[
          { id: "1", title: "Unidade 101", description: "Bloco A", meta: "R$ 300.000,00" },
          { id: "2", title: "Unidade 102" },
        ]}
      />,
    )
    const list = screen.getByRole("list", { name: "Contratos" })
    const rows = screen.getAllByRole("listitem")
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent("Unidade 101Bloco AR$ 300.000,00")
    expect(list.querySelector('[data-slot="list-item-meta"]')).toHaveClass("tabular-nums")
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("a row with href is a link through the router, and one with onSelect a button", () => {
    const onSelect = vi.fn()
    render(
      <LinkProvider renderLink={routerLink}>
        <List
          items={[
            { id: "1", title: "Ana Souza", href: "/clientes/1" },
            { id: "2", title: "Bruno Lima", onSelect },
          ]}
        />
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "Ana Souza" })
    expect(link).toHaveAttribute("data-router-link", "/clientes/1")
    expect(link).toHaveClass("state-layer", "focus-visible:focus-outline-inset")
    fireEvent.click(screen.getByRole("button", { name: "Bruno Lima" }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it("blocks an unsafe href: the row stays, without a link, and the console says why", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<List items={[{ id: "1", title: "Ana", href: "javascript:alert(1)" }]} />)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(screen.getByText("Ana")).toBeInTheDocument()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[List]"))
  })

  it("an empty href is no link and no warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<List items={[{ id: "1", title: "Ana", href: "" }]} />)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(warn).not.toHaveBeenCalled()
  })

  it("compact rows, and a list in a Card padding none loses its own box", () => {
    render(
      <Card title="Contratos" padding="none">
        <List density="compact" items={[{ id: "1", title: "Unidade 101" }]} />
      </Card>,
    )
    const list = screen.getByRole("list")
    expect(list).toHaveAttribute("data-density", "compact")
    expect(list.className).toContain("[[data-slot=card-content][data-padding=none]>&]:border-0")
    expect(list.querySelector('[data-slot="list-item-row"]')).toHaveClass("py-2")
  })

  // An empty <ul> still had its border: a stray 2px line on the page.
  it("draws nothing without items", () => {
    const { container } = render(<List items={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it("drops className and style", () => {
    const props = { className: "divide-red-500", style: { margin: 1 } } as Record<string, unknown>
    render(<List {...props} items={[{ id: "1", title: "A" }]} />)
    expect(screen.getByRole("list")).not.toHaveClass("divide-red-500")
    expect(screen.getByRole("list")).not.toHaveAttribute("style")
  })
})

describe("FilterBar", () => {
  it("is a named panel with the filters side by side, at the lib's width, boxes aligned", () => {
    render(
      <FilterBar aria-label="Filtros">
        <Input label="Buscar" size="sm" />
        <Button size="sm" variant="ghost">
          Limpar
        </Button>
      </FilterBar>,
    )
    const bar = screen.getByRole("region", { name: "Filtros" })
    expect(bar).toHaveClass("@container", "bg-card", "border-border-strong")
    const fields = bar.querySelector('[data-slot="filter-bar-fields"]') as HTMLElement
    expect(fields).toHaveClass(
      "flex-col",
      "@lg:flex-row",
      "@lg:items-start",
      "@lg:[&>*]:w-56",
      "@lg:[&>[data-text-action]]:w-auto",
    )
    expect(fields).not.toHaveClass("@lg:[&>[data-text-action]]:mt-6")
    expect(screen.getByRole("textbox", { name: "Buscar" })).toBeInTheDocument()
  })

  it("drops className and style", () => {
    const props = { className: "p-9", style: { padding: 1 } } as Record<string, unknown>
    render(
      <FilterBar {...props} aria-label="Filtros">
        <Input label="Buscar" />
      </FilterBar>,
    )
    expect(screen.getByRole("region")).not.toHaveClass("p-9")
    expect(screen.getByRole("region")).not.toHaveAttribute("style")
  })
})

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"

describe("ButtonGroup", () => {
  it("is a named group that lays buttons in a row by default", () => {
    render(
      <ButtonGroup aria-label="Ações">
        <Button variant="outline">Cancelar</Button>
        <Button type="submit">Salvar</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Ações" })
    expect(group).toHaveAttribute("data-slot", "button-group")
    expect(group).toHaveAttribute("data-orientation", "auto")
    expect(group).toHaveAttribute("data-align", "start")
    expect(group).toHaveClass("flex", "w-full", "min-w-0", "flex-wrap", "gap-2", "justify-start")
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument()
  })

  it.each([
    ["start", "justify-start"],
    ["center", "justify-center"],
    ["end", "justify-end"],
    ["between", "justify-between"],
  ] as const)(
    "align=%s applies %s (spans the container, no justify-self wrapper)",
    (align, klass) => {
      render(
        <ButtonGroup align={align}>
          <Button>Ação</Button>
        </ButtonGroup>,
      )
      const group = screen.getByRole("group")
      expect(group).toHaveAttribute("data-align", align)
      expect(group).toHaveClass("w-full", klass)
    },
  )

  it("stacks vertically and spans the container height", () => {
    render(
      <ButtonGroup orientation="vertical" align="end" aria-label="Menu">
        <Button>Um</Button>
        <Button>Dois</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group", { name: "Menu" })
    expect(group).toHaveAttribute("data-orientation", "vertical")
    expect(group).toHaveClass("flex-col", "h-full", "min-h-0", "w-full", "justify-end")
  })

  it("hosts IconButton beside Button without wrappers", () => {
    render(
      <ButtonGroup align="between">
        <Button variant="outline">Voltar</Button>
        <IconButton icon={<span data-testid="icon" />} label="Mais" />
      </ButtonGroup>,
    )
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Mais" })).toBeInTheDocument()
    expect(screen.getByRole("group")).toHaveClass("justify-between")
  })

  it("width=fit hugs the actions, for a group nested inside align=between", () => {
    render(
      <ButtonGroup align="between">
        <Button>Voltar</Button>
        <ButtonGroup width="fit" align="end">
          <Button>Salvar</Button>
        </ButtonGroup>
      </ButtonGroup>,
    )
    const groups = screen.getAllByRole("group")
    expect(groups[1]).toHaveAttribute("data-width", "fit")
    expect(groups[1]).toHaveClass("w-fit", "max-w-full")
    expect(groups[1]).not.toHaveClass("w-full")
  })

  it("drops className and style smuggled at runtime", () => {
    render(
      // @ts-expect-error — escape hatches are stripped
      <ButtonGroup className="ml-auto" style={{ gap: 99 }} align="end">
        <Button>Ok</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole("group")
    expect(group).not.toHaveClass("ml-auto")
    expect(group).not.toHaveStyle({ gap: "99px" })
    expect(group).toHaveClass("justify-end")
  })

  it("passes the closed list of attributes and keeps its own role and slot", () => {
    render(
      <ButtonGroup
        id="acoes"
        data-testid="grupo"
        data-slot="outro"
        aria-describedby="dica"
        aria-label="Ações"
      >
        <Button>Salvar</Button>
      </ButtonGroup>,
    )
    const group = screen.getByTestId("grupo")
    expect(group).toHaveAttribute("id", "acoes")
    expect(group).toHaveAttribute("aria-describedby", "dica")
    expect(group).toHaveAttribute("role", "group")
    expect(group).toHaveAttribute("data-slot", "button-group")
    expect(screen.getByRole("group", { name: "Ações" })).toBe(group)
  })
})

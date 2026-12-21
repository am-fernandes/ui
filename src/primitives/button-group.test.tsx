import { readFileSync } from "node:fs"
import { render, screen } from "@testing-library/react"
import { MoreHorizontal } from "lucide-react"
import type * as React from "react"
import { describe, expect, it } from "vitest"

import { Dialog } from "../overlays/dialog"
import { DropdownMenu } from "../overlays/dropdown-menu"
import { Popover } from "../overlays/popover"
import { Tooltip } from "../overlays/tooltip"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"

/**
 * What the rule in tokens.css counts to turn an `auto` group into a column on
 * a phone: its `:has(…)`. jsdom cannot read the `:not(…)` after it (a group in
 * the AppShell's bar stays a row); the e2e checks the whole rule.
 */
const stacksOnPhone = (() => {
  const css = readFileSync("src/styles/tokens.css", "utf8")
  const selector = css.match(
    /(\[data-slot="button-group"\]\[data-orientation="auto"\]:has\([^{]*?\))\s*:not/,
  )?.[1]
  if (selector == null) throw new Error("no ButtonGroup phone rule in tokens.css")
  return selector.replace(/\s+/g, " ")
})()

const menuItems = [{ label: "Duplicar", onSelect: () => {} }]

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

  // A Button that opens an overlay takes the overlay's `data-slot`
  // (`dialog-trigger`, `dropdown-menu-trigger`…): it is still a text action.
  describe("on a phone, an auto group of text actions becomes a column", () => {
    const stacks = (children: React.ReactNode) => {
      render(<ButtonGroup aria-label="Ações">{children}</ButtonGroup>)
      return screen.getByRole("group", { name: "Ações" }).matches(stacksOnPhone)
    }

    it.each<[string, React.ReactNode]>([
      ["two Buttons", [<Button key="a">Cancelar</Button>, <Button key="b">Salvar</Button>]],
      [
        "a Button and a Dialog's trigger",
        [
          <Button key="a">Exportar</Button>,
          <Dialog key="b" title="Novo lead" trigger={<Button>Novo lead</Button>} />,
        ],
      ],
      [
        "a Button and a text trigger",
        [
          <Button key="a">Exportar</Button>,
          <Dialog key="b" title="Novo lead" trigger="Novo lead" />,
        ],
      ],
      [
        "a Button and a Popover's trigger",
        [
          <Button key="a">Exportar</Button>,
          <Popover key="b" trigger={<Button>Mais filtros</Button>}>
            Filtros
          </Popover>,
        ],
      ],
      [
        "a Button and a menu's trigger",
        [
          <Button key="a">Exportar</Button>,
          <DropdownMenu key="b" trigger={<Button>Mais ações</Button>} items={menuItems} />,
        ],
      ],
      [
        "a Button and a Button with a Tooltip",
        [
          <Button key="a">Exportar</Button>,
          <Tooltip key="b" content="Envia por e-mail">
            <Button>Enviar</Button>
          </Tooltip>,
        ],
      ],
      [
        "a Button and a disabled Button with a Tooltip",
        [
          <Button key="a">Devolver</Button>,
          <Tooltip key="b" content="Só o gestor aprova">
            <Button disabled>Aprovar</Button>
          </Tooltip>,
        ],
      ],
    ])("%s", (_, children) => {
      expect(stacks(children)).toBe(true)
    })

    it.each<[string, React.ReactNode]>([
      ["one Button", <Button key="a">Salvar</Button>],
      [
        "a row of IconButtons",
        [
          <IconButton key="a" icon={<MoreHorizontal />} label="Editar" />,
          <IconButton key="b" icon={<MoreHorizontal />} label="Excluir" />,
        ],
      ],
      [
        "a Button and an IconButton that opens a menu",
        [
          <Button key="a">Salvar</Button>,
          <DropdownMenu
            key="b"
            trigger={<IconButton icon={<MoreHorizontal />} label="Mais ações" />}
            items={menuItems}
          />,
        ],
      ],
      [
        "disabled IconButtons with a Tooltip",
        [
          <Tooltip key="a" content="Só o gestor pode editar">
            <IconButton icon={<MoreHorizontal />} label="Editar" tooltip={false} disabled />
          </Tooltip>,
          <Tooltip key="b" content="Só o gestor pode excluir">
            <IconButton icon={<MoreHorizontal />} label="Excluir" tooltip={false} disabled />
          </Tooltip>,
        ],
      ],
    ])("but not %s", (_, children) => {
      expect(stacks(children)).toBe(false)
    })

    it("a Button keeps the trigger's data-slot", () => {
      render(
        <ButtonGroup>
          <DropdownMenu trigger={<Button>Mais ações</Button>} items={menuItems} />
        </ButtonGroup>,
      )
      const button = screen.getByRole("button", { name: "Mais ações" })
      expect(button).toHaveAttribute("data-slot", "dropdown-menu-trigger")
      expect(button).toHaveAttribute("data-text-action", "")
    })
  })

  describe("sticky", () => {
    it("is a bar at the bottom of the scroll area from 640px up, on the page's surface", () => {
      render(
        <ButtonGroup sticky aria-label="Ações do formulário">
          <Button variant="outline">Cancelar</Button>
          <Button>Salvar</Button>
        </ButtonGroup>,
      )
      const group = screen.getByRole("group", { name: "Ações do formulário" })
      expect(group).toHaveAttribute("data-sticky", "")
      expect(group).toHaveClass("sm:sticky", "sm:bottom-0", "sm:z-[2]")
      // Opaque, with a divider: the fields scroll under it.
      expect(group).toHaveClass("border-t", "bg-background", "in-data-[slot=card]:bg-card", "py-3")
      // On a phone it stays at the end.
      expect(group).not.toHaveClass("sticky")
    })

    it("is off by default", () => {
      render(
        <ButtonGroup aria-label="Ações">
          <Button>Salvar</Button>
        </ButtonGroup>,
      )
      const group = screen.getByRole("group", { name: "Ações" })
      expect(group).not.toHaveAttribute("data-sticky")
      expect(group.className).not.toMatch(/sticky|border-t|bg-background/)
    })
  })
})

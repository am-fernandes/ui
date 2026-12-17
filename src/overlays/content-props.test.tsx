import { render, screen } from "@testing-library/react"
import * as React from "react"
import { beforeAll, describe, expect, it } from "vitest"

import { AlertDialog } from "./alert-dialog"
import { Dialog } from "./dialog"
import { DropdownMenu } from "./dropdown-menu"
import { Popover } from "./popover"
import { Sheet } from "./sheet"
import { Tooltip } from "./tooltip"
import { Tour } from "./tour"

beforeAll(() => {
  const proto = Element.prototype as unknown as Record<string, unknown>
  proto.hasPointerCapture ??= () => false
  proto.releasePointerCapture ??= () => {}
})

// What an app could slip into contentProps through `as any`: dropped.
const SMUGGLED = {
  style: { outline: "9px solid red" },
  contentEditable: true,
  part: "painel",
} as object

// Each overlay, open, with a ref and contentProps on its panel.
const cases: Array<{
  name: string
  slot: string
  render: (ref: React.Ref<HTMLDivElement>) => React.ReactElement
}> = [
  {
    name: "Dialog",
    slot: "dialog-content",
    render: (ref) => (
      <Dialog
        open
        title="Proposta"
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      />
    ),
  },
  {
    name: "AlertDialog",
    slot: "alert-dialog-content",
    render: (ref) => (
      <AlertDialog
        open
        title="Excluir?"
        onConfirm={() => {}}
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      />
    ),
  },
  {
    name: "Sheet",
    slot: "sheet-content",
    render: (ref) => (
      <Sheet
        open
        title="Filtros"
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      />
    ),
  },
  {
    name: "Popover",
    slot: "popover-content",
    render: (ref) => (
      <Popover
        open
        trigger={<button type="button">Abrir</button>}
        aria-label="Filtros"
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      >
        conteúdo
      </Popover>
    ),
  },
  {
    name: "Tooltip",
    slot: "tooltip-content",
    render: (ref) => (
      <Tooltip
        open
        content="Dica"
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      >
        <button type="button">Alvo</button>
      </Tooltip>
    ),
  },
  {
    name: "DropdownMenu",
    slot: "dropdown-menu-content",
    render: (ref) => (
      <DropdownMenu
        open
        trigger={<button type="button">Ações</button>}
        items={[{ id: "a", label: "Editar", onSelect: () => {} }]}
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      />
    ),
  },
  {
    name: "Tour",
    slot: "tour-step",
    render: (ref) => (
      <Tour
        open
        steps={[{ target: "#nada", title: "Bem-vindo" }]}
        ref={ref}
        contentProps={{ id: "painel", "data-testid": "x", "data-slot": "outro", ...SMUGGLED }}
      />
    ),
  },
]

describe("overlay content: ref and contentProps", () => {
  for (const c of cases) {
    it(`${c.name}: the ref is the panel, contentProps land on it, its own data-slot wins`, () => {
      const ref = React.createRef<HTMLDivElement>()
      render(c.render(ref))
      const panel = screen.getByTestId("x")
      expect(ref.current).toBe(panel)
      expect(panel).toHaveAttribute("id", "painel")
      expect(panel).toHaveAttribute("data-slot", c.slot)
      expect(panel.style.outline).not.toContain("red")
      expect(panel).not.toHaveAttribute("contenteditable")
      expect(panel).not.toHaveAttribute("part")
    })
  }
})

describe("overlay content: the app's aria-describedby", () => {
  const modals: Array<{
    name: string
    render: (description?: string) => React.ReactElement
  }> = [
    {
      name: "Dialog",
      render: (description) => (
        <Dialog
          open
          title="Proposta"
          description={description}
          contentProps={{ "data-testid": "x", "aria-describedby": "ajuda-do-app" }}
        />
      ),
    },
    {
      name: "AlertDialog",
      render: (description) => (
        <AlertDialog
          open
          title="Excluir?"
          description={description}
          onConfirm={() => {}}
          contentProps={{ "data-testid": "x", "aria-describedby": "ajuda-do-app" }}
        />
      ),
    },
    {
      name: "Sheet",
      render: (description) => (
        <Sheet
          open
          title="Filtros"
          description={description}
          contentProps={{ "data-testid": "x", "aria-describedby": "ajuda-do-app" }}
        />
      ),
    },
  ]

  for (const m of modals) {
    it(`${m.name}: kept without a description, and joined to the description when there is one`, () => {
      const { unmount } = render(m.render())
      expect(screen.getByTestId("x")).toHaveAttribute("aria-describedby", "ajuda-do-app")
      unmount()
      render(m.render("Revise antes de enviar."))
      const ids = screen.getByTestId("x").getAttribute("aria-describedby")?.split(" ") ?? []
      expect(ids).toContain("ajuda-do-app")
      const own = ids.filter((id) => id !== "ajuda-do-app")
      expect(own).toHaveLength(1)
      expect(document.getElementById(own[0]!)).toHaveTextContent("Revise antes de enviar.")
    })
  }
})

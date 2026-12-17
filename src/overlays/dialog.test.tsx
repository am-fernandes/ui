import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ButtonGroup } from "../primitives/button-group"
import { mockBodyScroll } from "./_internal/testing"
import { Dialog } from "./dialog"
import { DropdownMenu } from "./dropdown-menu"
import { Popover } from "./popover"

// Radix DismissableLayer registers its document pointerdown listener inside a
// setTimeout(..., 0) — let timers drain so outside-click handling is wired up.
async function flushDismissableLayerSetup() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0))
  })
}

describe("Dialog", () => {
  it("opens via trigger and renders title/description/children", async () => {
    render(
      <Dialog trigger={<button type="button">Abrir</button>} title="Editar" description="Atualize">
        <p>Body content</p>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText("Editar")).toBeInTheDocument()
    expect(screen.getByText("Atualize")).toBeInTheDocument()
    expect(screen.getByText("Body content")).toBeInTheDocument()
  })

  it("renders the footer slot when provided", async () => {
    render(
      <Dialog
        trigger={<button type="button">Abrir</button>}
        title="X"
        footer={
          <button type="button" data-testid="save">
            Salvar
          </button>
        }
      >
        <p>body</p>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(screen.getByTestId("save")).toBeInTheDocument()
  })

  it("controlled open via props renders content", () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} title="X">
        body
      </Dialog>,
    )
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("closes on Escape", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} title="X">
        body
      </Dialog>,
    )
    await userEvent.keyboard("{Escape}")
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("hides the close button when hideCloseButton is set", () => {
    render(
      <Dialog open title="X" hideCloseButton>
        body
      </Dialog>,
    )
    expect(screen.queryByRole("button", { name: /Close/ })).not.toBeInTheDocument()
  })

  it("uses custom closeLabel", () => {
    render(
      <Dialog open title="X" closeLabel="Fechar">
        body
      </Dialog>,
    )
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument()
  })

  it("dismissible=false: Escape does NOT close", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} dismissible={false} title="X">
        body
      </Dialog>,
    )
    await userEvent.keyboard("{Escape}")
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("dismissible=false: pointer-down on overlay does NOT close", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} dismissible={false} title="X" description="d">
        body
      </Dialog>,
    )
    await flushDismissableLayerSetup()
    const overlay = document.querySelector('[data-slot="dialog-overlay"]')
    expect(overlay).not.toBeNull()
    if (overlay) fireEvent.pointerDown(overlay)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("dismissible=false: hides the close button automatically", () => {
    render(
      <Dialog open title="X" dismissible={false}>
        body
      </Dialog>,
    )
    expect(screen.queryByRole("button", { name: /Close/ })).not.toBeInTheDocument()
  })

  it("dismissible=true (default): pointer-down outside closes", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} title="X" description="d">
        body
      </Dialog>,
    )
    await flushDismissableLayerSetup()
    const overlay = document.querySelector('[data-slot="dialog-overlay"]')
    expect(overlay).not.toBeNull()
    if (overlay) fireEvent.pointerDown(overlay)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  describe("press outside", () => {
    const pressOverlay = async () => {
      await flushDismissableLayerSetup()
      fireEvent.pointerDown(document.querySelector('[data-slot="dialog-overlay"]') as Element)
    }

    // The dialog used to stay open whenever the document held one of these
    // anywhere, which a page with a table, a date field or a search list does.
    it.each([
      ["a grid (a data table)", <div key="g" role="grid" />],
      ["a calendar", <div key="c" className="rdp rdp-root" />],
      ["a command list", <div key="l" cmdk-root="" cmdk-list="" />],
      ["an open popper", <div key="p" data-radix-popper-content-wrapper="" />],
    ])("closes on a press on the backdrop when the page behind has %s", async (_, behind) => {
      const onOpenChange = vi.fn()
      render(
        <>
          <main>{behind}</main>
          <Dialog open onOpenChange={onOpenChange} title="X" description="d">
            body
          </Dialog>
        </>,
      )
      await pressOverlay()
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it("closes on a press on the backdrop when its own content is a command list", async () => {
      // The CommandPalette: a Dialog around a cmdk list, with no X button. On a
      // touch screen the backdrop is the only way out besides choosing an item.
      const onOpenChange = vi.fn()
      render(
        <Dialog open onOpenChange={onOpenChange} title="Comandos" hideCloseButton>
          <div cmdk-root="">
            <div cmdk-list="">Dashboard</div>
          </div>
        </Dialog>,
      )
      await pressOverlay()
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it("stays open on a press inside a popover, a calendar or a list that belongs to it", async () => {
      const onOpenChange = vi.fn()
      render(
        <Dialog open onOpenChange={onOpenChange} title="X" description="d">
          <Popover trigger={<button type="button">Data</button>} aria-label="Calendário">
            {/* The shape of the Calendar (react-day-picker). */}
            <div className="rdp-root">
              <table aria-label="Maio">
                <tbody>
                  <tr>
                    <td>
                      <button type="button">15</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Popover>
        </Dialog>,
      )
      await flushDismissableLayerSetup()
      await userEvent.click(screen.getByRole("button", { name: "Data" }))
      const day = screen.getByRole("button", { name: "15" })
      fireEvent.pointerDown(day)
      await userEvent.click(day)
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(screen.getByRole("dialog", { name: "X" })).toBeInTheDocument()
    })

    it("stays open on a press inside a menu that belongs to it", async () => {
      const onOpenChange = vi.fn()
      const onSelect = vi.fn()
      render(
        <Dialog open onOpenChange={onOpenChange} title="X" description="d">
          <DropdownMenu
            trigger={<button type="button">Ações</button>}
            items={[{ label: "Duplicar", onSelect }]}
          />
        </Dialog>,
      )
      await flushDismissableLayerSetup()
      await userEvent.click(screen.getByRole("button", { name: "Ações" }))
      const item = screen.getByRole("menuitem", { name: "Duplicar" })
      fireEvent.pointerDown(item)
      await userEvent.click(item)
      expect(onSelect).toHaveBeenCalledTimes(1)
      expect(onOpenChange).not.toHaveBeenCalled()
    })
  })

  it.each([
    ["sm", "max-w-sm"],
    ["md", "max-w-lg"],
    ["lg", "max-w-2xl"],
    ["xl", "max-w-4xl"],
  ] as const)("size=%s applies %s on the content", (size, cls) => {
    render(
      <Dialog open title="X" size={size}>
        body
      </Dialog>,
    )
    expect(document.querySelector('[data-slot="dialog-content"]')).toHaveClass(cls)
  })

  it("renders without children body wrapper when children is omitted", () => {
    render(<Dialog open title="só título" />)
    expect(document.querySelector('[data-slot="dialog-body"]')).toBeNull()
  })

  it("respects defaultOpen", () => {
    render(
      <Dialog defaultOpen title="Auto-aberto">
        body
      </Dialog>,
    )
    expect(screen.getByText("Auto-aberto")).toBeInTheDocument()
  })

  describe("tall content", () => {
    it("scrolls the body only: title, description and footer stay outside it", () => {
      render(
        <Dialog
          open
          title="Nova proposta"
          description="Dados do comprador"
          footer={<button type="button">Salvar</button>}
        >
          <p>campos</p>
        </Dialog>,
      )
      const content = document.querySelector('[data-slot="dialog-content"]') as HTMLElement
      const body = document.querySelector('[data-slot="dialog-body"]') as HTMLElement
      // The content is capped at the viewport and lays its parts out in a column…
      expect(content).toHaveClass("flex", "flex-col", "max-h-[calc(100dvh-2rem)]")
      // …where only the body gives way and scrolls.
      expect(body).toHaveClass("min-h-0", "overflow-y-auto")
      expect(body).toHaveTextContent("campos")
      expect(body).not.toContainElement(screen.getByText("Nova proposta"))
      expect(body).not.toContainElement(screen.getByText("Dados do comprador"))
      expect(body).not.toContainElement(screen.getByRole("button", { name: "Salvar" }))
      for (const slot of ["dialog-title", "dialog-description", "dialog-footer"]) {
        expect(document.querySelector(`[data-slot="${slot}"]`)).toHaveClass("shrink-0")
      }
    })

    it("padding compact is 16px, the Card's compact, with the X moved in to match", () => {
      render(
        <Dialog open title="Arquivar lead" padding="compact">
          body
        </Dialog>,
      )
      expect(document.querySelector('[data-slot="dialog-content"]')).toHaveClass("p-4", "gap-3")
      expect(screen.getByRole("button", { name: "Fechar" }).parentElement).toHaveClass(
        "right-2",
        "top-3",
      )
    })

    it("lets the scrollbar reach the edge of the dialog with the default padding", () => {
      render(
        <Dialog open title="X">
          body
        </Dialog>,
      )
      expect(document.querySelector('[data-slot="dialog-body"]')).toHaveClass("-mx-6", "px-6")
    })

    // The body took back 24px of a 16px padding: it stuck 7px out of the
    // dialog on each side, scrollbar included, over the backdrop.
    it("takes back only the 16px of the compact padding", () => {
      render(
        <Dialog open title="Arquivar lead" padding="compact">
          body
        </Dialog>,
      )
      const body = document.querySelector('[data-slot="dialog-body"]')
      expect(body).toHaveClass("-mx-4", "px-4")
      expect(body).not.toHaveClass("-mx-6")
    })

    it("keeps room for the focus ring with no padding", () => {
      render(
        <Dialog open title="Foto" padding="none">
          body
        </Dialog>,
      )
      const body = document.querySelector('[data-slot="dialog-body"]')
      expect(body).toHaveClass("-mx-1.5", "px-1.5")
      expect(body).not.toHaveClass("-mx-6")
    })
  })
})

// An uncontrolled Dialog had no way to close from its footer: no `close`, no
// exported Close part. "Cancelar" was inert in the stories.
describe("Dialog footer as a function", () => {
  it("receives close(), which closes an uncontrolled dialog", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog
        trigger={<button type="button">Abrir</button>}
        title="Editar proposta"
        onOpenChange={onOpenChange}
        footer={({ close }) => (
          <button type="button" onClick={close}>
            Cancelar
          </button>
        )}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(screen.getByRole("dialog", { name: "Editar proposta" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(screen.queryByRole("dialog", { name: "Editar proposta" })).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    // Focus goes back to the trigger, as with the X.
    expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus()
  })

  it("closes a controlled one through onOpenChange", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="X"
        footer={({ close }) => (
          <button type="button" onClick={close}>
            Cancelar
          </button>
        )}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("still takes a plain node", () => {
    render(<Dialog open title="X" footer={<span>rodapé</span>} />)
    expect(screen.getByText("rodapé")).toBeInTheDocument()
  })

  it("aligns a footer ButtonGroup to the end, unless the app picks its align", () => {
    const { rerender } = render(
      <Dialog
        open
        title="X"
        footer={
          <ButtonGroup aria-label="Ações">
            <button type="button">Cancelar</button>
            <ButtonGroup aria-label="Aninhado" width="fit">
              <button type="button">Salvar</button>
            </ButtonGroup>
          </ButtonGroup>
        }
      />,
    )
    const group = screen.getByRole("group", { name: "Ações" })
    expect(group).toHaveAttribute("data-align", "end")
    expect(group).toHaveClass("justify-end")
    // A group nested in the footer's group starts over from its own default.
    expect(screen.getByRole("group", { name: "Aninhado" })).toHaveAttribute("data-align", "start")

    rerender(
      <Dialog
        open
        title="X"
        footer={
          <ButtonGroup aria-label="Ações" align="between">
            <button type="button">Excluir</button>
            <button type="button">Salvar</button>
          </ButtonGroup>
        }
      />,
    )
    const between = screen.getByRole("group", { name: "Ações" })
    expect(between).toHaveAttribute("data-align", "between")
    expect(between).toHaveClass("justify-between")
    expect(between).not.toHaveClass("justify-end")
    expect(document.querySelector('[data-slot="dialog-footer"]')?.className).not.toContain(
      "button-group",
    )
  })
})

// The X was 16×16px, hovered by opacity, and named "Close" in English.
describe("Dialog close button", () => {
  it("is named “Fechar” by default", () => {
    render(<Dialog open title="X" />)
    expect(screen.getByRole("button", { name: "Fechar" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument()
  })

  it("is an icon button with the state layer and a 32px box", () => {
    render(<Dialog open title="X" />)
    const close = screen.getByRole("button", { name: "Fechar" })
    expect(close).toHaveClass("size-control-sm", "state-layer")
    expect(close).not.toHaveClass("opacity-70")
  })

  it("closes on click", async () => {
    const onOpenChange = vi.fn()
    render(<Dialog open onOpenChange={onOpenChange} title="X" />)
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

// A body that scrolls with nothing to focus inside (terms, a history) only
// scrolled with the mouse: Tab went from the title straight to the footer,
// and Radix's focus trap wraps around its own list of stops.
describe("Dialog body that scrolls", () => {
  let sizes: ReturnType<typeof mockBodyScroll> | undefined
  afterEach(() => {
    sizes?.restore()
    sizes = undefined
  })

  const terms = (children: React.ReactNode) => (
    <Dialog
      trigger={<button type="button">Abrir</button>}
      title="Termos de uso"
      secondaryAction={{ label: "Cancelar" }}
      primaryAction={{ label: "Aceitar" }}
    >
      {children}
    </Dialog>
  )
  const body = () => document.querySelector('[data-slot="dialog-body"]') as HTMLElement

  it("takes a place in the Tab order when it holds only text", async () => {
    sizes = mockBodyScroll({ content: 900, box: 300 })
    render(terms(<p>Cláusula 1. O contrato vale por doze meses.</p>))
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(body()).toHaveAttribute("tabindex", "0")
    // The focus still opens on the first footer button…
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus()
    // …and the body is the stop right before it, where the arrows scroll it.
    await userEvent.tab({ shift: true })
    expect(body()).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus()
  })

  it("does not count an anchor without href (a section of the terms) as a stop", async () => {
    sizes = mockBodyScroll({ content: 900, box: 300 })
    render(
      terms(
        <p>
          {/* biome-ignore lint/a11y/useValidAnchor: the anchor a link elsewhere points to */}
          <a id="clausula-1">Cláusula 1.</a> O contrato vale por doze meses.
        </p>,
      ),
    )
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(body()).toHaveAttribute("tabindex", "0")
  })

  it("keeps the fields of a form as the only stops", async () => {
    sizes = mockBodyScroll({ content: 900, box: 300 })
    render(terms(<input aria-label="Nome" />))
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(body()).not.toHaveAttribute("tabindex")
  })

  it("gets no stop when the text fits", async () => {
    sizes = mockBodyScroll({ content: 300, box: 300 })
    render(terms(<p>Cláusula 1.</p>))
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(body()).not.toHaveAttribute("tabindex")
  })

  it("keeps the stop while it has the focus, and lets it go once the focus moves on", async () => {
    sizes = mockBodyScroll({ content: 900, box: 300 })
    const view = render(terms(<p>Cláusula 1.</p>))
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    await userEvent.tab({ shift: true })
    expect(body()).toHaveFocus()
    // The window grows and the text fits: the focus would fall out of the
    // dialog if the body stopped taking it now.
    sizes.set({ content: 300, box: 300 })
    view.rerender(terms(<p>Cláusula 1, revista.</p>))
    await act(async () => {})
    expect(body()).toHaveAttribute("tabindex", "0")
    expect(body()).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus()
    await waitFor(() => expect(body()).not.toHaveAttribute("tabindex"))
  })

  it("follows the content: a disabled button does not count, an enabled one does", async () => {
    sizes = mockBodyScroll({ content: 900, box: 300 })
    const view = render(
      <Dialog open title="Histórico">
        <p>Contato 1.</p>
        <button type="button" disabled>
          Ver mais
        </button>
      </Dialog>,
    )
    await waitFor(() => expect(body()).toHaveAttribute("tabindex", "0"))
    view.rerender(
      <Dialog open title="Histórico">
        <p>Contato 1.</p>
        <button type="button">Ver mais</button>
      </Dialog>,
    )
    await waitFor(() => expect(body()).not.toHaveAttribute("tabindex"))
  })
})

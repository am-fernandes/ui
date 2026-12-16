import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Card } from "../data/card"
import { EmptyState } from "../data/empty-state"
import { Dialog } from "./dialog"
import { Sheet } from "./sheet"

function deferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("actions as data in Dialog and Sheet", () => {
  it("draws the secondary (outline) before the primary (filled) at the end of the footer", () => {
    render(
      <Dialog
        defaultOpen
        title="Editar lead"
        primaryAction={{ label: "Salvar", onClick: () => {} }}
        secondaryAction={{ label: "Cancelar" }}
      />,
    )
    const footer = document.querySelector('[data-slot="dialog-footer"]') as HTMLElement
    const buttons = within(footer).getAllByRole("button")
    expect(buttons.map((button) => button.textContent)).toEqual(["Cancelar", "Salvar"])
    expect(buttons[0]).toHaveClass("border-input")
    expect(buttons[1]).toHaveClass("bg-primary")
    expect(footer.querySelector('[data-slot="button-group"]')).toHaveAttribute("data-align", "end")
  })

  it("a secondary with nothing to do is the Cancelar: it closes", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog
        defaultOpen
        onOpenChange={onOpenChange}
        title="Editar lead"
        secondaryAction={{ label: "Cancelar" }}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  for (const Modal of [Dialog, Sheet]) {
    it(`${Modal.displayName}: an action that is a link closes the modal on its way out`, async () => {
      const onOpenChange = vi.fn()
      render(
        <Modal
          defaultOpen
          onOpenChange={onOpenChange}
          title="Lead salvo"
          primaryAction={{ label: "Ver lead", href: "#lead-42" }}
          secondaryAction={{ label: "Ver todos", href: "#leads" }}
        />,
      )
      const link = screen.getByRole("link", { name: "Ver lead" })
      expect(link).toHaveAttribute("href", "#lead-42")
      await userEvent.click(link)
      expect(onOpenChange).toHaveBeenCalledWith(false)
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })

    it(`${Modal.displayName}: Ctrl, ⌘, Shift or Alt on a link action opens it elsewhere and keeps the modal`, () => {
      const onOpenChange = vi.fn()
      const onClick = vi.fn()
      render(
        <Modal
          defaultOpen
          onOpenChange={onOpenChange}
          title="Lead salvo"
          primaryAction={{ label: "Ver lead", href: "#lead-42" }}
          secondaryAction={{ label: "Ver todos", href: "#leads", onClick }}
        />,
      )
      for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
        for (const name of ["Ver lead", "Ver todos"]) {
          fireEvent.click(screen.getByRole("link", { name }), { [modifier]: true })
          expect(onOpenChange).not.toHaveBeenCalled()
        }
      }
      // As in the AppShell: a link opened elsewhere leaves this page alone,
      // its `onClick` included.
      expect(onClick).not.toHaveBeenCalled()
      expect(screen.getByRole("dialog")).toBeInTheDocument()
    })
  }

  it("a blocked href is drawn as a button: a click with Ctrl on it still closes", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const onOpenChange = vi.fn()
    render(
      <Dialog
        defaultOpen
        onOpenChange={onOpenChange}
        title="Lead salvo"
        secondaryAction={{ label: "Voltar", href: "javascript:alert(1)" }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }), { ctrlKey: true })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("an async primary spins, then closes when it resolves", async () => {
    const work = deferred()
    const onClick = vi.fn(() => work.promise)
    render(<Dialog defaultOpen title="Aprovar" primaryAction={{ label: "Aprovar", onClick }} />)
    const approve = screen.getByRole("button", { name: "Aprovar" })
    await userEvent.click(approve)
    await userEvent.click(approve)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(approve).toHaveAttribute("aria-busy", "true")
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    await act(async () => {
      work.resolve()
    })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  for (const Modal of [Dialog, Sheet]) {
    it(`${Modal.displayName}: while the primary works, the X, Escape and the secondary wait for it`, async () => {
      const work = deferred()
      const onOpenChange = vi.fn()
      render(
        <Modal
          defaultOpen
          onOpenChange={onOpenChange}
          title="Aprovar"
          primaryAction={{ label: "Aprovar", onClick: () => work.promise }}
          secondaryAction={{ label: "Cancelar" }}
        />,
      )
      await userEvent.click(screen.getByRole("button", { name: "Aprovar" }))
      // The X is an IconButton: aria-disabled, still focusable.
      const close = screen.getByRole("button", { name: "Fechar" })
      expect(close).toHaveAttribute("aria-disabled", "true")
      expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled()
      await userEvent.click(close)
      await userEvent.keyboard("{Escape}")
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      expect(onOpenChange).not.toHaveBeenCalled()
      await act(async () => {
        work.resolve()
      })
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })
  }

  for (const Modal of [Dialog, Sheet]) {
    it(`${Modal.displayName}: a primary removed while its Promise runs does not leave the modal busy`, async () => {
      const work = deferred()
      function Assistente() {
        const [step, setStep] = React.useState<"form" | "done">("form")
        return (
          <Modal
            defaultOpen
            title="Enviar proposta"
            primaryAction={
              step === "form"
                ? {
                    label: "Enviar",
                    onClick: async () => {
                      setStep("done")
                      await work.promise
                    },
                  }
                : undefined
            }
            secondaryAction={{ label: "Fechar" }}
          />
        )
      }
      render(<Assistente />)
      await userEvent.click(screen.getByRole("button", { name: "Enviar" }))
      expect(screen.queryByRole("button", { name: "Enviar" })).toBeNull()
      await act(async () => {
        work.resolve()
      })
      const slot = Modal === Dialog ? "dialog-footer" : "sheet-footer"
      const footer = document.querySelector(`[data-slot="${slot}"]`) as HTMLElement
      // The X is called "Fechar" too: the one in the footer.
      expect(within(footer).getByRole("button", { name: "Fechar" })).toBeEnabled()
      // Moved on to "done", the app keeps the modal: only the user closes it.
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    })
  }

  it("a primary with loading keeps the modal open too, and it closes again once done", async () => {
    const { rerender } = render(
      <Dialog
        defaultOpen
        title="Salvar"
        primaryAction={{ label: "Salvar", form: "f", loading: true }}
        secondaryAction={{ label: "Cancelar" }}
      />,
    )
    await userEvent.keyboard("{Escape}")
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    rerender(
      <Dialog
        defaultOpen
        title="Salvar"
        primaryAction={{ label: "Salvar", form: "f" }}
        secondaryAction={{ label: "Cancelar" }}
      />,
    )
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeEnabled()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("a rejected primary keeps the dialog open, ready to try again", async () => {
    const work = deferred()
    render(
      <Dialog
        defaultOpen
        title="Aprovar"
        primaryAction={{ label: "Aprovar", onClick: () => work.promise }}
      />,
    )
    const approve = screen.getByRole("button", { name: "Aprovar" })
    await userEvent.click(approve)
    await act(async () => {
      work.reject(new Error("falhou"))
      await work.promise.catch(() => {})
    })
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(approve).not.toHaveAttribute("aria-busy")
  })

  it("a secondary with its own work runs it and leaves the panel open", async () => {
    const limpar = vi.fn()
    render(
      <Sheet
        defaultOpen
        title="Filtros"
        primaryAction={{ label: "Aplicar", onClick: () => {} }}
        secondaryAction={{ label: "Limpar", onClick: limpar }}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }))
    expect(limpar).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Aplicar" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("tone destructive paints the primary red", () => {
    render(
      <Sheet
        defaultOpen
        title="Excluir"
        primaryAction={{ label: "Excluir", tone: "destructive", onClick: () => {} }}
      />,
    )
    expect(screen.getByRole("button", { name: "Excluir" })).toHaveClass("bg-destructive")
  })

  it("with form, the primary submits that form and the form decides", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <Sheet defaultOpen title="Novo lead" primaryAction={{ label: "Salvar", form: "novo-lead" }}>
        <form id="novo-lead" onSubmit={onSubmit}>
          <input aria-label="Nome" />
        </form>
      </Sheet>,
    )
    const save = screen.getByRole("button", { name: "Salvar" })
    expect(save).toHaveAttribute("type", "submit")
    expect(save).toHaveAttribute("form", "novo-lead")
    await userEvent.click(save)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("footer and actions together: the actions win, with a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Dialog
        defaultOpen
        title="Editar"
        footer={<button type="button">Velho</button>}
        primaryAction={{ label: "Salvar", onClick: () => {} }}
      />,
    )
    expect(screen.queryByRole("button", { name: "Velho" })).toBeNull()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Dialog] got both `footer`"))
  })
})

describe("actions as data in Card and EmptyState", () => {
  it("Card puts them in its footer, at the right", async () => {
    const onClick = vi.fn()
    const { container } = render(
      <Card title="Leads" primaryAction={{ label: "Ver todos", onClick }}>
        <p>3 novos</p>
      </Card>,
    )
    const footer = container.querySelector('[data-slot="card-footer"]') as HTMLElement
    await userEvent.click(within(footer).getByRole("button", { name: "Ver todos" }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("EmptyState centres them, and stacks them when compact", () => {
    const { container, rerender } = render(
      <EmptyState
        title="Nenhum lead"
        primaryAction={{ label: "Novo lead", onClick: () => {} }}
        secondaryAction={{ label: "Limpar filtros", onClick: () => {} }}
      />,
    )
    const group = () => container.querySelector('[data-slot="button-group"]') as HTMLElement
    expect(group()).toHaveAttribute("data-align", "center")
    expect(group()).toHaveAttribute("data-orientation", "auto")
    rerender(
      <EmptyState
        title="Nenhum lead"
        density="compact"
        primaryAction={{ label: "Novo lead", onClick: () => {} }}
      />,
    )
    expect(group()).toHaveAttribute("data-orientation", "vertical")
    expect(screen.getByRole("button", { name: "Novo lead" })).toHaveClass("h-control-sm")
  })

  // Dev warnings: an action that silently does nothing.
  describe("an action that does nothing warns in development", () => {
    const actionWarnings = (warn: { mock: { calls: unknown[][] } }) =>
      warn.mock.calls
        .map(([message]) => String(message))
        .filter((message) => /^\[(primaryAction|secondaryAction)\]/.test(message))

    it("a Cancelar outside a modal: no onClick, href or form, and nothing to close", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <Card
          title="Leads"
          primaryAction={{ label: "Ver todos", onClick: () => {} }}
          secondaryAction={{ label: "Cancelar" }}
        />,
      )
      expect(actionWarnings(warn)).toEqual([
        expect.stringMatching(/^\[secondaryAction\] "Cancelar" has no `onClick`, `href` or `form`/),
      ])
    })

    it("form with onClick: the button submits the form and onClick is never called", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <EmptyState
          title="Nenhum lead"
          // @ts-expect-error: only JavaScript or a cast can supply both props
          primaryAction={{ label: "Salvar", form: "f", onClick: () => {} }}
        />,
      )
      expect(actionWarnings(warn)).toEqual([
        expect.stringMatching(/^\[primaryAction\] "Salvar" has both `form` and `onClick`/),
      ])
    })

    it("form with href: the action warns and renders as a link", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <EmptyState
          title="Nenhum lead"
          // @ts-expect-error: only JavaScript or a cast can supply both props
          primaryAction={{ label: "Salvar", form: "f", href: "#leads" }}
        />,
      )
      expect(screen.getByRole("link", { name: "Salvar" })).toHaveAttribute("href", "#leads")
      expect(actionWarnings(warn)).toEqual([
        expect.stringMatching(/^\[primaryAction\] "Salvar" has both `form` and `href`/),
      ])
    })

    it("not for a Cancelar in a modal, which closes it, nor for actions with work to do", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <Dialog
            defaultOpen
            title="Editar lead"
            primaryAction={{ label: "Salvar", form: "f" }}
            secondaryAction={{ label: "Cancelar" }}
          />
          <Card
            title="Leads"
            primaryAction={{ label: "Ver todos", href: "#leads" }}
            secondaryAction={{ label: "Atualizar", onClick: () => {} }}
          />
        </>,
      )
      expect(actionWarnings(warn)).toEqual([])
    })
  })
})

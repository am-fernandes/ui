import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { mockBodyScroll, mockExitAnimation } from "./_internal/testing"
import { AlertDialog } from "./alert-dialog"

const CONTENT = '[data-slot="alert-dialog-content"]'

describe("AlertDialog", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe("double activation", () => {
    // In a browser the dialog stays mounted, with its buttons under the pointer,
    // for the 175ms of the exit animation.
    it("confirms once when the button is clicked again while the dialog closes", async () => {
      const exit = mockExitAnimation(CONTENT)
      const onConfirm = vi.fn()
      render(<AlertDialog defaultOpen title="Aprovar a proposta?" onConfirm={onConfirm} />)
      const confirm = screen.getByRole("button", { name: "Confirmar" })

      await userEvent.click(confirm)
      expect(document.querySelector(CONTENT)).toHaveAttribute("data-state", "closed")
      await userEvent.click(confirm)
      fireEvent.click(confirm)
      fireEvent.keyDown(confirm, { key: "Enter" })
      expect(onConfirm).toHaveBeenCalledTimes(1)

      exit.finish()
      expect(document.querySelector(CONTENT)).toBeNull()
      exit.restore()
    })

    it("cancels once too", async () => {
      const exit = mockExitAnimation(CONTENT)
      const onCancel = vi.fn()
      const onOpenChange = vi.fn()
      render(
        <AlertDialog
          defaultOpen
          title="X"
          onConfirm={() => {}}
          onCancel={onCancel}
          onOpenChange={onOpenChange}
        />,
      )
      const cancel = screen.getByRole("button", { name: "Cancelar" })
      await userEvent.click(cancel)
      await userEvent.click(cancel)
      expect(onCancel).toHaveBeenCalledTimes(1)
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      exit.restore()
    })

    it("a click on Cancelar while it closes after a confirm does not cancel", async () => {
      const exit = mockExitAnimation(CONTENT)
      const onCancel = vi.fn()
      render(<AlertDialog defaultOpen title="X" onConfirm={() => {}} onCancel={onCancel} />)
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
      expect(onCancel).not.toHaveBeenCalled()
      exit.restore()
    })

    it("confirms again when it is opened again", async () => {
      const exit = mockExitAnimation(CONTENT)
      const onConfirm = vi.fn()
      render(
        <AlertDialog
          trigger={<button type="button">Abrir</button>}
          title="X"
          onConfirm={onConfirm}
        />,
      )
      const trigger = screen.getByRole("button", { name: "Abrir" })
      await userEvent.click(trigger)
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      // Opened again before the exit animation ended: same mounted content.
      fireEvent.click(trigger)
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      expect(onConfirm).toHaveBeenCalledTimes(2)
      exit.restore()
    })

    it("a controlled dialog the consumer keeps open still takes every click", async () => {
      // The consumer validates in onConfirm and decides not to close.
      const onConfirm = vi.fn()
      function Kept() {
        const [open] = React.useState(true)
        return <AlertDialog open={open} title="X" onConfirm={onConfirm} />
      }
      render(<Kept />)
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      expect(onConfirm).toHaveBeenCalledTimes(2)
    })
  })

  // `onConfirm` that returns a Promise (the request behind "Aprovar") used to
  // close the dialog at once: no pending state, and nowhere to show a failure.
  describe("asynchronous confirm", () => {
    function deferred() {
      let resolve!: () => void
      let reject!: (reason?: unknown) => void
      const promise = new Promise<void>((res, rej) => {
        resolve = res
        reject = rej
      })
      return { promise, resolve, reject }
    }

    it("stays open and busy while the promise runs, then closes when it resolves", async () => {
      const request = deferred()
      const onOpenChange = vi.fn()
      render(
        <AlertDialog
          defaultOpen
          title="Aprovar a proposta?"
          confirmLabel="Aprovar"
          onConfirm={() => request.promise}
          onOpenChange={onOpenChange}
        />,
      )
      const confirm = screen.getByRole("button", { name: "Aprovar" })
      await userEvent.click(confirm)

      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(confirm).toHaveAttribute("aria-busy", "true")
      expect(confirm).toHaveAttribute("aria-disabled", "true")
      // aria-disabled, not disabled: the focus stays on the button.
      expect(confirm).not.toBeDisabled()
      expect(confirm).toHaveFocus()

      await act(async () => request.resolve())
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    })

    it("ignores both buttons and Escape while the promise runs", async () => {
      const request = deferred()
      const onConfirm = vi.fn(() => request.promise)
      const onCancel = vi.fn()
      render(<AlertDialog defaultOpen title="X" onConfirm={onConfirm} onCancel={onCancel} />)
      const confirm = screen.getByRole("button", { name: "Confirmar" })
      const cancel = screen.getByRole("button", { name: "Cancelar" })

      await userEvent.click(confirm)
      await userEvent.click(confirm)
      fireEvent.keyDown(confirm, { key: "Enter" })
      expect(cancel).toHaveAttribute("aria-disabled", "true")
      await userEvent.click(cancel)
      await userEvent.keyboard("{Escape}")

      expect(onConfirm).toHaveBeenCalledTimes(1)
      expect(onCancel).not.toHaveBeenCalled()
      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      await act(async () => request.resolve())
    })

    it("stays open when the promise rejects, and the buttons work again", async () => {
      const first = deferred()
      const onConfirm = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce(undefined)
      const onOpenChange = vi.fn()
      render(
        <AlertDialog defaultOpen title="X" onConfirm={onConfirm} onOpenChange={onOpenChange} />,
      )
      const confirm = screen.getByRole("button", { name: "Confirmar" })
      await userEvent.click(confirm)
      await act(async () => first.reject(new Error("falhou")))

      expect(screen.getByRole("alertdialog")).toBeInTheDocument()
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(confirm).not.toHaveAttribute("aria-busy")
      expect(confirm).not.toHaveAttribute("aria-disabled")
      expect(confirm).toHaveFocus()

      await userEvent.click(confirm)
      expect(onConfirm).toHaveBeenCalledTimes(2)
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it("a synchronous onConfirm still closes at once", async () => {
      const onOpenChange = vi.fn()
      render(<AlertDialog defaultOpen title="X" onConfirm={() => {}} onOpenChange={onOpenChange} />)
      await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })
  })

  it("keeps long button labels inside the dialog with ellipsis", () => {
    render(
      <AlertDialog
        open
        title="Excluir documento?"
        onConfirm={() => {}}
        confirmLabel="Excluir permanentemente o documento selecionado"
        cancelLabel="Manter o documento como está"
      />,
    )
    const confirm = screen.getByRole("button", {
      name: "Excluir permanentemente o documento selecionado",
    })
    const cancel = screen.getByRole("button", { name: "Manter o documento como está" })
    for (const button of [confirm, cancel]) {
      expect(button).toHaveClass("max-w-full")
      expect(button.querySelector('[data-slot="button-label"]')).toHaveClass("min-w-0", "truncate")
    }
    expect(document.querySelector('[data-slot="alert-dialog-footer"]')).toHaveClass("flex-wrap")
  })

  it("renders title and description and confirm/cancel buttons", () => {
    render(
      <AlertDialog
        open
        title="Tem certeza?"
        description="Não pode ser desfeito."
        onConfirm={() => {}}
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
      />,
    )
    expect(screen.getByText("Tem certeza?")).toBeInTheDocument()
    expect(screen.getByText("Não pode ser desfeito.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Excluir" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument()
  })

  it("fires onConfirm when confirm clicked", async () => {
    const onConfirm = vi.fn()
    render(<AlertDialog open title="X" onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }))
    expect(onConfirm).toHaveBeenCalled()
  })

  it("fires onOpenChange(false) on cancel", async () => {
    const onOpenChange = vi.fn()
    render(<AlertDialog open onOpenChange={onOpenChange} title="X" onConfirm={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("fires onCancel when cancel clicked", async () => {
    const onCancel = vi.fn()
    render(<AlertDialog open title="X" onCancel={onCancel} onConfirm={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }))
    expect(onCancel).toHaveBeenCalled()
  })

  // Escape is the keyboard's "Cancelar": it closed the dialog without telling
  // the consumer, who was left with a half-done flow (a draft not discarded,
  // a selection not cleared).
  it("Escape cancels: onCancel is called once, as with the Cancelar button", async () => {
    const onCancel = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <AlertDialog
        defaultOpen
        title="Descartar alterações?"
        onConfirm={() => {}}
        onCancel={onCancel}
        onOpenChange={onOpenChange}
      />,
    )
    await userEvent.keyboard("{Escape}")
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  })

  it("a second Escape while it closes does not cancel again", async () => {
    const exit = mockExitAnimation(CONTENT)
    const onCancel = vi.fn()
    render(<AlertDialog defaultOpen title="X" onConfirm={() => {}} onCancel={onCancel} />)
    await userEvent.keyboard("{Escape}")
    await userEvent.keyboard("{Escape}")
    expect(onCancel).toHaveBeenCalledTimes(1)
    exit.restore()
  })

  it("renders children above the buttons when provided", () => {
    render(
      <AlertDialog open title="X" onConfirm={() => {}}>
        <p data-testid="extra">Extra context</p>
      </AlertDialog>,
    )
    expect(screen.getByTestId("extra")).toBeInTheDocument()
  })

  it("scrolls the children only: title, description and buttons stay outside the body", () => {
    render(
      <AlertDialog open title="Arquivar?" description="Sai da fila." onConfirm={() => {}}>
        <p>lista longa</p>
      </AlertDialog>,
    )
    const content = document.querySelector('[data-slot="alert-dialog-content"]') as HTMLElement
    const body = document.querySelector('[data-slot="alert-dialog-body"]') as HTMLElement
    expect(content).toHaveClass("flex", "flex-col", "max-h-[calc(100dvh-2rem)]")
    expect(body).toHaveClass("min-h-0", "overflow-y-auto")
    expect(body).toHaveTextContent("lista longa")
    expect(body).not.toContainElement(screen.getByText("Arquivar?"))
    expect(body).not.toContainElement(screen.getByText("Sai da fila."))
    expect(body).not.toContainElement(screen.getByRole("button", { name: "Confirmar" }))
    expect(body).not.toContainElement(screen.getByRole("button", { name: "Cancelar" }))
  })

  it("renders no body wrapper without children", () => {
    render(<AlertDialog open title="X" onConfirm={() => {}} />)
    expect(document.querySelector('[data-slot="alert-dialog-body"]')).toBeNull()
  })

  it("tone destructive paints the confirm button red", () => {
    render(<AlertDialog open title="X" onConfirm={() => {}} tone="destructive" />)
    expect(screen.getByRole("button", { name: "Confirmar" })).toHaveClass("bg-destructive")
  })

  it("confirms with the primary button by default", () => {
    render(<AlertDialog open title="X" onConfirm={() => {}} />)
    expect(screen.getByRole("button", { name: "Confirmar" })).toHaveClass("bg-primary")
  })

  it("uses custom labels", () => {
    render(
      <AlertDialog
        open
        title="X"
        onConfirm={() => {}}
        confirmLabel="Sim, excluir"
        cancelLabel="Voltar"
      />,
    )
    expect(screen.getByRole("button", { name: "Sim, excluir" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument()
  })

  it("falls back to Portuguese defaults when labels omitted", () => {
    render(<AlertDialog open title="X" onConfirm={() => {}} />)
    expect(screen.getByRole("button", { name: "Confirmar" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument()
  })

  it("opens via trigger when uncontrolled", async () => {
    render(
      <AlertDialog
        trigger={<button type="button">Abrir</button>}
        title="Confirma?"
        onConfirm={() => {}}
      />,
    )
    expect(screen.queryByText("Confirma?")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
    expect(screen.getByText("Confirma?")).toBeInTheDocument()
  })

  it("respects defaultOpen", () => {
    render(<AlertDialog defaultOpen title="Auto-aberto" onConfirm={() => {}} />)
    expect(screen.getByText("Auto-aberto")).toBeInTheDocument()
  })

  it("renders without description when omitted", () => {
    render(<AlertDialog open title="Só título" onConfirm={() => {}} />)
    expect(screen.getByText("Só título")).toBeInTheDocument()
  })
})

// A long text with nothing to focus only scrolled with the mouse.
describe("AlertDialog body that scrolls", () => {
  it("takes a place in the Tab order when it holds only text; the focus still opens on Cancelar", async () => {
    const sizes = mockBodyScroll({ content: 900, box: 300 })
    try {
      render(
        <AlertDialog
          trigger={<button type="button">Abrir</button>}
          title="Excluir o empreendimento?"
          onConfirm={() => {}}
        >
          <p>As 48 unidades e as propostas abertas saem junto.</p>
        </AlertDialog>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Abrir" }))
      const body = document.querySelector('[data-slot="alert-dialog-body"]') as HTMLElement
      expect(body).toHaveAttribute("tabindex", "0")
      expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus()
      await userEvent.tab({ shift: true })
      expect(body).toHaveFocus()
    } finally {
      sizes.restore()
    }
  })
})

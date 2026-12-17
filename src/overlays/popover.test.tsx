import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { Popover } from "./popover"

describe("Popover", () => {
  it("names the content through aria-label and aria-labelledby", () => {
    render(
      <>
        <span id="popover-title">Período</span>
        <Popover open aria-label="Filtros">
          <p>a</p>
        </Popover>
        <Popover open aria-labelledby="popover-title">
          <p>b</p>
        </Popover>
      </>,
    )
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeInTheDocument()
    expect(screen.getByRole("dialog", { name: "Período" })).toBeInTheDocument()
  })

  it("opens on trigger click", async () => {
    render(
      <Popover trigger={<button type="button">Open</button>}>
        <p>Conteúdo</p>
      </Popover>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Open" }))
    expect(screen.getByText("Conteúdo")).toBeInTheDocument()
  })

  it("supports controlled open", () => {
    render(
      <Popover open>
        <p>Visible</p>
      </Popover>,
    )
    expect(screen.getByText("Visible")).toBeInTheDocument()
  })

  it("applies align prop to content", async () => {
    render(
      <Popover trigger={<button type="button">X</button>} align="start">
        <p>c</p>
      </Popover>,
    )
    await userEvent.click(screen.getByRole("button", { name: "X" }))
    const content = document.querySelector('[data-slot="popover-content"]')
    expect(content).toHaveAttribute("data-align", "start")
  })

  it("calls onOpenChange when the trigger is clicked (controlled round-trip)", async () => {
    function Controlled() {
      const [open, setOpen] = React.useState(false)
      return (
        <Popover trigger={<button type="button">Toggle</button>} open={open} onOpenChange={setOpen}>
          <p>Body</p>
        </Popover>
      )
    }
    const user = userEvent.setup()
    render(<Controlled />)
    expect(screen.queryByText("Body")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Toggle" }))
    expect(screen.getByText("Body")).toBeInTheDocument()
    // Clicking the trigger again should toggle closed.
    await user.click(screen.getByRole("button", { name: "Toggle" }))
    await waitFor(() => {
      expect(screen.queryByText("Body")).not.toBeInTheDocument()
    })
  })

  it("invokes onOpenChange(true) when trigger is clicked from closed state", async () => {
    const onOpenChange = vi.fn()
    render(
      <Popover trigger={<button type="button">T</button>} onOpenChange={onOpenChange}>
        <p>c</p>
      </Popover>,
    )
    await userEvent.click(screen.getByRole("button", { name: "T" }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it("closes on Escape key (fires onEscapeKeyDown and onOpenChange(false))", async () => {
    const onEscapeKeyDown = vi.fn()
    const onOpenChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Popover
        trigger={<button type="button">T</button>}
        onEscapeKeyDown={onEscapeKeyDown}
        onOpenChange={onOpenChange}
      >
        <p>Body</p>
      </Popover>,
    )
    await user.click(screen.getByRole("button", { name: "T" }))
    expect(screen.getByText("Body")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    expect(onEscapeKeyDown).toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenCalledWith(false)
    await waitFor(() => {
      expect(screen.queryByText("Body")).not.toBeInTheDocument()
    })
  })

  it("closes on outside pointer interaction", async () => {
    const onPointerDownOutside = vi.fn()
    const user = userEvent.setup()
    render(
      <div>
        <button type="button" data-testid="outside">
          Outside
        </button>
        <Popover
          trigger={<button type="button">T</button>}
          onPointerDownOutside={onPointerDownOutside}
        >
          <p>Body</p>
        </Popover>
      </div>,
    )
    await user.click(screen.getByRole("button", { name: "T" }))
    expect(screen.getByText("Body")).toBeInTheDocument()
    await user.click(screen.getByTestId("outside"))
    expect(onPointerDownOutside).toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.queryByText("Body")).not.toBeInTheDocument()
    })
  })

  it("propagates side prop to data-side on the content", async () => {
    render(
      <Popover trigger={<button type="button">T</button>} side="bottom">
        <p>c</p>
      </Popover>,
    )
    await userEvent.click(screen.getByRole("button", { name: "T" }))
    const content = document.querySelector('[data-slot="popover-content"]')
    // Radix Popper writes the resolved side; in jsdom there is no flip so it
    // matches the requested side.
    expect(content).toHaveAttribute("data-side", "bottom")
  })

  it("forwards align='end' to data-align", async () => {
    render(
      <Popover trigger={<button type="button">T</button>} align="end">
        <p>c</p>
      </Popover>,
    )
    await userEvent.click(screen.getByRole("button", { name: "T" }))
    const content = document.querySelector('[data-slot="popover-content"]')
    expect(content).toHaveAttribute("data-align", "end")
  })

  it("stamps data-state='open' on the trigger when the popover opens", async () => {
    render(
      <Popover trigger={<button type="button">T</button>}>
        <p>c</p>
      </Popover>,
    )
    const trigger = screen.getByRole("button", { name: "T" })
    expect(trigger).toHaveAttribute("data-state", "closed")
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute("data-state", "open")
  })

  it("returns focus to the trigger when the popover closes", async () => {
    const user = userEvent.setup()
    render(
      <Popover trigger={<button type="button">T</button>}>
        <p>Body</p>
      </Popover>,
    )
    const trigger = screen.getByRole("button", { name: "T" })
    await user.click(trigger)
    expect(screen.getByText("Body")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => {
      expect(trigger).toHaveFocus()
    })
  })

  it("respects defaultOpen for the uncontrolled mode", () => {
    render(
      <Popover trigger={<button type="button">T</button>} defaultOpen>
        <p>InitiallyOpen</p>
      </Popover>,
    )
    expect(screen.getByText("InitiallyOpen")).toBeInTheDocument()
  })
})

// Complement of the Chromium test (overlays.spec.ts, "tall content stops at
// the room left on screen"): the content takes Radix's available height.
describe("Popover height", () => {
  it("is capped at the room Radix measures, and scrolls", () => {
    render(
      <Popover open trigger={<button type="button">Abrir</button>} aria-label="Colunas">
        conteúdo
      </Popover>,
    )
    expect(screen.getByRole("dialog", { name: "Colunas" })).toHaveClass(
      "max-h-(--radix-popover-content-available-height)",
      "overflow-y-auto",
    )
  })
})

// `trigger` is optional, but without it the content had nothing to point at:
// Radix left it at translate(0, -200%), above the screen, and focused it.
describe("Popover anchor", () => {
  it("renders the anchor element in place, with no trigger behaviour", async () => {
    const onOpenChange = vi.fn()
    render(
      <Popover
        open={false}
        onOpenChange={onOpenChange}
        anchor={<span data-testid="ancora">Unidade 101</span>}
        aria-label="Detalhes"
      >
        conteúdo
      </Popover>,
    )
    const anchor = screen.getByTestId("ancora")
    expect(anchor).toHaveTextContent("Unidade 101")
    expect(anchor).not.toHaveAttribute("aria-haspopup")
    await userEvent.click(anchor)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("opens by `open` next to the anchor", () => {
    render(
      <Popover open anchor={<span>Unidade 101</span>} aria-label="Detalhes">
        conteúdo
      </Popover>,
    )
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toHaveTextContent("conteúdo")
  })

  it("returns focus to the opener on Escape and opens again", async () => {
    const user = userEvent.setup()
    function Page() {
      const [open, setOpen] = React.useState(false)
      return (
        <div>
          <Popover
            open={open}
            onOpenChange={setOpen}
            anchor={<span>Unidade 101</span>}
            aria-label="Detalhes"
          >
            conteúdo
          </Popover>
          <button type="button" onClick={() => setOpen(true)}>
            Ver detalhes
          </button>
        </div>
      )
    }
    render(<Page />)
    const opener = screen.getByRole("button", { name: "Ver detalhes" })
    opener.focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    await waitFor(() => expect(opener).toHaveFocus())
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument()
  })

  // A modal popover makes the page inert: a click outside lands on nothing
  // that takes focus, so focus goes back to the trigger (or the opener), as
  // on Escape. It used to fall to <body>, the top of the page.
  it("modal: an outside click returns focus to the trigger", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(
      <div>
        <p>Lista de leads</p>
        <Popover modal trigger={<button type="button">Filtros</button>}>
          conteúdo
        </Popover>
      </div>,
    )
    const trigger = screen.getByRole("button", { name: "Filtros" })
    trigger.focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeInTheDocument()
    await user.click(screen.getByText("Lista de leads"))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("modal: an outside click returns focus to the opener of an anchored popover", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    function Page() {
      const [open, setOpen] = React.useState(false)
      return (
        <div>
          <p>Lista de unidades</p>
          <Popover
            modal
            open={open}
            onOpenChange={setOpen}
            anchor={<span>Unidade 101</span>}
            aria-label="Detalhes"
          >
            conteúdo
          </Popover>
          <button type="button" onClick={() => setOpen(true)}>
            Ver detalhes
          </button>
        </div>
      )
    }
    render(<Page />)
    const opener = screen.getByRole("button", { name: "Ver detalhes" })
    opener.focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument()
    await user.click(screen.getByText("Lista de unidades"))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    await waitFor(() => expect(opener).toHaveFocus())
  })

  it("not modal: focus stays where the outside click put it", async () => {
    const user = userEvent.setup()
    function Page() {
      const [open, setOpen] = React.useState(false)
      return (
        <div>
          <Popover
            open={open}
            onOpenChange={setOpen}
            anchor={<span>Unidade 101</span>}
            aria-label="Detalhes"
          >
            conteúdo
          </Popover>
          <button type="button" onClick={() => setOpen(true)}>
            Ver detalhes
          </button>
          <button type="button">Exportar</button>
        </div>
      )
    }
    render(<Page />)
    screen.getByRole("button", { name: "Ver detalhes" }).focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("dialog", { name: "Detalhes" })).toBeInTheDocument()
    const other = screen.getByRole("button", { name: "Exportar" })
    await user.click(other)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(other).toHaveFocus()
  })

  it("warns in development when there is neither trigger nor anchor", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Popover open aria-label="Solto">
        conteúdo
      </Popover>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Popover]"))
    warn.mockRestore()
  })

  it("does not warn with a trigger", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Popover open trigger={<button type="button">Abrir</button>} aria-label="Ok">
        conteúdo
      </Popover>,
    )
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("[Popover]"))
    warn.mockRestore()
  })
})

// The content is a role="dialog", and a dialog needs a name; nothing asked
// for one.
describe("Popover name", () => {
  it("without a name of its own, it is named by its trigger", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Popover open trigger={<button type="button">Filtros</button>}>
        conteúdo
      </Popover>,
    )
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeInTheDocument()
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it("keeps a trigger's own id", () => {
    render(
      <Popover
        open
        trigger={
          <button type="button" id="meu-gatilho">
            Filtros
          </button>
        }
      >
        conteúdo
      </Popover>,
    )
    expect(screen.getByRole("button", { name: "Filtros" })).toHaveAttribute("id", "meu-gatilho")
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-labelledby", "meu-gatilho")
  })

  it.each([
    [{ "aria-label": "Cidades" }, "Cidades"],
    [{ "aria-labelledby": "titulo" }, "Título"],
  ])("its own name wins (%o)", (name, expected) => {
    render(
      <>
        <h2 id="titulo">Título</h2>
        <Popover open trigger={<button type="button">Abrir</button>} {...name}>
          conteúdo
        </Popover>
      </>,
    )
    expect(screen.getByRole("dialog", { name: expected })).toBeInTheDocument()
  })

  it("warns in development when there is neither a name nor a trigger", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <Popover open anchor={<span>Unidade 101</span>}>
        conteúdo
      </Popover>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("aria-label"))
    warn.mockRestore()
  })
})

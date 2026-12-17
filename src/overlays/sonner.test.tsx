import { readFileSync } from "node:fs"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Toaster, toast } from "./sonner"

// Sonner persists state across renders via a module-level store. Clear every
// active toast after each test so failures don't leak into the next.
afterEach(() => {
  act(() => {
    toast.dismiss()
  })
})

describe("Toaster", () => {
  it("mounts without crashing", () => {
    const { container } = render(<Toaster />)
    expect(container).toBeTruthy()
  })

  it("renders into the DOM after a toast is dispatched", async () => {
    render(<Toaster />)
    // Sonner lazy-mounts its container — fire a toast to force render.
    toast.success("hello")
    expect(await screen.findByText("hello")).toBeInTheDocument()
  })

  it("renders a success toast with data-type='success'", async () => {
    render(<Toaster />)
    toast.success("success-msg")
    const text = await screen.findByText("success-msg")
    const toastEl = text.closest("[data-sonner-toast]")
    expect(toastEl).toHaveAttribute("data-type", "success")
  })

  it("renders an error toast with data-type='error'", async () => {
    render(<Toaster />)
    toast.error("error-msg")
    const text = await screen.findByText("error-msg")
    const toastEl = text.closest("[data-sonner-toast]")
    expect(toastEl).toHaveAttribute("data-type", "error")
  })

  it("renders a warning toast with data-type='warning'", async () => {
    render(<Toaster />)
    toast.warning("warn-msg")
    const text = await screen.findByText("warn-msg")
    const toastEl = text.closest("[data-sonner-toast]")
    expect(toastEl).toHaveAttribute("data-type", "warning")
  })

  it("renders an info toast with data-type='info'", async () => {
    render(<Toaster />)
    toast.info("info-msg")
    const text = await screen.findByText("info-msg")
    const toastEl = text.closest("[data-sonner-toast]")
    expect(toastEl).toHaveAttribute("data-type", "info")
  })

  it("uses the system font on the toaster", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8")
    expect(css).toMatch(
      /\[data-sonner-toaster\]\[data-sonner-theme\]\s*\{\s*font-family:\s*var\(--font-sans\);/,
    )
  })

  it("fixes the toaster position to bottom-right", async () => {
    render(<Toaster />)
    toast("pos-default")
    await screen.findByText("pos-default")
    const toaster = document.querySelector("[data-sonner-toaster]")
    expect(toaster).toHaveAttribute("data-y-position", "bottom")
    expect(toaster).toHaveAttribute("data-x-position", "right")
  })

  it("toggles rich-colors on individual toasts when richColors is enabled", async () => {
    render(<Toaster richColors />)
    toast.success("rich-msg")
    const text = await screen.findByText("rich-msg")
    const toastEl = text.closest("[data-sonner-toast]")
    expect(toastEl).toHaveAttribute("data-rich-colors", "true")
    expect(toastEl).toHaveClass("group/toast")
  })

  it("maps Sonner's status colours to the strong fills of the palette", async () => {
    render(<Toaster richColors />)
    toast.success("fill-msg")
    const text = await screen.findByText("fill-msg")
    const toaster = text.closest("[data-sonner-toaster]") as HTMLElement
    expect(toaster.style.getPropertyValue("--success-bg")).toBe("var(--success)")
    expect(toaster.style.getPropertyValue("--success-text")).toBe("var(--success-foreground)")
    expect(toaster.style.getPropertyValue("--warning-text")).toBe("var(--warning-foreground)")
    expect(toaster.style.getPropertyValue("--error-bg")).toBe("var(--destructive)")
    expect(toaster.style.getPropertyValue("--info-bg")).toBe("var(--info)")
    expect(toaster.style.zIndex).toBe("var(--z-toast)")
  })

  it("strips style and className smuggled into imperative toast() options", async () => {
    render(<Toaster />)
    const smuggled = { className: "hack-toast", style: { background: "hotpink" } }
    toast.success("sanitized-msg", smuggled as Record<string, unknown>)
    const text = await screen.findByText("sanitized-msg")
    const toastEl = text.closest("[data-sonner-toast]") as HTMLElement
    expect(toastEl).not.toHaveClass("hack-toast")
    expect(toastEl.style.background).toBe("")
  })

  it("drops position, icon, colours, button styles and a toasterId given at runtime", async () => {
    render(<Toaster />)
    const smuggled = {
      position: "top-left",
      icon: <span data-testid="icone-do-app" />,
      invert: true,
      richColors: true,
      toasterId: "outro",
      actionButtonStyle: { background: "hotpink" },
      cancelButtonStyle: { background: "hotpink" },
      action: { label: "Desfazer", onClick: () => {}, actionButtonStyle: { color: "red" } },
    }
    act(() => {
      toast.success("fechado", smuggled as Record<string, unknown>)
    })
    const text = await screen.findByText("fechado")
    const toastEl = text.closest("[data-sonner-toast]") as HTMLElement
    // Still in the one bottom-right region, not a new top-left one.
    expect(document.querySelectorAll("[data-sonner-toaster]")).toHaveLength(1)
    expect(toastEl.closest("[data-sonner-toaster]")).toHaveAttribute("data-y-position", "bottom")
    expect(toastEl).not.toHaveAttribute("data-invert", "true")
    expect(toastEl).not.toHaveAttribute("data-rich-colors", "true")
    expect(screen.queryByTestId("icone-do-app")).toBeNull()
    const undo = screen.getByRole("button", { name: "Desfazer" })
    expect(undo.style.background).toBe("")
    expect(undo.style.color).toBe("")
  })

  it("drops a JSX message, description or action, with a warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Toaster />)
    act(() => {
      toast("texto", {
        description: (<b className="hack">negrito</b>) as unknown as string,
        action: (<button type="button">jsx</button>) as unknown as {
          label: string
          onClick: () => void
        },
      })
    })
    await screen.findByText("texto")
    expect(screen.queryByText("negrito")).toBeNull()
    expect(screen.queryByRole("button", { name: "jsx" })).toBeNull()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[toast]"))
    warn.mockRestore()
  })

  it("dismisses a toast by id via toast.dismiss(id)", async () => {
    render(<Toaster />)
    let id: string | number = ""
    act(() => {
      id = toast("bye-msg")
    })
    await screen.findByText("bye-msg")
    act(() => {
      toast.dismiss(id)
    })
    await waitFor(() => {
      expect(screen.queryByText("bye-msg")).not.toBeInTheDocument()
    })
  })

  describe("errors stay, every toast can be closed, labels in Portuguese", () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    const waitPastLifetime = () =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(10_000)
      })

    it("toast.error stays until it is closed; the other types still expire", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      render(<Toaster />)
      act(() => {
        toast.error("erro-fica")
        toast.success("sucesso-sai")
      })
      await screen.findByText("erro-fica")
      await screen.findByText("sucesso-sai")
      await waitPastLifetime()
      expect(screen.getByText("erro-fica")).toBeInTheDocument()
      expect(screen.queryByText("sucesso-sai")).not.toBeInTheDocument()
    })

    it("dismissible: false has no X and no timer, and stays until toast.dismiss(id)", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Toaster />)
      act(() => {
        toast("Enviando o lote…", {
          id: "lote",
          dismissible: false,
          cancel: { label: "Agora não", onClick: () => {} },
        })
      })
      const message = await screen.findByText("Enviando o lote…")
      const item = message.closest("[data-sonner-toast]") as HTMLElement
      expect(within(item).queryByRole("button", { name: "Fechar" })).toBeNull()
      expect(within(item).queryByRole("button", { name: "Agora não" })).toBeNull()
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("dismissible: false"))
      await waitPastLifetime()
      expect(screen.getByText("Enviando o lote…")).toBeInTheDocument()
      act(() => {
        toast.dismiss("lote")
      })
      await waitFor(() => expect(screen.queryByText("Enviando o lote…")).not.toBeInTheDocument())
      warn.mockRestore()
    })

    it("an explicit duration on toast.error still wins", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      render(<Toaster />)
      act(() => {
        toast.error("erro-com-prazo", { duration: 3000 })
      })
      await screen.findByText("erro-com-prazo")
      await waitPastLifetime()
      expect(screen.queryByText("erro-com-prazo")).not.toBeInTheDocument()
    })

    it("the error of toast.promise stays too, its success does not", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      render(<Toaster />)
      act(() => {
        toast.promise(Promise.reject(new Error("x")), {
          loading: "enviando-1",
          error: (e: Error) => `falhou-${e.message}`,
        })
        toast.promise(Promise.resolve("ok"), { loading: "enviando-2", success: "foi" })
      })
      await screen.findByText("falhou-x")
      await screen.findByText("foi")
      await waitPastLifetime()
      expect(screen.getByText("falhou-x")).toBeInTheDocument()
      expect(screen.queryByText("foi")).not.toBeInTheDocument()
    })

    it("an extended error result of toast.promise keeps its own options", async () => {
      render(<Toaster />)
      act(() => {
        toast.promise(Promise.reject(new Error("x")), {
          loading: "enviando-3",
          error: { message: "falhou-estendido", description: "detalhe-estendido" },
        })
      })
      expect(await screen.findByText("falhou-estendido")).toBeInTheDocument()
      expect(screen.getByText("detalhe-estendido")).toBeInTheDocument()
    })

    it("strips style and className from toast.promise results", async () => {
      render(<Toaster />)
      act(() => {
        const smuggled = {
          className: "hack-top",
          style: { background: "hotpink" },
          success: {
            message: "promise-sanitized",
            className: "hack-success",
            style: { background: "hotpink" },
          },
        }
        toast.promise(Promise.resolve("ok"), smuggled as Record<string, unknown>)
      })
      const text = await screen.findByText("promise-sanitized")
      const toastEl = text.closest("[data-sonner-toast]") as HTMLElement
      expect(toastEl).not.toHaveClass("hack-top")
      expect(toastEl).not.toHaveClass("hack-success")
      expect(toastEl.style.background).toBe("")
    })

    it("shows a close button by default, labelled in Portuguese", async () => {
      render(<Toaster />)
      toast("com-x")
      await screen.findByText("com-x")
      expect(screen.getByRole("button", { name: "Fechar notificação" })).toBeInTheDocument()
      expect(screen.queryByLabelText("Close toast")).not.toBeInTheDocument()
    })

    it("closeButton={false} still hides it", async () => {
      render(<Toaster closeButton={false} />)
      toast("sem-x")
      await screen.findByText("sem-x")
      expect(screen.queryByRole("button", { name: "Fechar notificação" })).not.toBeInTheDocument()
    })

    it("names the notification region in Portuguese, with the shortcut", async () => {
      render(<Toaster />)
      toast("regiao")
      await screen.findByText("regiao")
      const region = document.querySelector("section[aria-live]") as HTMLElement
      expect(region.getAttribute("aria-label")).toMatch(/^Notificações /)
      expect(region.getAttribute("aria-label")).not.toMatch(/Notifications/)
    })

    it("overrides region and close labels via labels prop", async () => {
      render(<Toaster labels={{ region: "Avisos", close: "Dispensar aviso" }} />)
      toast("rotulos")
      await screen.findByText("rotulos")
      expect(screen.getByRole("button", { name: "Dispensar aviso" })).toBeInTheDocument()
      expect(document.querySelector("section[aria-live]")?.getAttribute("aria-label")).toMatch(
        /^Avisos /,
      )
    })
  })

  it("renders a close button when closeButton is enabled and clicking it dismisses", async () => {
    render(<Toaster closeButton />)
    toast("with-close")
    await screen.findByText("with-close")
    const closeBtn = await screen.findByLabelText("Fechar notificação")
    fireEvent.click(closeBtn)
    await waitFor(() => {
      expect(screen.queryByText("with-close")).not.toBeInTheDocument()
    })
  })

  it("resolves toast.promise from loading to success", async () => {
    render(<Toaster />)
    let resolveFn: (value: string) => void = () => {}
    const promise = new Promise<string>((res) => {
      resolveFn = res
    })
    act(() => {
      toast.promise(promise, {
        loading: "loading-msg",
        success: (v) => `done-${v}`,
        error: "err",
      })
    })
    expect(await screen.findByText("loading-msg")).toBeInTheDocument()
    await act(async () => {
      resolveFn("ok")
      await promise
    })
    expect(await screen.findByText("done-ok")).toBeInTheDocument()
  })

  it("queues multiple toasts without unmounting earlier ones", async () => {
    render(<Toaster />)
    act(() => {
      toast("first")
      toast("second")
      toast("third")
    })
    await screen.findByText("first")
    await screen.findByText("second")
    await screen.findByText("third")
    expect(screen.getByText("first")).toBeInTheDocument()
    expect(screen.getByText("second")).toBeInTheDocument()
    expect(screen.getByText("third")).toBeInTheDocument()
  })

  describe("one toaster at a time", () => {
    it("a second Toaster warns and every toast still shows once", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <Toaster />
          <Toaster />
        </>,
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Toaster]"))
      act(() => {
        toast("uma vez")
      })
      await screen.findByText("uma vez")
      expect(screen.getAllByText("uma vez")).toHaveLength(1)
      expect(document.querySelectorAll("[data-sonner-toaster]")).toHaveLength(1)
      warn.mockRestore()
    })

    it("the one left takes over when the first unmounts", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      function App({ first }: { first: boolean }) {
        return (
          <>
            {first ? <Toaster key="a" /> : null}
            <Toaster key="b" />
          </>
        )
      }
      const { rerender } = render(<App first />)
      rerender(<App first={false} />)
      act(() => {
        toast("depois")
      })
      expect(await screen.findByText("depois")).toBeInTheDocument()
      expect(screen.getAllByText("depois")).toHaveLength(1)
      warn.mockRestore()
    })

    it("hands over when the first Toaster unmounts without rendering its sibling", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      function First() {
        const [shown, setShown] = React.useState(true)
        return (
          <>
            <button type="button" onClick={() => setShown(false)}>
              Remover primeiro
            </button>
            {shown && <Toaster />}
          </>
        )
      }
      render(
        <>
          <First />
          <Toaster />
        </>,
      )
      fireEvent.click(screen.getByRole("button", { name: "Remover primeiro" }))
      act(() => {
        toast("sozinho")
      })
      expect(await screen.findByText("sozinho")).toBeInTheDocument()
      warn.mockRestore()
    })
  })
})

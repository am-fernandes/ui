import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { LinkProvider } from "@/lib/render-link"
import { libraryClass } from "../overlays/_internal/library-class"
import { DropdownMenu } from "../overlays/dropdown-menu"
import { ButtonWithClass, buttonVariants } from "./_internal/button-with-class"
import { Button, defaultButtonLabels } from "./button"

describe("Button", () => {
  it("renders children as accessible name", () => {
    render(<Button>Salvar</Button>)
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument()
  })

  it("applies destructive variant class", () => {
    render(<Button variant="destructive">Excluir</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-destructive")
  })

  // Focus kept in a real browser, the width and the Enter key in a text field
  // are asserted by tests/e2e/primitives.spec.ts.
  describe("loading", () => {
    const announcer = () => document.querySelector('[data-slot="live-announcer"]')
    // The page keeps one announcer: start each test without the last message.
    beforeEach(() => announcer()?.remove())

    it("is busy and unavailable, but not natively disabled, so it keeps the focus", () => {
      const { rerender } = render(<Button>Salvar</Button>)
      const btn = screen.getByRole("button", { name: "Salvar" })
      btn.focus()
      rerender(<Button loading>Salvar</Button>)
      expect(btn).not.toHaveAttribute("disabled")
      expect(btn).toHaveAttribute("aria-disabled", "true")
      expect(btn).toHaveAttribute("aria-busy", "true")
      expect(btn).toHaveAttribute("data-loading")
      expect(btn).toHaveFocus()
    })

    it("carries none of that when it is not loading", () => {
      render(<Button loading={false}>Salvar</Button>)
      const btn = screen.getByRole("button", { name: "Salvar" })
      expect(btn).not.toHaveAttribute("aria-disabled")
      expect(btn).not.toHaveAttribute("aria-busy")
      expect(btn).not.toHaveAttribute("data-loading")
      expect(btn.querySelector('[data-slot="button-spinner"]')).toBeNull()
    })

    it("shows the spinner over the label, which keeps its place and stays the name", () => {
      render(<Button loading>Salvar proposta</Button>)
      const btn = screen.getByRole("button", { name: "Salvar proposta" })
      const spinner = btn.querySelector('[data-slot="button-spinner"]')
      expect(spinner).toHaveAttribute("aria-hidden", "true")
      expect(spinner?.querySelector("svg.animate-spin")).toBeInTheDocument()
      // The label is still laid out (it gives the button its width), only unseen.
      const content = btn.querySelector('[data-slot="button-content"]')
      expect(content).toHaveTextContent("Salvar proposta")
      expect(content).toHaveClass("opacity-0")
    })

    it("ignores clicks, Enter and Space", async () => {
      const onClick = vi.fn()
      render(
        <Button loading onClick={onClick}>
          Salvar
        </Button>,
      )
      const btn = screen.getByRole("button", { name: "Salvar" })
      await userEvent.click(btn)
      btn.focus()
      await userEvent.keyboard("{Enter}")
      await userEvent.keyboard(" ")
      expect(onClick).not.toHaveBeenCalled()
    })

    it("does not submit the form while loading", async () => {
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit" loading>
            Salvar
          </Button>
        </form>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Salvar" }))
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it("does not let the click reach a row or a card around it", async () => {
      const onRowClick = vi.fn()
      render(
        // biome-ignore lint/a11y/useKeyWithClickEvents: only the bubbling matters here.
        <div onClick={onRowClick}>
          <Button loading>Salvar</Button>
        </div>,
      )
      await userEvent.click(screen.getByRole("button", { name: "Salvar" }))
      expect(onRowClick).not.toHaveBeenCalled()
    })

    it("announces that it started loading, once, and not on mount", async () => {
      const { rerender } = render(<Button loading>Já carregando</Button>)
      await new Promise((resolve) => setTimeout(resolve, 150))
      expect(announcer()?.textContent ?? "").toBe("")

      rerender(<Button loading={false}>Salvar</Button>)
      rerender(<Button loading>Salvar</Button>)
      await waitFor(() => expect(announcer()).toHaveTextContent("Carregando…"))
      // Polite, and no `role="status"`: it must not show up in a consumer's
      // getByRole("status").
      expect(announcer()).toHaveAttribute("aria-live", "polite")
      expect(screen.queryByRole("status")).not.toBeInTheDocument()
    })

    it("announces with the label the product gives", async () => {
      const { rerender } = render(<Button labels={{ loading: "Salvando proposta" }}>Salvar</Button>)
      rerender(
        <Button loading labels={{ loading: "Salvando proposta" }}>
          Salvar
        </Button>,
      )
      await waitFor(() => expect(announcer()).toHaveTextContent("Salvando proposta"))
      expect(defaultButtonLabels.loading).toBe("Carregando…")
    })

    it("stays natively disabled when `disabled` is passed as well", () => {
      render(
        <Button loading disabled>
          Salvar
        </Button>,
      )
      const btn = screen.getByRole("button", { name: "Salvar" })
      expect(btn).toBeDisabled()
      expect(btn).toHaveAttribute("aria-busy", "true")
    })
  })

  it("fires onClick when enabled", async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("disabled prevents click", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Click
      </Button>,
    )
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).not.toHaveBeenCalled()
  })

  describe("inside a form", () => {
    function renderForm(children: React.ReactNode) {
      const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault())
      render(<form onSubmit={onSubmit}>{children}</form>)
      return onSubmit
    }

    it("does not submit unless asked to: the default type is button", async () => {
      const onClick = vi.fn()
      const onSubmit = renderForm(<Button onClick={onClick}>Cancelar</Button>)
      const button = screen.getByRole("button", { name: "Cancelar" })
      expect(button).toHaveAttribute("type", "button")
      await userEvent.click(button)
      expect(onClick).toHaveBeenCalledOnce()
      expect(onSubmit).not.toHaveBeenCalled()
    })

    it("submits with type=submit", async () => {
      const onSubmit = renderForm(<Button type="submit">Salvar</Button>)
      await userEvent.click(screen.getByRole("button", { name: "Salvar" }))
      expect(onSubmit).toHaveBeenCalledOnce()
    })

    it("resets with type=reset", () => {
      renderForm(<Button type="reset">Limpar</Button>)
      expect(screen.getByRole("button", { name: "Limpar" })).toHaveAttribute("type", "reset")
    })

    it("puts no type on the link when href is provided", () => {
      renderForm(<Button href="/x">link</Button>)
      expect(screen.getByRole("link", { name: "link" })).not.toHaveAttribute("type")
    })
  })

  // The measured heights (32, 40 and 44px, border included, in every variant)
  // are asserted in a real browser by tests/e2e/control-size.spec.ts.
  describe("size", () => {
    const VARIANTS = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const

    it("takes the height of the shared control sizes, md by default", () => {
      const { rerender } = render(<Button>x</Button>)
      const button = () => screen.getByRole("button")
      expect(button()).toHaveClass("h-control-md", "px-3")
      expect(button().className).not.toMatch(/(^|\s)py-/)

      rerender(<Button size="sm">x</Button>)
      expect(button()).toHaveClass("h-control-sm", "px-2.5")
      expect(button()).not.toHaveClass("h-control-md")

      rerender(<Button size="lg">x</Button>)
      expect(button()).toHaveClass("h-control-lg", "px-4")
    })

    it.each(VARIANTS)("gives the %s variant the same box, border included", (variant) => {
      render(<Button variant={variant}>x</Button>)
      expect(screen.getByRole("button")).toHaveClass("h-control-md", "border")
    })

    it("draws the border only on outline", () => {
      const { rerender } = render(<Button variant="outline">x</Button>)
      expect(screen.getByRole("button")).toHaveClass("border-input")
      expect(screen.getByRole("button")).not.toHaveClass("border-transparent")
      rerender(<Button>x</Button>)
      expect(screen.getByRole("button")).toHaveClass("border-transparent")
    })

    it("spans the container width without flex-1 (so flex-col height stays 40px)", () => {
      render(<Button width="full">x</Button>)
      const button = screen.getByRole("button")
      expect(button).toHaveClass("w-full", "min-w-0")
      expect(button).not.toHaveClass("flex-1")
    })

    it("truncates long labels on a single line without wrapping", () => {
      render(<Button truncate>Enviar proposta comercial para análise</Button>)
      const button = screen.getByRole("button", {
        name: "Enviar proposta comercial para análise",
      })
      expect(button).toHaveClass("max-w-full", "min-w-0")
      const label = button.querySelector('[data-slot="button-label"]')
      expect(label).toHaveClass("min-w-0", "truncate")
    })

    it("drops className and style smuggled at runtime", () => {
      const smuggled = { className: "bg-pink-500", style: { color: "red" } }
      render(<Button {...(smuggled as Record<string, unknown>)}>x</Button>)
      const button = screen.getByRole("button")
      expect(button).not.toHaveClass("bg-pink-500")
      expect(button.getAttribute("style")).toBeNull()
    })

    it("drops internalClassName smuggled at runtime", () => {
      const smuggled = { internalClassName: "bg-pink-500" }
      render(<Button {...(smuggled as Record<string, unknown>)}>x</Button>)
      expect(screen.getByRole("button")).not.toHaveClass("bg-pink-500")
    })

    // The library paints its own compositions (a calendar day, a pending
    // confirm) under a symbol only it holds; no string key reaches the class.
    it("takes the library's classes only under its symbol, never from the public Button", () => {
      render(
        <>
          <ButtonWithClass {...{ [libraryClass]: "size-9" }}>lib</ButtonWithClass>
          <Button {...({ [libraryClass]: "bg-pink-500", libraryClass: "bg-pink-500" } as object)}>
            app
          </Button>
        </>,
      )
      expect(screen.getByRole("button", { name: "lib" })).toHaveClass("size-9")
      expect(screen.getByRole("button", { name: "app" })).not.toHaveClass("bg-pink-500")
    })

    it("buttonVariants() alone is the md button, with one border colour per variant", () => {
      expect(buttonVariants().split(" ")).toEqual(
        expect.arrayContaining(["h-control-md", "px-3", "border", "border-transparent"]),
      )
      const outline = buttonVariants({ variant: "outline", size: "sm" }).split(" ")
      expect(outline).toEqual(expect.arrayContaining(["h-control-sm", "border-input"]))
      // No tailwind-merge needed to tell which border colour wins.
      expect(outline).not.toContain("border-transparent")
    })
  })

  it("renders as a link when href is provided and supports renderLink", () => {
    const renderLink = vi.fn(
      ({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
        <a data-router-link="" data-to={href} href={href} {...props} />
      ),
    )
    render(
      <LinkProvider renderLink={renderLink}>
        <Button href="/x" target="_blank">
          link
        </Button>
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "link" })
    expect(link).toBeInTheDocument()
    expect(link.tagName).toBe("A")
    expect(link).toHaveAttribute("data-slot", "button")
    expect(link).toHaveAttribute("data-router-link")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("blocks unsafe href protocols and falls back to a button", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Button href="javascript:alert(1)">Evil</Button>)
    expect(screen.queryByRole("link")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Evil" })).toBeInTheDocument()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Button]"))
    warn.mockRestore()
  })

  // A link cannot be `disabled`: the attribute means nothing on <a>, and the
  // link stays clickable.
  describe("href, disabled or loading", () => {
    function renderLinkButton(props: { disabled?: boolean; loading?: boolean }) {
      const onButtonClick = vi.fn()
      render(
        <Button href="/propostas/1042" onClick={onButtonClick} {...props}>
          Abrir proposta
        </Button>,
      )
      return {
        link: screen.getByRole("link", { name: "Abrir proposta" }),
        onButtonClick,
      }
    }

    /** Clicks and reports whether the browser would have followed the link. */
    function followsLink(link: HTMLElement) {
      const event = new MouseEvent("click", { bubbles: true, cancelable: true })
      link.dispatchEvent(event)
      return !event.defaultPrevented
    }

    it("marks a disabled link as unavailable, with no `disabled` or `href` attribute", () => {
      const { link } = renderLinkButton({ disabled: true })
      expect(link).not.toHaveAttribute("disabled")
      expect(link).not.toHaveAttribute("href")
      expect(link).toHaveAttribute("aria-disabled", "true")
      expect(link).toHaveAttribute("data-disabled")
      expect(link).not.toHaveAttribute("aria-busy")
    })

    it("does not follow a disabled link and calls no click handler", () => {
      const { link, onButtonClick } = renderLinkButton({ disabled: true })
      expect(followsLink(link)).toBe(false)
      expect(onButtonClick).not.toHaveBeenCalled()
    })

    it("treats loading the same way, says it is busy and renders the spinner", () => {
      const { link, onButtonClick } = renderLinkButton({ loading: true })
      expect(link).not.toHaveAttribute("disabled")
      expect(link).not.toHaveAttribute("href")
      expect(link).toHaveAttribute("aria-disabled", "true")
      expect(link).toHaveAttribute("data-disabled")
      expect(link).toHaveAttribute("aria-busy", "true")
      expect(link.querySelector('[data-slot="button-spinner"]')).not.toBeNull()
      expect(followsLink(link)).toBe(false)
      expect(onButtonClick).not.toHaveBeenCalled()
    })

    it("stays reachable from the keyboard, so it can be found and read", async () => {
      const { link } = renderLinkButton({ disabled: true })
      await userEvent.tab()
      expect(link).toHaveFocus()
    })

    it("works as a plain link when it is neither", () => {
      const { link, onButtonClick } = renderLinkButton({})
      expect(link).not.toHaveAttribute("aria-disabled")
      expect(link).not.toHaveAttribute("data-disabled")
      expect(link).toHaveAttribute("href", "/propostas/1042")
      // jsdom does not navigate; the click only must not be cancelled.
      expect(followsLink(link)).toBe(true)
      expect(onButtonClick).toHaveBeenCalledOnce()
    })
  })

  it("uses the system focus ring, and its own hover and pressed tones on the primary", () => {
    render(<Button>x</Button>)
    expect(screen.getByRole("button")).toHaveClass(
      "focus-visible:focus-outline",
      "not-aria-disabled:hover:bg-primary-hover",
      "not-aria-disabled:active:bg-primary-pressed",
    )
  })

  it("keeps the state layer on the other variants", () => {
    render(<Button variant="outline">x</Button>)
    expect(screen.getByRole("button")).toHaveClass("state-layer", "bg-card", "text-foreground")
  })

  it("forwards ref", () => {
    let captured: HTMLButtonElement | null = null
    render(
      <Button
        ref={(el) => {
          captured = el
        }}
      >
        x
      </Button>,
    )
    expect(captured).toBeInstanceOf(HTMLButtonElement)
  })

  // The menu's trigger passes its own `data-disabled` (empty) down to the
  // button: the button's state wins.
  it("keeps data-disabled as the trigger of a DropdownMenu", () => {
    render(
      <DropdownMenu
        trigger={<Button disabled>Mais ações</Button>}
        items={[{ label: "Editar", onSelect: () => {} }]}
      />,
    )
    const button = screen.getByRole("button", { name: "Mais ações" })
    expect(button).toHaveAttribute("data-slot", "dropdown-menu-trigger")
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("data-disabled", "")
  })

  describe("text label and icon prop", () => {
    it("puts the icon before the label, hidden from screen readers", () => {
      render(<Button icon={<svg data-testid="icone" />}>Adicionar</Button>)
      const button = screen.getByRole("button", { name: "Adicionar" })
      const slot = button.querySelector('[data-slot="button-icon"]')
      expect(slot).toHaveAttribute("aria-hidden", "true")
      expect(slot).toContainElement(screen.getByTestId("icone"))
      expect(button.firstElementChild).toBe(slot)
    })

    it('puts the icon after the label with iconPosition="end"', () => {
      render(
        <Button icon={<svg />} iconPosition="end">
          Continuar
        </Button>,
      )
      const button = screen.getByRole("button", { name: "Continuar" })
      expect(button.lastElementChild).toHaveAttribute("data-slot", "button-icon")
    })

    it("keeps text built from pieces (`Cliques: {n}`, `{cond && …}`)", () => {
      const count = 3
      render(
        <Button>
          Cliques: {count}
          {false && " escondido"}
        </Button>,
      )
      expect(screen.getByRole("button", { name: "Cliques: 3" })).toBeInTheDocument()
    })

    it("drops elements given as children, with a warning", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const children = [<b key="b">negrito</b>, "Salvar"] as unknown as string
      render(<Button>{children}</Button>)
      expect(screen.queryByText("negrito")).toBeNull()
      expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument()
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Button] children must be text"))
      warn.mockRestore()
    })

    it("warns that a button with only an icon is an IconButton", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(<Button icon={<svg />} aria-label="Excluir" />)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("IconButton"))
      warn.mockRestore()
    })
  })
})

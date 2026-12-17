import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Input } from "./input"

describe("Input", () => {
  it("renders label associated with input", () => {
    render(<Input label="Nome" />)
    const input = screen.getByLabelText("Nome")
    expect(input).toBeInTheDocument()
    expect(input.tagName).toBe("INPUT")
  })

  it("renders description with aria-describedby wiring", () => {
    render(<Input label="E-mail" description="Não compartilharemos" />)
    const input = screen.getByLabelText("E-mail")
    const description = screen.getByText("Não compartilharemos")
    expect(input.getAttribute("aria-describedby")).toContain(description.id)
  })

  it("renders error message with role=alert", () => {
    render(<Input label="E-mail" error="Inválido" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Inválido")
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true")
  })

  it("hides label visually with labelPosition='hidden' but keeps it for AT", () => {
    render(<Input label="Busca" labelPosition="hidden" />)
    expect(screen.getByText("Busca")).toHaveClass("sr-only")
    expect(screen.getByLabelText("Busca")).toBeInTheDocument()
  })

  it("is required once: the native attribute says it, the asterisk only shows it", () => {
    render(<Input label="Nome" required />)
    const input = screen.getByRole("textbox")
    expect(input).toBeRequired()
    // Not "Nome obrigatório": a screen reader would say "required" twice.
    expect(input).toHaveAccessibleName("Nome")
    expect(document.querySelector('[data-slot="label-required"]')).toHaveTextContent("*")
  })

  it("renders leadingIcon inside the input wrapper", () => {
    render(<Input label="Busca" leadingIcon={<span data-testid="lead">L</span>} />)
    expect(screen.getByTestId("lead")).toBeInTheDocument()
  })

  it("renders trailingIcon inside the input wrapper", () => {
    render(
      <Input
        label="Senha"
        trailingIcon={
          <button type="button" data-testid="trail">
            show
          </button>
        }
      />,
    )
    expect(screen.getByTestId("trail")).toBeInTheDocument()
  })

  it("forwards onChange and value (controlled)", () => {
    const onChange = vi.fn()
    render(<Input label="X" value="abc" onChange={onChange} />)
    const input = screen.getByLabelText("X") as HTMLInputElement
    expect(input.value).toBe("abc")
    fireEvent.change(input, { target: { value: "abcd" } })
    expect(onChange).toHaveBeenCalled()
  })

  it("respects disabled and readOnly", () => {
    const { rerender } = render(<Input label="X" disabled />)
    expect(screen.getByLabelText("X")).toBeDisabled()
    rerender(<Input label="X" readOnly />)
    expect(screen.getByLabelText("X")).toHaveAttribute("readonly")
  })

  // The measured heights (32, 40 and 44px, border included) are asserted in a
  // real browser by tests/e2e/control-size.spec.ts.
  describe("size", () => {
    const wrapper = () => document.querySelector('[data-slot="input-wrapper"]') as HTMLElement

    it("gives the bordered box the shared control height, md by default", () => {
      const { rerender } = render(<Input label="X" />)
      expect(wrapper()).toHaveClass("h-control-md")
      expect(screen.getByLabelText("X")).toHaveClass("px-3", "h-full")
      // The height comes from the box, never from padding on the <input>.
      expect(screen.getByLabelText("X").className).not.toMatch(/(^|\s)py-/)

      rerender(<Input label="X" size="sm" />)
      expect(wrapper()).toHaveClass("h-control-sm")
      expect(screen.getByLabelText("X")).toHaveClass("px-2.5")

      rerender(<Input label="X" size="lg" />)
      expect(wrapper()).toHaveClass("h-control-lg")
      expect(screen.getByLabelText("X")).toHaveClass("px-4")
    })

    it("is our prop, not the native `size` attribute", () => {
      render(<Input label="X" size="sm" />)
      expect(screen.getByLabelText("X")).not.toHaveAttribute("size")
    })
  })

  // The look itself (fill, no hover ring) is measured in a real browser by
  // tests/e2e/primitives.spec.ts ("Input read-only").
  describe("readOnly", () => {
    const wrapper = () => document.querySelector('[data-slot="input-wrapper"]')

    it("is readable, focusable and submitted, but cannot be edited", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <Input label="Código" name="codigo" readOnly defaultValue="PRP-1042" />
        </form>,
      )
      const input = screen.getByRole("textbox", { name: "Código" })
      await user.click(input)
      expect(input).toHaveFocus()
      await user.type(input, "x")
      expect(input).toHaveValue("PRP-1042")
      const form = screen.getByTestId("form") as HTMLFormElement
      expect(new FormData(form).get("codigo")).toBe("PRP-1042")
      expect(wrapper()).toHaveAttribute("data-readonly")
    })

    it("is not marked read-only when it is disabled: disabled wins", () => {
      render(<Input label="Código" readOnly disabled defaultValue="PRP-1042" />)
      expect(wrapper()).not.toHaveAttribute("data-readonly")
    })

    it("is not marked read-only by default", () => {
      render(<Input label="Código" />)
      expect(wrapper()).not.toHaveAttribute("data-readonly")
    })
  })

  describe("layout and style isolation", () => {
    it("gives the field shell w-full and min-w-0 without flex-1", () => {
      render(<Input label="Busca" />)
      const field = document.querySelector('[data-slot="field-shell"]')
      expect(field).toHaveClass("w-full", "min-w-0")
      expect(field).not.toHaveClass("flex-1")
    })

    it("ignores className and style smuggled at runtime", () => {
      const smuggled = { className: "bg-pink-500", style: { color: "red" } }
      render(<Input label="Busca" {...(smuggled as Record<string, unknown>)} />)
      const input = screen.getByRole("textbox", { name: "Busca" })
      expect(input).not.toHaveClass("bg-pink-500")
      expect(input.getAttribute("style")).toBeNull()
    })
  })

  describe("a click on the box", () => {
    it("on the leading icon focuses the field, as a click on the text would", async () => {
      const user = userEvent.setup()
      render(<Input label="Busca" leadingIcon={<svg data-testid="icon" />} />)
      await user.click(screen.getByTestId("icon"))
      expect(screen.getByRole("textbox")).toHaveFocus()
    })

    it("on the padding of the box focuses the field", async () => {
      const user = userEvent.setup()
      render(<Input label="Busca" trailingIcon={<svg data-testid="icon" />} />)
      await user.click(document.querySelector('[data-slot="input-wrapper"]') as HTMLElement)
      expect(screen.getByRole("textbox")).toHaveFocus()
    })

    it("on a button in a slot leaves the click to the button", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      render(
        <Input
          label="Senha"
          trailingIcon={
            <button type="button" onClick={onClick}>
              Mostrar
            </button>
          }
        />,
      )
      await user.click(screen.getByRole("button", { name: "Mostrar" }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(screen.getByRole("button", { name: "Mostrar" })).toHaveFocus()
    })

    it("does nothing when the field is disabled", async () => {
      const user = userEvent.setup()
      render(<Input label="Busca" disabled leadingIcon={<svg data-testid="icon" />} />)
      await user.click(screen.getByTestId("icon"))
      expect(screen.getByRole("textbox")).not.toHaveFocus()
    })
  })

  it("forwards ref to the input element", () => {
    let captured: HTMLInputElement | null = null
    render(
      <Input
        label="X"
        ref={(el) => {
          captured = el
        }}
      />,
    )
    expect(captured).toBeInstanceOf(HTMLInputElement)
  })

  describe("no browser-drawn pickers", () => {
    it.each(["date", "color", "range", "file", "number", "datetime-local"])(
      'type="%s" renders a text field and warns',
      (type) => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
        render(<Input label="Campo" type={type as "text"} />)
        expect(screen.getByLabelText("Campo")).toHaveAttribute("type", "text")
        expect(warn).toHaveBeenCalledWith(expect.stringContaining("[Input]"))
        warn.mockRestore()
      },
    )

    it.each(["text", "email", "password", "search", "tel", "url"] as const)(
      'keeps type="%s"',
      (type) => {
        render(<Input label="Campo" type={type} />)
        expect(screen.getByLabelText("Campo")).toHaveAttribute("type", type)
      },
    )

    it("drops list, which opens the browser's own suggestions", () => {
      const props = { list: "sugestoes" } as Record<string, unknown>
      render(<Input label="Campo" {...props} />)
      expect(screen.getByLabelText("Campo")).not.toHaveAttribute("list")
    })
  })

  it("sizes the slot icons to 16px, with no class from the app", () => {
    const { container } = render(
      <Input label="Busca" leadingIcon={<svg data-testid="lead" />} trailingIcon={<svg />} />,
    )
    for (const slot of ["input-leading", "input-trailing"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).toHaveClass("[&>svg]:size-4")
    }
  })
})

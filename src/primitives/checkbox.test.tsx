import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { Checkbox } from "./checkbox"

describe("Checkbox", () => {
  // `{...register("x")}` from react-hook-form spreads onChange, which never
  // fires on this button: the types refuse it.
  it("does not take onChange or onInput", () => {
    const handler = () => {}
    render(
      <>
        {/* @ts-expect-error — the value comes through onCheckedChange */}
        <Checkbox label="A" onChange={handler} />
        {/* @ts-expect-error — the value comes through onCheckedChange */}
        <Checkbox label="B" onInput={handler} />
      </>,
    )
    expect(screen.getAllByRole("checkbox")).toHaveLength(2)
  })

  it("renders the label associated with the checkbox", () => {
    render(<Checkbox label="Aceito" />)
    const box = screen.getByRole("checkbox", { name: "Aceito" })
    expect(box).toBeInTheDocument()
  })

  it("renders description", () => {
    render(<Checkbox label="Aceito" description="Você pode revogar." />)
    expect(screen.getByText("Você pode revogar.")).toBeInTheDocument()
  })

  it("renders error with role=alert", () => {
    render(<Checkbox label="X" error="Obrigatório" />)
    expect(screen.getByRole("alert")).toHaveTextContent("Obrigatório")
  })

  it("toggles on label click (implicit Radix label binding)", async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Aceito" onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByText("Aceito"))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it("respects disabled", () => {
    render(<Checkbox label="X" disabled />)
    expect(screen.getByRole("checkbox", { name: "X" })).toBeDisabled()
  })

  it("supports rich ReactNode label", () => {
    render(
      <Checkbox
        label={
          <>
            Aceito os <a href="/t">termos</a>
          </>
        }
      />,
    )
    expect(screen.getByRole("link", { name: "termos" })).toBeInTheDocument()
  })

  it("exposes the mixed state and shows a dash instead of a check", () => {
    const { container } = render(<Checkbox label="Todas" checked="indeterminate" />)
    const box = screen.getByRole("checkbox", { name: "Todas" })
    expect(box).toHaveAttribute("aria-checked", "mixed")
    expect(box).toHaveAttribute("data-state", "indeterminate")
    // os dois ícones existem; o CSS mostra o traço e esconde o check
    const icons = container.querySelectorAll("[data-slot=checkbox-indicator] svg")
    expect(icons).toHaveLength(2)
    expect(icons[0]).toHaveClass("group-data-[state=indeterminate]/indicator:hidden")
    expect(icons[1]).toHaveClass("group-data-[state=indeterminate]/indicator:block")
  })

  it("accepts the mixed state as the uncontrolled default", () => {
    render(<Checkbox label="Todas" defaultChecked="indeterminate" />)
    expect(screen.getByRole("checkbox", { name: "Todas" })).toHaveAttribute("aria-checked", "mixed")
  })

  it("always reports a boolean: a click on the mixed state checks the box", async () => {
    const onCheckedChange = vi.fn()
    render(
      <Checkbox label="Todas" defaultChecked="indeterminate" onCheckedChange={onCheckedChange} />,
    )
    await userEvent.click(screen.getByRole("checkbox", { name: "Todas" }))
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    await userEvent.click(screen.getByRole("checkbox", { name: "Todas" }))
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  // With no label the description was dropped, and aria-describedby pointed at
  // an id that was not in the page.
  it("shows the description and describes the box with it when there is no label", () => {
    render(<Checkbox aria-label="Selecionar linha" description="Proposta 1042" />)
    const box = screen.getByRole("checkbox", { name: "Selecionar linha" })
    expect(screen.getByText("Proposta 1042")).toBeInTheDocument()
    expect(box).toHaveAccessibleDescription("Proposta 1042")
  })

  // The minimum of CONTRIBUTING (step 6) for a control: keyboard, ref,
  // required, aria-describedby and the form.
  describe("as a form control", () => {
    it("toggles with Space from the keyboard", async () => {
      const user = userEvent.setup()
      render(<Checkbox label="Aceito" />)
      await user.tab()
      const box = screen.getByRole("checkbox", { name: "Aceito" })
      expect(box).toHaveFocus()
      await user.keyboard(" ")
      expect(box).toHaveAttribute("aria-checked", "true")
      await user.keyboard(" ")
      expect(box).toHaveAttribute("aria-checked", "false")
    })

    it("forwards the ref to the box", () => {
      const ref = React.createRef<HTMLButtonElement>()
      render(<Checkbox label="Aceito" ref={ref} />)
      expect(ref.current).toBe(screen.getByRole("checkbox"))
    })

    it("is required on the control and blocks the form until checked", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <Checkbox label="Aceito os termos" name="termos" required />
        </form>,
      )
      const box = screen.getByRole("checkbox", { name: "Aceito os termos" })
      expect(box).toHaveAttribute("aria-required", "true")
      const form = screen.getByTestId("form") as HTMLFormElement
      expect(form.checkValidity()).toBe(false)
      await user.click(box)
      expect(form.checkValidity()).toBe(true)
      expect(new FormData(form).get("termos")).toBe("on")
    })

    it("is described by its description, its error and the consumer's ids", () => {
      render(
        <>
          <Checkbox
            label="Aceito"
            description="Você pode revogar."
            error="Obrigatório"
            aria-describedby="extra"
          />
          <p id="extra">Veja a política.</p>
        </>,
      )
      expect(screen.getByRole("checkbox")).toHaveAccessibleDescription(
        "Você pode revogar. Obrigatório Veja a política.",
      )
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true")
    })

    it("goes back to its default on a form reset", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <Checkbox label="Aceito" name="aceito" />
        </form>,
      )
      const box = screen.getByRole("checkbox")
      await user.click(box)
      act(() => (screen.getByTestId("form") as HTMLFormElement).reset())
      await waitFor(() => expect(box).toHaveAttribute("aria-checked", "false"))
    })
  })
  describe("readOnly", () => {
    it("shows the value, takes focus and goes with the form, but does not change", async () => {
      const user = userEvent.setup()
      const onCheckedChange = vi.fn()
      render(
        <form data-testid="form">
          <Checkbox
            label="Valor sigiloso"
            name="sigiloso"
            defaultChecked
            readOnly
            onCheckedChange={onCheckedChange}
          />
        </form>,
      )
      const box = screen.getByRole("checkbox", { name: "Valor sigiloso" })
      expect(box).toHaveAttribute("aria-readonly", "true")
      expect(box).toHaveAttribute("data-readonly")
      expect(box).not.toBeDisabled()

      await user.tab()
      expect(box).toHaveFocus()
      await user.keyboard(" ")
      await user.click(box)
      await user.click(screen.getByText("Valor sigiloso"))
      expect(box).toHaveAttribute("aria-checked", "true")
      expect(onCheckedChange).not.toHaveBeenCalled()
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).get("sigiloso")).toBe("on")
    })

    it("keeps a controlled value and still runs the consumer's onClick", async () => {
      const user = userEvent.setup()
      const onClick = vi.fn()
      const onCheckedChange = vi.fn()
      render(
        <Checkbox
          label="Caução"
          checked={false}
          readOnly
          onClick={onClick}
          onCheckedChange={onCheckedChange}
        />,
      )
      const box = screen.getByRole("checkbox", { name: "Caução" })
      await user.click(box)
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onCheckedChange).not.toHaveBeenCalled()
      expect(box).toHaveAttribute("aria-checked", "false")
    })

    it("required: keeps the asterisk and the announcement, without blocking the form", () => {
      render(
        <form data-testid="form">
          <Checkbox label="Aceito os termos" name="termos" required readOnly />
        </form>,
      )
      const box = screen.getByRole("checkbox", { name: "Aceito os termos" })
      expect(box).toHaveAttribute("aria-required", "true")
      expect(document.querySelector('[data-slot="label-required"]')).not.toBeNull()
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true)
    })

    it("loses the primary fill and the label stops inviting a click", () => {
      render(<Checkbox label="Consórcio" defaultChecked readOnly />)
      const box = screen.getByRole("checkbox", { name: "Consórcio" })
      expect(box).toHaveClass("cursor-default", "data-[state=checked]:bg-muted")
      expect(screen.getByText("Consórcio")).toHaveClass("cursor-default")
      expect(box.closest('[data-slot="checkbox-field"]')).toHaveAttribute("data-readonly")
    })

    it("is not read-only when disabled: disabled already says it", () => {
      render(<Checkbox label="Vistoria" readOnly disabled />)
      const box = screen.getByRole("checkbox", { name: "Vistoria" })
      expect(box).toBeDisabled()
      expect(box).not.toHaveAttribute("aria-readonly")
    })
  })
})

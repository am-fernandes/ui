import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { UIProvider } from "../overlays/ui-provider"
import { CheckboxGroup } from "./checkbox-group"

const OPTIONS = [
  { value: "apto", label: "Apartamento" },
  { value: "casa", label: "Casa" },
  { value: "terreno", label: "Terreno" },
]

const box = (name: string) => screen.getByRole("checkbox", { name })
const isChecked = (name: string) => box(name).getAttribute("aria-checked")

describe("CheckboxGroup", () => {
  it("renders one checkbox per option, in a group named by its label", () => {
    render(<CheckboxGroup label="Interesses" options={OPTIONS} />)
    const group = screen.getByRole("group", { name: "Interesses" })
    expect(group).toHaveAttribute("data-slot", "checkbox-group")
    expect(screen.getAllByRole("checkbox")).toHaveLength(3)
    // A group is named with aria-labelledby: a <label for> cannot point at a div.
    const label = screen.getByText("Interesses")
    expect(group).toHaveAttribute("aria-labelledby", label.id)
    expect(label.tagName).toBe("SPAN")
  })

  it("is named by the consumer's aria-label when there is no label", () => {
    render(<CheckboxGroup aria-label="Interesses do cliente" options={OPTIONS} />)
    const group = screen.getByRole("group", { name: "Interesses do cliente" })
    expect(group).not.toHaveAttribute("aria-labelledby")
  })

  it("reports every checked value, in the order of the options", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<CheckboxGroup label="Interesses" options={OPTIONS} onValueChange={onValueChange} />)
    await user.click(box("Terreno"))
    await user.click(box("Apartamento"))
    expect(onValueChange.mock.calls).toEqual([[["terreno"]], [["apto", "terreno"]]])
    await user.click(box("Terreno"))
    expect(onValueChange).toHaveBeenLastCalledWith(["apto"])
    expect(isChecked("Apartamento")).toBe("true")
    expect(isChecked("Terreno")).toBe("false")
  })

  it("follows a controlled value, and keeps a value no option has", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = React.useState(["casa", "antigo"])
      return (
        <CheckboxGroup
          label="Interesses"
          options={OPTIONS}
          value={value}
          onValueChange={(next) => {
            onValueChange(next)
            setValue(next)
          }}
        />
      )
    }
    render(<Controlled />)
    expect(isChecked("Casa")).toBe("true")
    await user.click(box("Apartamento"))
    expect(onValueChange).toHaveBeenLastCalledWith(["apto", "casa", "antigo"])
  })

  // A "pick at most two" rule in the parent: the refused option must not
  // come back on the next click.
  it("a controlled parent that refuses a change: the next click starts from what it kept", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function AtMostTwo() {
      const [value, setValue] = React.useState(["apto", "casa"])
      return (
        <CheckboxGroup
          label="Interesses"
          options={OPTIONS}
          value={value}
          onValueChange={(next) => {
            onValueChange(next)
            if (next.length <= 2) setValue(next)
          }}
        />
      )
    }
    render(<AtMostTwo />)
    await user.click(box("Terreno"))
    expect(onValueChange).toHaveBeenLastCalledWith(["apto", "casa", "terreno"])
    expect(isChecked("Terreno")).toBe("false")
    await user.click(box("Apartamento"))
    expect(onValueChange).toHaveBeenLastCalledWith(["casa"])
    expect(isChecked("Apartamento")).toBe("false")
    expect(isChecked("Terreno")).toBe("false")
  })

  it("starts from defaultValue when it keeps its own value", () => {
    render(<CheckboxGroup label="Interesses" options={OPTIONS} defaultValue={["casa"]} />)
    expect(isChecked("Casa")).toBe("true")
    expect(isChecked("Apartamento")).toBe("false")
  })

  it("describes each option under its label", () => {
    render(
      <CheckboxGroup
        label="Permissões"
        options={[{ value: "aprovar", label: "Aprovar", description: "Pode aprovar propostas" }]}
      />,
    )
    expect(box("Aprovar")).toHaveAccessibleDescription("Pode aprovar propostas")
  })

  it("ties the description and the error to the group, and marks every box", () => {
    render(
      <CheckboxGroup
        label="Interesses"
        description="Pode marcar mais de um."
        error="Escolha um interesse."
        options={OPTIONS}
      />,
    )
    expect(screen.getByRole("group", { name: "Interesses" })).toHaveAccessibleDescription(
      "Pode marcar mais de um. Escolha um interesse.",
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um interesse.")
    for (const checkbox of screen.getAllByRole("checkbox")) {
      expect(checkbox).toHaveAttribute("aria-invalid", "true")
      expect(checkbox).toHaveClass("border-destructive-text")
    }
  })

  describe("disabled", () => {
    it("a disabled group disables every box and dims once", () => {
      const { container } = render(<CheckboxGroup label="Interesses" options={OPTIONS} disabled />)
      for (const checkbox of screen.getAllByRole("checkbox")) expect(checkbox).toBeDisabled()
      expect(screen.getByRole("group")).toHaveAttribute("aria-disabled", "true")
      expect(container.querySelectorAll(".opacity-50")).toHaveLength(1)
    })

    it("a disabled option dims its own row and cannot be changed", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = render(
        <CheckboxGroup
          label="Interesses"
          options={[...OPTIONS, { value: "sala", label: "Sala comercial", disabled: true }]}
          onValueChange={onValueChange}
        />,
      )
      expect(box("Sala comercial")).toBeDisabled()
      // Its texts are part of an inactive control, exempt from text contrast.
      expect(box("Sala comercial").parentElement).toHaveAttribute("aria-disabled", "true")
      expect(box("Casa").parentElement).not.toHaveAttribute("aria-disabled")
      await user.click(box("Sala comercial"))
      expect(onValueChange).not.toHaveBeenCalled()
      expect(container.querySelectorAll(".opacity-50")).toHaveLength(1)
    })
  })

  it("lays the options in a row when horizontal", () => {
    const { container } = render(
      <CheckboxGroup label="Interesses" options={OPTIONS} orientation="horizontal" />,
    )
    expect(screen.getByRole("group")).toHaveAttribute("data-orientation", "horizontal")
    expect(container.querySelector('[data-slot="checkbox-group-options"]')).toHaveClass("flex-row")
  })

  describe("selectAll", () => {
    const setup = (props: Partial<React.ComponentProps<typeof CheckboxGroup>> = {}) => {
      const onValueChange = vi.fn()
      const user = userEvent.setup()
      const view = render(
        <CheckboxGroup
          label="Interesses"
          selectAll="Todos os tipos"
          options={OPTIONS}
          onValueChange={onValueChange}
          {...props}
        />,
      )
      return { ...view, onValueChange, user }
    }

    it("is mixed while only some options are checked", () => {
      setup({ defaultValue: ["casa"] })
      expect(isChecked("Todos os tipos")).toBe("mixed")
    })

    it("checks every option, then clears them all", async () => {
      const { onValueChange, user } = setup({ defaultValue: ["casa"] })
      await user.click(box("Todos os tipos"))
      expect(onValueChange).toHaveBeenLastCalledWith(["apto", "casa", "terreno"])
      expect(isChecked("Todos os tipos")).toBe("true")
      await user.click(box("Todos os tipos"))
      expect(onValueChange).toHaveBeenLastCalledWith([])
      expect(isChecked("Todos os tipos")).toBe("false")
    })

    it("becomes checked when the last option is checked by hand", async () => {
      const { user } = setup({ defaultValue: ["apto", "casa"] })
      await user.click(box("Terreno"))
      expect(isChecked("Todos os tipos")).toBe("true")
    })

    it("leaves a disabled option as it is", async () => {
      const options = [...OPTIONS, { value: "sala", label: "Sala comercial", disabled: true }]
      const { onValueChange, user } = setup({ options, defaultValue: ["sala"] })
      // Only the disabled option is on: none of the ones it acts on.
      expect(isChecked("Todos os tipos")).toBe("false")
      await user.click(box("Todos os tipos"))
      expect(onValueChange).toHaveBeenLastCalledWith(["apto", "casa", "terreno", "sala"])
      expect(isChecked("Todos os tipos")).toBe("true")
      await user.click(box("Todos os tipos"))
      expect(onValueChange).toHaveBeenLastCalledWith(["sala"])
    })

    it("is disabled when no option can change", () => {
      setup({ options: OPTIONS.map((option) => ({ ...option, disabled: true })) })
      expect(box("Todos os tipos")).toBeDisabled()
    })

    it("points at the boxes it controls, indents them and is not sent", () => {
      const { container } = render(
        <form data-testid="form">
          <CheckboxGroup
            label="Interesses"
            selectAll="Todos os tipos"
            name="tipo"
            options={OPTIONS}
            defaultValue={["apto", "casa", "terreno"]}
          />
        </form>,
      )
      const controls = box("Todos os tipos").getAttribute("aria-controls")?.split(" ") ?? []
      expect(controls.map((id) => document.getElementById(id))).toEqual([
        box("Apartamento"),
        box("Casa"),
        box("Terreno"),
      ])
      expect(container.querySelector('[data-slot="checkbox-group-options"]')).toHaveClass("pl-6")
      const data = new FormData(screen.getByTestId("form") as HTMLFormElement)
      expect([...data.keys()]).toEqual(["tipo", "tipo", "tipo"])
    })

    it("draws nothing for an empty text", () => {
      render(<CheckboxGroup label="Interesses" selectAll="" options={OPTIONS} />)
      expect(screen.getAllByRole("checkbox")).toHaveLength(3)
    })
  })

  describe("in a native form", () => {
    it("sends each checked option under its name", async () => {
      const user = userEvent.setup()
      render(
        <form data-testid="form">
          <CheckboxGroup label="Interesses" name="tipo" options={OPTIONS} />
        </form>,
      )
      await user.click(box("Casa"))
      await user.click(box("Terreno"))
      const data = new FormData(screen.getByTestId("form") as HTMLFormElement)
      expect(data.getAll("tipo")).toEqual(["casa", "terreno"])
    })

    it("required: says so in the name, and the form is invalid until one is checked", async () => {
      const user = userEvent.setup()
      const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
      render(
        <form data-testid="form" onSubmit={onSubmit}>
          <CheckboxGroup label="Interesses" name="tipo" options={OPTIONS} required />
          <button type="submit">Enviar</button>
        </form>,
      )
      expect(screen.getByRole("group", { name: "Interesses obrigatório" })).toBeInTheDocument()
      const form = screen.getByTestId("form") as HTMLFormElement
      expect(form.checkValidity()).toBe(false)
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole("alert")).toHaveTextContent("Marque pelo menos uma opção.")
      expect(document.activeElement).toBe(box("Apartamento"))

      await user.click(box("Casa"))
      await waitFor(() => expect(screen.queryByRole("alert")).toBeNull())
      expect(form.checkValidity()).toBe(true)
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it("required: a value no option has does not count as checked", () => {
      render(
        <form data-testid="form">
          <CheckboxGroup label="Interesses" options={OPTIONS} defaultValue={["antigo"]} required />
        </form>,
      )
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false)
    })

    it("says required in the app's words, from labels or from UIProvider", () => {
      const { rerender } = render(
        <CheckboxGroup
          label="Interesses"
          options={OPTIONS}
          required
          labels={{ required: "required" }}
        />,
      )
      expect(screen.getByRole("group", { name: "Interesses required" })).toBeInTheDocument()
      rerender(
        <UIProvider theme={false} labels={{ checkboxGroup: { required: "requerido" } }}>
          <CheckboxGroup label="Interesses" options={OPTIONS} required />
        </UIProvider>,
      )
      expect(screen.getByRole("group", { name: "Interesses requerido" })).toBeInTheDocument()
    })

    it("named by aria-label, still says it is required", () => {
      render(<CheckboxGroup aria-label="Interesses" options={OPTIONS} required />)
      expect(screen.getByRole("group", { name: "Interesses" })).toHaveAccessibleDescription(
        "obrigatório",
      )
    })

    it("a disabled required group does not stop the form", () => {
      render(
        <form data-testid="form">
          <CheckboxGroup label="Interesses" options={OPTIONS} required disabled />
        </form>,
      )
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true)
    })

    it("a reset brings back the options it started with, once", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(
        <form data-testid="form">
          <CheckboxGroup
            label="Interesses"
            name="tipo"
            options={OPTIONS}
            defaultValue={["casa"]}
            onValueChange={onValueChange}
          />
        </form>,
      )
      const form = screen.getByTestId("form") as HTMLFormElement
      await user.click(box("Terreno"))
      act(() => form.reset())
      await waitFor(() => expect(isChecked("Terreno")).toBe("false"))
      expect(isChecked("Casa")).toBe("true")
      expect(new FormData(form).getAll("tipo")).toEqual(["casa"])
      expect(onValueChange.mock.calls).toEqual([[["casa", "terreno"]], [["casa"]]])
    })

    it("a reset after several changes reports only the value it goes back to", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(
        <>
          <form id="busca" data-testid="form" />
          <CheckboxGroup
            label="Interesses"
            name="tipo"
            form="busca"
            options={OPTIONS}
            defaultValue={["casa"]}
            onValueChange={onValueChange}
          />
        </>,
      )
      const form = screen.getByTestId("form") as HTMLFormElement
      await user.click(box("Terreno"))
      await user.click(box("Apartamento"))
      await user.click(box("Casa"))
      expect(new FormData(form).getAll("tipo")).toEqual(["apto", "terreno"])
      onValueChange.mockClear()
      act(() => form.reset())
      await waitFor(() => expect(isChecked("Casa")).toBe("true"))
      expect(isChecked("Apartamento")).toBe("false")
      expect(isChecked("Terreno")).toBe("false")
      expect(onValueChange.mock.calls).toEqual([[["casa"]]])
      expect(new FormData(form).getAll("tipo")).toEqual(["casa"])
    })

    it("a reset with select-all brings back the options it started with, not all of them", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(
        <form data-testid="form">
          <CheckboxGroup
            label="Interesses"
            name="tipo"
            options={OPTIONS}
            defaultValue={["casa"]}
            selectAll="Todos"
            onValueChange={onValueChange}
          />
        </form>,
      )
      const form = screen.getByTestId("form") as HTMLFormElement
      await user.click(box("Todos"))
      expect(new FormData(form).getAll("tipo")).toEqual(["apto", "casa", "terreno"])
      onValueChange.mockClear()
      act(() => form.reset())
      await waitFor(() => expect(isChecked("Terreno")).toBe("false"))
      // The select-all box resets too; it must not check everything again.
      await new Promise((resolve) => setTimeout(resolve, 10))
      expect(isChecked("Casa")).toBe("true")
      expect(isChecked("Apartamento")).toBe("false")
      expect(isChecked("Terreno")).toBe("false")
      expect(onValueChange.mock.calls).toEqual([[["casa"]]])
      expect(new FormData(form).getAll("tipo")).toEqual(["casa"])
    })
  })
  describe("readOnly", () => {
    it("shows the options, takes focus and sends them, but nothing changes the value", async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      render(
        <form data-testid="form">
          <CheckboxGroup
            label="Interesses"
            name="tipo"
            options={OPTIONS}
            defaultValue={["casa"]}
            selectAll="Todos os tipos"
            readOnly
            required
            onValueChange={onValueChange}
          />
        </form>,
      )
      for (const name of ["Todos os tipos", "Apartamento", "Casa", "Terreno"]) {
        expect(box(name)).toHaveAttribute("aria-readonly", "true")
        expect(box(name)).not.toBeDisabled()
      }
      await user.click(box("Apartamento"))
      await user.click(screen.getByText("Terreno"))
      await user.click(box("Todos os tipos"))
      box("Casa").focus()
      await user.keyboard(" ")
      expect(onValueChange).not.toHaveBeenCalled()
      expect(box("Casa")).toHaveAttribute("aria-checked", "true")
      expect(box("Apartamento")).toHaveAttribute("aria-checked", "false")
      const form = screen.getByTestId("form") as HTMLFormElement
      expect(new FormData(form).getAll("tipo")).toEqual(["casa"])
      expect(form.checkValidity()).toBe(true)
    })

    it("with nothing checked, a required group does not block the form", () => {
      render(
        <form data-testid="form">
          <CheckboxGroup label="Interesses" name="tipo" options={OPTIONS} readOnly required />
        </form>,
      )
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true)
    })
  })
})

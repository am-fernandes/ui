import path from "node:path"

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type * as React from "react"
import { beforeAll, describe, expect, it, vi } from "vitest"

import { componentsWithProp } from "../../scripts/lib/component-props"
import { createProgram } from "../../scripts/lib/skill-api"
import { CEPInput } from "../domain/cep-input"
import { CNPJInput } from "../domain/cnpj-input"
import { CPFInput } from "../domain/cpf-input"
import { CurrencyInput } from "../domain/currency-input"
import { FileUpload } from "../domain/file-upload"
import { InputOTP } from "../domain/input-otp"
import { MultiInput } from "../domain/multi-input"
import { PercentageInput } from "../domain/percentage-input"
import { PhoneInput } from "../domain/phone-input"
import { Combobox } from "../forms/combobox"
import { DateInput } from "../forms/date-input"
import { DateRangePicker } from "../forms/date-range-picker"
import { Select } from "../forms/select"
import { TimePicker } from "../forms/time-picker"
import { reportFormValidity, submitForm } from "../lib/form"
import { UIProvider } from "../overlays/ui-provider"
import { Checkbox } from "../primitives/checkbox"
import { CheckboxGroup } from "../primitives/checkbox-group"
import { Input } from "../primitives/input"
import { NumberInput } from "../primitives/number-input"
import { RadioGroup } from "../primitives/radio-group"
import { SegmentedControl } from "../primitives/segmented-control"
import { Switch } from "../primitives/switch"
import { Textarea } from "../primitives/textarea"

/**
 * Contract of every field in a native form without `noValidate`: a submit the
 * user starts and the browser stops on the field shows the browser's message
 * as the field's own error, not the browser's bubble (the `invalid` event is
 * cancelled), and the first field stopped takes the focus.
 *
 * jsdom has no localised messages: an unmet constraint reads "Constraints not
 * satisfied", where a browser in Portuguese says "Preencha este campo.".
 */
const MESSAGE = "Preencha este campo."

beforeAll(() => {
  // input-otp looks for a password manager's badge with it, on a timer.
  document.elementFromPoint ??= () => null
})
const options = [
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" },
]

const CHOICE = "Escolha uma opção."
const CHECK = "Marque esta opção para continuar."
const CHECK_GROUP = "Marque pelo menos uma opção."

/** Each field, and what it says when a submit stops on it empty (`MESSAGE` by default). */
const fields: [string, React.ReactElement, string?][] = [
  ["Input", <Input key="f" label="Campo" name="f" required />],
  ["Textarea", <Textarea key="f" label="Campo" name="f" required />],
  ["NumberInput", <NumberInput key="f" label="Campo" name="f" required />],
  ["CurrencyInput", <CurrencyInput key="f" label="Campo" name="f" required emptyValue="null" />],
  ["CPFInput", <CPFInput key="f" label="Campo" name="f" required />],
  ["CNPJInput", <CNPJInput key="f" label="Campo" name="f" required />],
  ["CEPInput", <CEPInput key="f" label="Campo" name="f" required />],
  ["PhoneInput", <PhoneInput key="f" label="Campo" name="f" required />],
  [
    "PercentageInput",
    <PercentageInput key="f" label="Campo" name="f" required emptyValue="null" />,
  ],
  ["DateInput", <DateInput key="f" label="Campo" name="f" required />],
  // Only hidden inputs inside: an empty period stopped nothing.
  ["DateRangePicker", <DateRangePicker key="f" label="Campo" name="f" required />],
  ["TimePicker", <TimePicker key="f" label="Campo" name="f" required />],
  ["InputOTP", <InputOTP key="f" label="Campo" name="f" length={6} required />],
  ["MultiInput", <MultiInput key="f" label="Campo" name="f" required />],
  ["Select", <Select key="f" label="Campo" name="f" required options={options} />, CHOICE],
  ["Combobox", <Combobox key="f" label="Campo" name="f" required options={options} />, CHOICE],
  ["Checkbox", <Checkbox key="f" label="Campo" name="f" required />, CHECK],
  ["Switch", <Switch key="f" label="Campo" name="f" required />, CHECK],
  ["RadioGroup", <RadioGroup key="f" label="Campo" name="f" required options={options} />, CHOICE],
  [
    "SegmentedControl",
    <SegmentedControl key="f" label="Campo" name="f" required options={options} />,
    CHOICE,
  ],
  [
    "CheckboxGroup",
    <CheckboxGroup key="f" label="Campo" name="f" required options={options} />,
    CHECK_GROUP,
  ],
]

function setup(ui: React.ReactNode) {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
  const result = render(
    <form onSubmit={onSubmit}>
      {ui}
      <button type="submit">Enviar</button>
    </form>,
  )
  return { ...result, onSubmit, user: userEvent.setup() }
}

const errors = () => document.querySelectorAll('[role="alert"]')

describe("a native submit stopped on a field", () => {
  it.each(fields)(
    "%s shows the library's message as its error, with no bubble",
    async (_, ui, message = MESSAGE) => {
      const { onSubmit, user } = setup(ui)
      const invalid = vi.fn((event: Event) => event.defaultPrevented)
      const listen = (e: Event) => queueMicrotask(() => invalid(e))
      document.addEventListener("invalid", listen, true)
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      document.removeEventListener("invalid", listen, true)
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByRole("alert")).toHaveTextContent(message)
      // Cancelled: the browser shows no bubble.
      expect(invalid).toHaveBeenCalled()
      expect(invalid.mock.results.every((r) => r.value === true)).toBe(true)
      // The control people use takes the focus, never a hidden native input.
      const focused = document.activeElement as HTMLElement
      expect(focused).not.toBe(document.body)
      expect(focused.closest('[aria-hidden="true"]')).toBeNull()
      expect(focused).not.toHaveAttribute("type", "hidden")
    },
  )

  it("marks the field invalid and gives the focus to the first one stopped", async () => {
    const { user } = setup(
      <>
        <Input label="Nome" required />
        <Input label="E-mail" required />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    const name = screen.getByRole("textbox", { name: "Nome" })
    const email = screen.getByRole("textbox", { name: "E-mail" })
    expect(name).toHaveAttribute("aria-invalid", "true")
    expect(email).toHaveAttribute("aria-invalid", "true")
    expect(name).toHaveAccessibleDescription(MESSAGE)
    expect(errors()).toHaveLength(2)
    expect(name).toHaveFocus()
  })

  it("leaves the focus on a FileUpload stopped first, not on the field after it", async () => {
    const { user } = setup(
      <>
        <FileUpload label="Contrato" required />
        <Input label="Nome" required />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(screen.getByRole("button", { name: /Contrato/ })).toHaveFocus()
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAttribute("aria-invalid", "true")
  })

  it("goes when the value becomes valid, and the form is then sent", async () => {
    const { onSubmit, user } = setup(<Input label="Nome" required />)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    await user.type(screen.getByRole("textbox", { name: "Nome" }), "Ana")
    await waitFor(() => expect(errors()).toHaveLength(0))
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it.each([
    ["RadioGroup sem name", <RadioGroup key="f" label="Plano" required options={options} />],
    [
      "RadioGroup com name",
      <RadioGroup key="f" label="Plano" name="p" required options={options} />,
    ],
    [
      "SegmentedControl sem name",
      <SegmentedControl key="f" label="Plano" required options={options} />,
    ],
    [
      "SegmentedControl com name",
      <SegmentedControl key="f" label="Plano" name="p" required options={options} />,
    ],
  ])("%s required: stops while empty, then one choice lets the form go", async (_, ui) => {
    const { onSubmit, user } = setup(ui)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(errors()).toHaveLength(1)
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-required", "true")

    await user.click(screen.getByRole("radio", { name: "Beta" }))
    await waitFor(() => expect(errors()).toHaveLength(0))
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(errors()).toHaveLength(0)
  })

  it("goes when code fills the field (setValue, a CEP lookup) and focus moves on", async () => {
    const { user } = setup(
      <>
        <Input label="CEP" />
        <Input label="Rua" required />
        <Input label="Número" />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    const street = screen.getByRole("textbox", { name: "Rua" })
    expect(street).toHaveAttribute("aria-invalid", "true")
    // The person goes to the CEP while the street is still empty.
    await user.click(screen.getByRole("textbox", { name: "CEP" }))
    expect(street).toHaveAttribute("aria-invalid", "true")
    // What react-hook-form's setValue does on a registered input: no event.
    act(() => {
      ;(street as HTMLInputElement).value = "Rua das Flores"
    })
    await user.click(screen.getByRole("textbox", { name: "Número" }))
    expect(errors()).toHaveLength(0)
    expect(street).not.toHaveAttribute("aria-invalid")
  })

  it("goes on the next submit when code filled the field, and the form is sent", async () => {
    const { onSubmit, user } = setup(<Input label="Rua" required />)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    act(() => {
      ;(screen.getByRole("textbox", { name: "Rua" }) as HTMLInputElement).value = "Rua A"
    })
    act(() => {
      submitForm(document.querySelector("form"))
    })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(errors()).toHaveLength(0)
  })

  it.each([
    [
      "Combobox",
      <Combobox key="f" label="Cidade" required options={options} />,
      '[data-slot="required-proxy"]',
    ],
    ["TimePicker", <TimePicker key="f" label="Hora" required />, '[data-slot="required-proxy"]'],
    [
      "FileUpload",
      <FileUpload key="f" label="Contrato" required />,
      'input[type="file"][aria-hidden="true"]',
    ],
  ])(
    "%s: when the app's own requestSubmit() makes the browser focus the hidden input, the field takes over",
    (_, ui, hidden) => {
      setup(ui)
      const input = document.querySelector<HTMLInputElement>(hidden)!
      // What the browser does after `invalid` when nothing cancelled it.
      act(() => input.focus())
      expect(document.activeElement).not.toBe(input)
      expect(document.activeElement).not.toBe(document.body)
      expect((document.activeElement as HTMLElement).closest('[aria-hidden="true"]')).toBeNull()
      expect(errors().length).toBeGreaterThan(0)
    },
  )

  it("FileUpload: the app's own error wins over the required message, one alert only", async () => {
    const { onSubmit, user } = setup(
      <FileUpload label="Contrato" required error="Anexe o contrato assinado." />,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(errors()).toHaveLength(1)
    expect(errors()[0]).toHaveTextContent("Anexe o contrato assinado.")
  })

  it("on Enter in a field too (implicit submission)", async () => {
    const { onSubmit, user } = setup(<Input label="Nome" required pattern="[a-z]+" />)
    const name = screen.getByRole("textbox", { name: "Nome" })
    await user.type(name, "ABC{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Use o formato pedido.")
  })

  it("keeps the message while the value is still invalid, and brings it up to date when the field is left", async () => {
    const { user } = setup(<Input label="Código" required />)
    const code = screen.getByRole("textbox", { name: "Código" }) as HTMLInputElement
    code.setCustomValidity("Use 6 dígitos.")
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Use 6 dígitos.")
    await user.type(code, "12")
    code.setCustomValidity("Faltam 4 dígitos.")
    fireEvent.input(code)
    expect(screen.getByRole("alert")).toHaveTextContent("Use 6 dígitos.")
    await user.tab()
    expect(screen.getByRole("alert")).toHaveTextContent("Faltam 4 dígitos.")
  })

  it("leaves the app's own error in front", async () => {
    const { user } = setup(<Input label="Nome" required error="Informe o nome do cliente." />)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Informe o nome do cliente.")
    expect(errors()).toHaveLength(1)
  })

  it("goes on a form reset", async () => {
    const { user, container } = setup(<Input label="Nome" required />)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    act(() => (container.querySelector("form") as HTMLFormElement).reset())
    expect(errors()).toHaveLength(0)
  })

  it("goes when a checkbox that keeps its own state is checked", async () => {
    const { user } = setup(<Checkbox label="Aceito os termos" required />)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    await user.click(screen.getByRole("checkbox", { name: /Aceito os termos/ }))
    await waitFor(() => expect(errors()).toHaveLength(0))
  })

  it("goes when a custom control's value becomes valid with no event", async () => {
    const { rerender } = render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Select label="UF" name="uf" required options={options} value="" />
        <button type="submit">Enviar</button>
      </form>,
    )
    await userEvent.setup().click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    rerender(
      <form onSubmit={(e) => e.preventDefault()}>
        <Select label="UF" name="uf" required options={options} value="a" />
        <button type="submit">Enviar</button>
      </form>,
    )
    expect(errors()).toHaveLength(0)
  })
})

describe("what is not a submit the user started", () => {
  it("checkValidity() by the app shows nothing and moves no focus", () => {
    const { container } = setup(<Input label="Nome" required />)
    const form = container.querySelector("form") as HTMLFormElement
    let cancelled: boolean | undefined
    form.addEventListener(
      "invalid",
      (e) =>
        queueMicrotask(() => {
          cancelled = e.defaultPrevented
        }),
      true,
    )
    act(() => {
      form.checkValidity()
    })
    expect(errors()).toHaveLength(0)
    expect(document.activeElement).toBe(document.body)
    return Promise.resolve().then(() => expect(cancelled).toBe(false))
  })

  it.each([
    ["NumberInput", <NumberInput key="n" label="Idade" min={18} max={120} defaultValue={10} />],
    [
      "CurrencyInput",
      <CurrencyInput key="c" label="Valor" min={100} max={1000} defaultValue={10} />,
    ],
    ["PercentageInput", <PercentageInput key="p" label="Taxa" max={10} defaultValue={50} />],
  ])("checkValidity() on %s shows nothing", (_, ui) => {
    const { container } = render(<form>{ui}</form>)
    const form = container.querySelector("form") as HTMLFormElement
    act(() => {
      form.checkValidity()
    })
    expect(errors()).toHaveLength(0)
  })

  it("checkValidity() on FileUpload shows nothing and keeps the focus", () => {
    const { container } = render(
      <form>
        <FileUpload label="Contrato" required />
      </form>,
    )
    const form = container.querySelector("form") as HTMLFormElement
    const dropzone = screen.getByRole("button", { name: /Contrato/ })
    act(() => {
      form.checkValidity()
    })
    expect(errors()).toHaveLength(0)
    expect(dropzone).not.toHaveFocus()
  })

  it("checkValidity() from a type=button click shows nothing and moves no focus", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Input label="Nome" required />
        <button
          type="button"
          onClick={() => (container.querySelector("form") as HTMLFormElement).checkValidity()}
        >
          Verificar
        </button>
      </form>,
    )
    await user.click(screen.getByRole("button", { name: "Verificar" }))
    expect(errors()).toHaveLength(0)
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveFocus()
  })

  it("submitForm() and reportFormValidity() route programmatic submits into field errors", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const { container } = render(
      <form onSubmit={onSubmit}>
        <Input label="Nome" required />
      </form>,
    )
    const form = container.querySelector("form") as HTMLFormElement
    act(() => {
      submitForm(form)
    })
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE)
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveFocus()

    act(() => form.reset())
    expect(errors()).toHaveLength(0)

    let valid = true
    act(() => {
      valid = reportFormValidity(form)
    })
    expect(valid).toBe(false)
    expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE)
  })

  it("clears native errors on reset for fields linked via form='id' outside the <form>", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <form id="external-form" onSubmit={(e) => e.preventDefault()}>
          <button type="submit">Enviar</button>
        </form>
        <Input label="Nome" form="external-form" required />
      </div>,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(errors()).toHaveLength(1)
    act(() => (document.getElementById("external-form") as HTMLFormElement).reset())
    expect(errors()).toHaveLength(0)
  })

  it("a form with noValidate is sent as before, with no message", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form noValidate onSubmit={onSubmit}>
        <Input label="Nome" required />
        <button type="submit">Enviar</button>
      </form>,
    )
    await userEvent.setup().click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(errors()).toHaveLength(0)
  })
})

// A native readonly control is out of the validation: the user cannot fill
// it. A required, read-only Combobox kept its hidden required input and
// stopped every submit on a field that would not open.
describe("a read-only field is out of the validation, as a native readonly one", () => {
  it.each<[string, React.ReactElement]>([
    ["Input", <Input key="f" label="Campo" name="f" required readOnly />],
    ["Select", <Select key="f" label="Campo" name="f" required readOnly options={options} />],
    ["Combobox", <Combobox key="f" label="Campo" name="f" required readOnly options={options} />],
    ["TimePicker", <TimePicker key="f" label="Campo" name="f" required readOnly />],
    ["DateRangePicker", <DateRangePicker key="f" label="Campo" name="f" required readOnly />],
  ])("%s required and empty does not stop the submit", async (_, ui) => {
    const { onSubmit, user } = setup(ui)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(errors()).toHaveLength(0)
  })
})

describe("DateRangePicker required", () => {
  it("takes a period with an open end (no end date) as filled", async () => {
    const { onSubmit, user } = setup(
      <DateRangePicker
        label="Período"
        name="p"
        required
        defaultValue={{ from: "2026-03-10", to: "" }}
      />,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(errors()).toHaveLength(0)
  })
})

// The words are the library's, in pt-BR, the same in every browser and
// replaceable at the root; a message the app set itself is shown as it is.
describe("the library's validation messages", () => {
  it.each([
    [
      "an e-mail",
      <Input key="f" label="Campo" type="email" defaultValue="ana" />,
      "Digite um e-mail válido, como nome@empresa.com.br.",
    ],
    [
      "an address",
      <Input key="f" label="Campo" type="url" defaultValue="exemplo" />,
      "Digite um endereço completo, começando com https://.",
    ],
    [
      "a pattern with its hint",
      <Input key="f" label="Campo" pattern="[0-9]{5}" title="5 dígitos" defaultValue="12a" />,
      "Use o formato pedido: 5 dígitos.",
    ],
  ])("explains %s", async (_, ui, message) => {
    const { user } = setup(ui)
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    expect(screen.getByRole("alert")).toHaveTextContent(message)
  })

  it("does not depend on the browser's words", async () => {
    const spy = vi.spyOn(HTMLInputElement.prototype, "validationMessage", "get").mockReturnValue("")
    try {
      const { user } = setup(<Input label="Nome" required />)
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE)
    } finally {
      spy.mockRestore()
    }
  })

  it("takes the app's texts from the UIProvider", async () => {
    const { user } = setup(
      <UIProvider
        toaster={false}
        titleTooltips={false}
        theme={false}
        labels={{ validation: { valueMissing: "Campo obrigatório." } }}
      >
        <Input label="Nome" required />
        <Select label="Plano" required options={options} />
      </UIProvider>,
    )
    await user.click(screen.getByRole("button", { name: "Enviar" }))
    const [name, plan] = errors()
    expect(name).toHaveTextContent("Campo obrigatório.")
    // What the app did not swap stays the library's.
    expect(plan).toHaveTextContent(CHOICE)
  })
})

/**
 * Takes `required` but is not a form field: in `Calendar` it means a chosen
 * day cannot be unchosen (react-day-picker). `FileUpload` has tests of its own above.
 */
const NOT_VALIDATED = ["Calendar", "FileUpload"]

describe("native validation coverage", () => {
  it("every exported component that takes `required` is checked here", () => {
    const root = path.join(__dirname, "..", "..")
    const withRequired = componentsWithProp(createProgram(root), root, "required")
    const checked = new Set([...fields.map(([name]) => name), ...NOT_VALIDATED])
    expect(withRequired.filter((name) => !checked.has(name))).toEqual([])
    // An exemption that no longer takes `required` is dead weight.
    expect(NOT_VALIDATED.filter((name) => !withRequired.includes(name))).toEqual([])
  }, 120_000)
})

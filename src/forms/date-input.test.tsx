import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { submitForm } from "../lib/form"
import { DateInput } from "./date-input"

vi.setConfig({ testTimeout: 20000 })

function Controlled({
  initial = "",
  onChangeSpy,
  ...props
}: Omit<React.ComponentProps<typeof DateInput>, "value" | "onValueChange"> & {
  initial?: string
  onChangeSpy?: (value: string) => void
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <>
      <DateInput
        label="Data de nascimento"
        {...props}
        value={value}
        onValueChange={(next) => {
          onChangeSpy?.(next)
          setValue(next)
        }}
      />
      <output data-testid="iso">{value}</output>
      <button type="button">Fora</button>
    </>
  )
}

const input = () => screen.getByRole("textbox")

describe("DateInput", () => {
  it("is a text field named by its label, with the dd/mm/aaaa placeholder", () => {
    render(<DateInput label="Data de entrega" value="" />)
    const field = screen.getByRole("textbox", { name: "Data de entrega" })
    expect(field).toHaveAttribute("placeholder", "dd/mm/aaaa")
    expect(field).toHaveAttribute("inputmode", "numeric")
  })

  it("accepts a custom placeholder", () => {
    render(<DateInput value="" placeholder="Escolha a data" />)
    expect(input()).toHaveAttribute("placeholder", "Escolha a data")
  })

  it("shows an ISO value as dd/mm/aaaa in the field", () => {
    render(<DateInput label="Data" value="2025-03-14" />)
    expect(input()).toHaveValue("14/03/2025")
  })

  it("a value with a time part shows its date part", async () => {
    render(<DateInput label="Data" value="2025-03-14T00:00:00Z" />)
    expect(input()).toHaveValue("14/03/2025")
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    expect(await screen.findByRole("grid", { name: /março 2025/i })).toBeInTheDocument()
    expect(
      document.querySelector('button[data-day="2025-03-14"]')?.closest('[role="gridcell"]'),
    ).toHaveAttribute("aria-selected", "true")
  })

  it("shows an empty field for a value that is not a date", () => {
    render(<DateInput label="Data" value="not-a-date" />)
    expect(input()).toHaveValue("")
  })

  it("typing 15031990 shows 15/03/1990 and reports the ISO date once complete", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "1503199")
    expect(input()).toHaveValue("15/03/199")
    // Nothing is reported while the date is incomplete.
    expect(spy).not.toHaveBeenCalled()
    await userEvent.type(input(), "0")
    expect(input()).toHaveValue("15/03/1990")
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenLastCalledWith("1990-03-15")
  })

  it("typing the separators and a short year fills the date", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "1/1/26")
    expect(input()).toHaveValue("01/01/26")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(input()).toHaveValue("01/01/2026")
    expect(spy).toHaveBeenLastCalledWith("2026-01-01")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("Enter completes the two-digit year and keeps the value", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "1/1/26{Enter}")
    expect(input()).toHaveValue("01/01/2026")
    expect(spy).toHaveBeenLastCalledWith("2026-01-01")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("reads a two-digit year past the pivot (20 years ahead) as the 1900s", async () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-06-15T12:00:00-03:00"))
    try {
      render(<Controlled onChangeSpy={vi.fn()} />)
      await userEvent.type(input(), "15/03/85{Enter}")
      expect(input()).toHaveValue("15/03/1985")
    } finally {
      vi.useRealTimers()
    }
  })

  // A birth date (no future days) took "15/03/40" as 2040 and refused it.
  describe("a two-digit year the range rules out takes the other century", () => {
    async function typeOn(props: Partial<React.ComponentProps<typeof DateInput>>, text: string) {
      vi.useFakeTimers({ toFake: ["Date"] })
      vi.setSystemTime(new Date("2026-06-15T12:00:00-03:00"))
      try {
        render(<Controlled onChangeSpy={vi.fn()} {...props} />)
        await userEvent.type(input(), `${text}{Enter}`)
      } finally {
        vi.useRealTimers()
      }
    }

    it('no future days: "15/03/40" is 1940', async () => {
      await typeOn({ disabledDays: "future" }, "15/03/40")
      expect(input()).toHaveValue("15/03/1940")
      expect(screen.getByTestId("iso")).toHaveTextContent("1940-03-15")
      expect(screen.queryByRole("alert")).toBeNull()
    })

    it('max in this year: "15/03/30" is 1930', async () => {
      await typeOn({ max: "2026-12-31" }, "15/03/30")
      expect(input()).toHaveValue("15/03/1930")
      expect(screen.queryByRole("alert")).toBeNull()
    })

    it("a weekday rule does not move the year: a Sunday in 2030 stays, with the error", async () => {
      await typeOn({ disabledDays: "weekends" }, "17/03/30")
      expect(input()).toHaveValue("17/03/2030")
      expect(screen.getByRole("alert")).toHaveTextContent("Esta data não está disponível.")
    })

    it("a day ahead in this year stays a typo, not 1926", async () => {
      await typeOn({ disabledDays: "future" }, "16/07/26")
      expect(input()).toHaveValue("16/07/2026")
      expect(screen.getByRole("alert")).toHaveTextContent("Esta data não está disponível.")
    })
  })

  it("Tab to the calendar button completes the two-digit year without an error", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "1/1/26")
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Abrir calendário" })).toHaveFocus()
    expect(input()).toHaveValue("01/01/2026")
    expect(spy).toHaveBeenLastCalledWith("2026-01-01")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  // A ⌘S shortcut (submitForm) with the focus still on "15/03/90" said
  // "Data inválida": the year was completed only on leaving the field.
  it("submitForm with the focus on a two-digit year sends the full year", async () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date("2026-06-15T12:00:00-03:00"))
    try {
      const onSubmit = vi.fn()
      const { container } = render(
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(new FormData(e.currentTarget).get("nascimento"))
          }}
        >
          <DateInput label="Data" name="nascimento" />
        </form>,
      )
      await userEvent.type(input(), "150390")
      expect(input()).toHaveFocus()
      act(() => submitForm(container.querySelector("form")))
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(onSubmit).toHaveBeenCalledWith("1990-03-15")
      expect(input()).toHaveValue("15/03/1990")
      expect(screen.queryByRole("alert")).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it("typing the separators with a four-digit year fills the date", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "1/1/2026")
    expect(input()).toHaveValue("01/01/2026")
    expect(spy).toHaveBeenLastCalledWith("2026-01-01")
  })

  it("the accessible name comes from the label and the value is read from the field", () => {
    render(
      <DateInput
        label={
          <span>
            Data <em>de nascimento</em>
          </span>
        }
        required
        value="1990-03-15"
      />,
    )
    const field = screen.getByRole("textbox", { name: /Data de nascimento/ })
    expect(field).not.toHaveAttribute("aria-label")
    expect(field).toHaveValue("15/03/1990")
  })

  it("a consumer aria-label names the field", () => {
    render(<DateInput value="" aria-label="Data da visita" />)
    expect(screen.getByRole("textbox", { name: "Data da visita" })).toBeInTheDocument()
  })

  it("without label or aria-label the field is still named", () => {
    render(<DateInput value="" />)
    expect(screen.getByRole("textbox", { name: "Data" })).toBeInTheDocument()
  })

  it("leaving an incomplete date marks the field invalid and reports an empty value", async () => {
    const spy = vi.fn()
    render(<Controlled initial="2025-03-14" onChangeSpy={spy} />)
    await userEvent.clear(input())
    spy.mockClear()
    await userEvent.type(input(), "1503")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Data inválida")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    // The typed text stays, to be fixed.
    expect(input()).toHaveValue("15/03")
    expect(screen.getByTestId("iso")).toHaveTextContent("")
  })

  it("an impossible date (31/02/2026) is invalid on blur", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    await userEvent.type(input(), "31022026")
    expect(spy).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Data inválida")
    expect(spy).not.toHaveBeenCalledWith(expect.stringMatching(/\d/))
  })

  it("fixing the date clears the error", async () => {
    render(<Controlled />)
    await userEvent.type(input(), "3102")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toBeInTheDocument()
    await userEvent.clear(input())
    await userEvent.type(input(), "28022026")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(screen.getByTestId("iso")).toHaveTextContent("2026-02-28")
  })

  it("the consumer's error wins over the field's own message", async () => {
    render(<Controlled error="Informe a data" />)
    await userEvent.type(input(), "15")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Informe a data")
  })

  it("the invalid-date message can be changed through labels", async () => {
    render(<Controlled labels={{ invalidDate: "Confira a data" }} />)
    await userEvent.type(input(), "15")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Confira a data")
  })

  it("moving from the field to the calendar button does not validate", async () => {
    render(<Controlled />)
    await userEvent.type(input(), "15")
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Abrir calendário" })).toHaveFocus()
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("pasting a date in any common format fills the field", () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const field = input()
    field.focus()
    fireEvent.paste(field, { clipboardData: { getData: () => "Nascimento: 1990-03-15" } })
    expect(field).toHaveValue("15/03/1990")
    expect(spy).toHaveBeenLastCalledWith("1990-03-15")
    fireEvent.paste(field, { clipboardData: { getData: () => "14/02/2001" } })
    expect(field).toHaveValue("14/02/2001")
    expect(spy).toHaveBeenLastCalledWith("2001-02-14")
  })

  it("pasting a date without leading zeros fills it as typing does", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const field = input()
    field.focus()
    fireEvent.paste(field, { clipboardData: { getData: () => "Vencimento: 5/3/2024" } })
    expect(field).toHaveValue("05/03/2024")
    expect(spy).toHaveBeenLastCalledWith("2024-03-05")
    // A two-digit year is completed when the field is left, as when typed.
    fireEvent.paste(field, { clipboardData: { getData: () => "1/1/26" } })
    expect(field).toHaveValue("01/01/26")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(field).toHaveValue("01/01/2026")
    expect(spy).toHaveBeenLastCalledWith("2026-01-01")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("the calendar button opens a dialog named after the label", async () => {
    render(<DateInput label="Data de entrega" value="" />)
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    expect(await screen.findByRole("dialog", { name: "Data de entrega" })).toBeInTheDocument()
    expect(screen.getByRole("grid")).toBeInTheDocument()
  })

  it("picking a day reports its ISO date, fills the field and closes the calendar", async () => {
    const spy = vi.fn()
    render(<Controlled initial="2025-03-14" onChangeSpy={spy} />)
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    await screen.findByRole("grid")
    const day = document.querySelector<HTMLButtonElement>('button[data-day="2025-03-20"]')
    if (!day) throw new Error("day not found")
    await userEvent.click(day)
    expect(spy).toHaveBeenLastCalledWith("2025-03-20")
    expect(input()).toHaveValue("20/03/2025")
    await waitFor(() => expect(screen.queryByRole("grid")).toBeNull())
  })

  it("the calendar opens with the chosen day focused, and Enter on it keeps the date", async () => {
    const spy = vi.fn()
    render(<Controlled initial="2025-03-14" onChangeSpy={spy} />)
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    await screen.findByRole("grid")
    const chosen = document.querySelector<HTMLButtonElement>('button[data-day="2025-03-14"]')
    await waitFor(() => expect(chosen).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    expect(spy).not.toHaveBeenCalledWith("")
    expect(screen.getByTestId("iso")).toHaveTextContent("2025-03-14")
  })

  it("renders the error and wires aria-invalid and aria-describedby on the field", () => {
    render(
      <DateInput value="" label="Data" error="obrigatório" description="Escolha um dia útil" />,
    )
    const field = input()
    expect(field).toHaveAttribute("aria-invalid", "true")
    const ids = (field.getAttribute("aria-describedby") ?? "").split(" ")
    expect(ids).toHaveLength(2)
    expect(screen.getByRole("alert")).toHaveTextContent("obrigatório")
  })

  it("disabled: the field and the calendar button are disabled", async () => {
    render(<DateInput value="2025-03-14" disabled />)
    expect(input()).toBeDisabled()
    const button = screen.getByRole("button", { name: "Abrir calendário" })
    expect(button).toBeDisabled()
    await userEvent.click(button)
    expect(screen.queryByRole("grid")).toBeNull()
  })

  it("reports the ISO date through onValueChange", async () => {
    const onValueChange = vi.fn()
    render(<DateInput label="Data" value="" onValueChange={onValueChange} />)
    await userEvent.type(input(), "01022024")
    expect(onValueChange).toHaveBeenCalledWith("2024-02-01")
  })

  it("without value, it keeps its own date, starting from defaultValue", async () => {
    const onValueChange = vi.fn()
    render(<DateInput label="Data" defaultValue="2025-03-14" onValueChange={onValueChange} />)
    expect(input()).toHaveValue("14/03/2025")
    await userEvent.clear(input())
    await userEvent.type(input(), "01042025")
    expect(input()).toHaveValue("01/04/2025")
    expect(onValueChange).toHaveBeenLastCalledWith("2025-04-01")
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    const day = await screen.findByRole("button", { name: /10 de abril de 2025/ })
    await userEvent.click(day)
    expect(input()).toHaveValue("10/04/2025")
  })

  it("an uncontrolled field goes back to defaultValue when its form is reset, and says so", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <form>
        <DateInput label="Data" defaultValue="2025-03-14" onValueChange={onValueChange} />
      </form>,
    )
    await userEvent.clear(input())
    await userEvent.type(input(), "01042025")
    expect(onValueChange).toHaveBeenLastCalledWith("2025-04-01")
    act(() => (container.querySelector("form") as HTMLFormElement).reset())
    await waitFor(() => expect(input()).toHaveValue("14/03/2025"))
    // Told, like the other fields: the date it reports is the default again.
    expect(onValueChange).toHaveBeenLastCalledWith("2025-03-14")
  })

  it("name: a native form receives the ISO date, not the typed text", async () => {
    const { container } = render(
      <form>
        <DateInput label="Data" name="nascimento" />
      </form>,
    )
    const form = container.querySelector("form") as HTMLFormElement
    expect(input()).not.toHaveAttribute("name")
    expect(new FormData(form).get("nascimento")).toBe("")
    await userEvent.type(input(), "15031990")
    expect(new FormData(form).get("nascimento")).toBe("1990-03-15")
  })

  it("name, disabled: nothing is submitted", () => {
    const { container } = render(
      <form>
        <DateInput label="Data" name="nascimento" value="1990-03-15" disabled />
      </form>,
    )
    expect(new FormData(container.querySelector("form") as HTMLFormElement).has("nascimento")).toBe(
      false,
    )
  })

  it("onBlur: once, when the focus leaves the field, after the value is reported", async () => {
    const calls: string[] = []
    render(
      <>
        <DateInput
          label="Data"
          defaultValue="2025-03-14"
          onValueChange={(v) => calls.push(`value:${v}`)}
          onBlur={() => calls.push("blur")}
        />
        <button type="button">Fora</button>
      </>,
    )
    await userEvent.clear(input())
    await userEvent.type(input(), "15")
    // To the calendar button and into the calendar: still the field.
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("grid")
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Abrir calendário" })).toHaveFocus(),
    )
    expect(calls).toEqual(["value:"])
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(calls).toEqual(["value:", "blur"])
  })

  it("min and max: a typed date outside them is not reported and is an error on blur", async () => {
    const spy = vi.fn()
    render(<Controlled min="2020-01-01" max="2020-12-31" onChangeSpy={spy} />)
    await userEvent.type(input(), "15031990")
    expect(spy).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("A data deve ser a partir de 01/01/2020.")

    await userEvent.clear(input())
    await userEvent.type(input(), "01012021")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("A data deve ser até 31/12/2020.")

    await userEvent.clear(input())
    await userEvent.type(input(), "31122020")
    expect(spy).toHaveBeenLastCalledWith("2020-12-31")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("min and max limit the calendar too", async () => {
    render(<DateInput label="Data" value="2020-01-10" min="2020-01-05" max="2020-01-20" />)
    await userEvent.click(screen.getByRole("button", { name: "Abrir calendário" }))
    await screen.findByRole("grid")
    const day = (iso: string) => document.querySelector(`button[data-day="${iso}"]`)
    expect(day("2020-01-04")).toBeDisabled()
    expect(day("2020-01-05")).not.toBeDisabled()
    expect(day("2020-01-21")).toBeDisabled()
    // No way to the months outside the range.
    expect(screen.getByRole("button", { name: "Ir para o mês anterior" })).toHaveAttribute(
      "aria-disabled",
      "true",
    )
  })

  it("disabledDays applies to typed dates as well as to the calendar", async () => {
    const spy = vi.fn()
    render(<Controlled disabledDays="weekends" onChangeSpy={spy} />)
    // 15/03/2025 is a Saturday.
    await userEvent.type(input(), "15032025")
    expect(spy).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Esta data não está disponível.")
    await userEvent.clear(input())
    await userEvent.type(input(), "14032025")
    expect(spy).toHaveBeenLastCalledWith("2025-03-14")
  })

  it("readOnly: readable and focusable, but typing, pasting and the calendar do nothing", async () => {
    const spy = vi.fn()
    const { container } = render(
      <form>
        <DateInput label="Data" name="data" value="2025-03-14" readOnly onValueChange={spy} />
      </form>,
    )
    const field = input()
    expect(field).toHaveAttribute("readonly")
    expect(field).not.toBeDisabled()
    await userEvent.click(field)
    expect(field).toHaveFocus()
    await userEvent.keyboard("{Backspace}1{Alt>}{ArrowDown}{/Alt}")
    fireEvent.paste(field, { clipboardData: { getData: () => "01/01/2000" } })
    expect(field).toHaveValue("14/03/2025")
    expect(spy).not.toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: "Abrir calendário" })).toBeNull()
    expect(screen.queryByRole("grid")).toBeNull()
    expect(new FormData(container.querySelector("form") as HTMLFormElement).get("data")).toBe(
      "2025-03-14",
    )
  })

  it("size sets the field's height from the control sizes (md by default)", () => {
    const { rerender } = render(<DateInput label="Data" value="" />)
    expect(input().className).toContain("h-control-md")
    rerender(<DateInput label="Data" value="" size="sm" />)
    expect(input().className).toContain("h-control-sm")
    rerender(<DateInput label="Data" value="" size="lg" />)
    expect(input().className).toContain("h-control-lg")
  })

  it("forwards the ref to the text field", () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<DateInput value="" ref={ref} />)
    expect(ref.current).toBe(input())
  })

  it("puts the consumer's id on the text field", () => {
    render(<DateInput id="my-date" value="" />)
    expect(input()).toHaveAttribute("id", "my-date")
  })
})

// "Data inválida" stayed under a date that came from outside (a reset of
// react-hook-form, a setValue) or after a native reset of a controlled field.
describe("DateInput: the field's own warning goes with the text it was about", () => {
  it("a date set from outside replaces the text and the warning", async () => {
    function Host() {
      const [value, setValue] = React.useState("")
      return (
        <>
          <DateInput label="Data" value={value} onValueChange={setValue} />
          <button type="button">Fora</button>
          <button type="button" onClick={() => setValue("2024-01-10")}>
            Dez de janeiro
          </button>
        </>
      )
    }
    render(<Host />)
    await userEvent.type(input(), "31022024")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Data inválida")
    await userEvent.click(screen.getByRole("button", { name: "Dez de janeiro" }))
    expect(input()).toHaveValue("10/01/2024")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("a controlled field's native reset drops the text that never became its value", async () => {
    render(
      <form>
        <Controlled />
        <button type="reset">Limpar</button>
      </form>,
    )
    await userEvent.type(input(), "1503")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Data inválida")
    await userEvent.click(screen.getByRole("button", { name: "Limpar" }))
    expect(input()).toHaveValue("")
    expect(screen.queryByRole("alert")).toBeNull()
  })
})

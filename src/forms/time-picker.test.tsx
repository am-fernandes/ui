import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"

import { TimePicker } from "./time-picker"

/** Wrap TimePicker in a small controlled stateful host so the parent state
 * updates after each emit, mirroring real usage. */
function Controlled({
  initial = "",
  onChangeSpy,
}: {
  initial?: string
  onChangeSpy?: (v: string) => void
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <TimePicker
      value={value}
      onValueChange={(v) => {
        onChangeSpy?.(v)
        setValue(v)
      }}
    />
  )
}

// Convenience: fire a synthetic onChange event on a controlled <input>.
// Notes on jsdom: userEvent.type does not reliably propagate state for inputs
// whose `value` is React-controlled by a wrapper that may revert it; fireEvent
// lets us simulate the exact onChange callback the component listens for.
function setInputValue(input: HTMLInputElement, value: string) {
  fireEvent.focus(input)
  fireEvent.change(input, { target: { value } })
}

describe("TimePicker", () => {
  it("splits value into hour + minute fields", () => {
    render(<TimePicker value="09:30" />)
    expect(screen.getByLabelText("Horas")).toHaveValue("09")
    expect(screen.getByLabelText("Minutos")).toHaveValue("30")
  })

  it("renders empty fields when value is empty", () => {
    render(<TimePicker value="" />)
    expect(screen.getByLabelText("Horas")).toHaveValue("")
    expect(screen.getByLabelText("Minutos")).toHaveValue("")
  })

  it("renders empty fields when value is undefined", () => {
    render(<TimePicker />)
    expect(screen.getByLabelText("Horas")).toHaveValue("")
    expect(screen.getByLabelText("Minutos")).toHaveValue("")
  })

  it("typing 2 valid digits in hour with empty minute does not emit", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas")
    await userEvent.type(hour, "08")
    expect(spy).not.toHaveBeenCalled()
  })

  it("typing 15 in hour with empty minute keeps hour and does not leak digits to minute", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    await userEvent.type(hour, "15")
    expect(hour).toHaveValue("15")
    expect(minute).toHaveValue("")
    expect(spy).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(minute)
  })

  it("typing a single digit with empty fields keeps the digit visible", async () => {
    render(<Controlled />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    await userEvent.type(hour, "7")
    expect(hour).toHaveValue("7")
  })

  it("auto-advances focus from hour to minute once hour has 2 valid digits", () => {
    render(<Controlled />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos")
    setInputValue(hour, "08")
    expect(document.activeElement).toBe(minute)
  })

  it("emits a full HH:MM when typing two valid digits in each field", () => {
    const spy = vi.fn()
    render(<Controlled initial="00:00" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(hour, "14")
    setInputValue(minute, "30")
    expect(spy).toHaveBeenLastCalledWith("14:30")
  })

  it("colon key in hour field jumps focus to minute when hour has 2 digits", async () => {
    render(<Controlled initial="14:30" />)
    const hour = screen.getByLabelText("Horas")
    const minute = screen.getByLabelText("Minutos")
    hour.focus()
    await userEvent.keyboard(":")
    expect(document.activeElement).toBe(minute)
  })

  it("typing 9:30 gives 09:30: the colon pads the hour and moves to the minutes", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    await userEvent.type(hour, "9:30")
    expect(hour).toHaveValue("09")
    expect(minute).toHaveValue("30")
    expect(spy).toHaveBeenLastCalledWith("09:30")
    await userEvent.tab()
    expect(hour).toHaveValue("09")
    expect(minute).toHaveValue("30")
    expect(spy).toHaveBeenLastCalledWith("09:30")
  })

  it("the colon with an empty hour moves to the minutes, and is ignored in the minutes", async () => {
    render(<Controlled />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    hour.focus()
    await userEvent.keyboard(":")
    expect(minute).toHaveFocus()
    await userEvent.keyboard(":4:5")
    expect(minute).toHaveValue("45")
    expect(hour).toHaveValue("")
  })

  it("an invalid hour is cleared on blur with a warning, without erasing the minutes", async () => {
    const spy = vi.fn()
    render(<Controlled initial="14:30" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(hour, "30")
    fireEvent.blur(hour)
    expect(hour).toHaveValue("")
    expect(minute).toHaveValue("30")
    expect(spy).toHaveBeenLastCalledWith("")
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido")
    // Typing a valid hour completes the time again and clears the warning.
    setInputValue(hour, "15")
    expect(spy).toHaveBeenLastCalledWith("15:30")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("clicking the box outside the digits focuses the hour", () => {
    render(<TimePicker value="" label="Horário" />)
    const group = screen.getByRole("group", { name: "Horário" })
    fireEvent.click(group)
    expect(screen.getByLabelText("Horas")).toHaveFocus()
  })

  it("an invalid minute is cleared on blur without erasing the hour", () => {
    const spy = vi.fn()
    render(<Controlled initial="14:30" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(minute, "75")
    fireEvent.blur(minute)
    expect(minute).toHaveValue("")
    expect(hour).toHaveValue("14")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it("pasting a whole time (14:30, 9h30, 1430) fills both fields, in either field", () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    const paste = (el: HTMLInputElement, text: string) => {
      el.focus()
      fireEvent.paste(el, { clipboardData: { getData: () => text } })
    }
    paste(hour, "14:30")
    expect(hour).toHaveValue("14")
    expect(minute).toHaveValue("30")
    expect(spy).toHaveBeenLastCalledWith("14:30")
    paste(minute, "Início às 9h05")
    expect(hour).toHaveValue("09")
    expect(minute).toHaveValue("05")
    expect(spy).toHaveBeenLastCalledWith("09:05")
    paste(hour, "1745")
    expect(spy).toHaveBeenLastCalledWith("17:45")
    // Not a time: nothing changes.
    paste(hour, "25:99")
    expect(hour).toHaveValue("17")
    expect(spy).toHaveBeenLastCalledWith("17:45")
  })

  it("hour ArrowUp wraps modular: 23 -> 0", async () => {
    const spy = vi.fn()
    render(<Controlled initial="23:00" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas")
    hour.focus()
    await userEvent.keyboard("{ArrowUp}")
    expect(spy).toHaveBeenLastCalledWith("00:00")
  })

  it("hour ArrowDown wraps modular: 0 -> 23", async () => {
    const spy = vi.fn()
    render(<Controlled initial="00:00" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas")
    hour.focus()
    await userEvent.keyboard("{ArrowDown}")
    expect(spy).toHaveBeenLastCalledWith("23:00")
  })

  it("minute ArrowUp wraps modular: 59 -> 0", async () => {
    const spy = vi.fn()
    render(<Controlled initial="10:59" onChangeSpy={spy} />)
    const minute = screen.getByLabelText("Minutos")
    minute.focus()
    await userEvent.keyboard("{ArrowUp}")
    expect(spy).toHaveBeenLastCalledWith("10:00")
  })

  it("minute ArrowDown wraps modular: 0 -> 59", async () => {
    const spy = vi.fn()
    render(<Controlled initial="10:00" onChangeSpy={spy} />)
    const minute = screen.getByLabelText("Minutos")
    minute.focus()
    await userEvent.keyboard("{ArrowDown}")
    expect(spy).toHaveBeenLastCalledWith("10:59")
  })

  it("hour ArrowUp on empty starts from 0 -> 1 (emits empty because minute is empty)", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas")
    hour.focus()
    await userEvent.keyboard("{ArrowUp}")
    // hour="01", minute="": still no time, and it was already "" — nothing to report.
    expect(hour).toHaveValue("01")
    expect(spy).not.toHaveBeenCalled()
  })

  it("minute ArrowUp on empty starts from 0 -> 1 (emits empty because hour is empty)", async () => {
    const spy = vi.fn()
    render(<Controlled onChangeSpy={spy} />)
    const minute = screen.getByLabelText("Minutos")
    minute.focus()
    await userEvent.keyboard("{ArrowUp}")
    expect(minute).toHaveValue("01")
    expect(spy).not.toHaveBeenCalled()
  })

  it("Backspace in empty minute returns focus to the hour field", () => {
    render(<Controlled initial="14:30" />)
    const hour = screen.getByLabelText("Horas")
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    // Drive the minute to "" so the next Backspace fires the empty-minute handler.
    setInputValue(minute, "")
    fireEvent.keyDown(minute, { key: "Backspace" })
    expect(document.activeElement).toBe(hour)
  })

  it("blurring an out-of-range hour (>23) clears the hour and emits empty", () => {
    const spy = vi.fn()
    render(<Controlled initial="10:00" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    // Two-digit typing path: 30 is a valid 2-digit number but out of hour range.
    // The inline emit does NOT fire because isInRange is false, so the draft
    // hour is "30". Blurring must clear the draft and emit "".
    setInputValue(hour, "30")
    fireEvent.blur(hour)
    expect(hour.value).toBe("")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it("blurring an out-of-range minute (>59) clears the minute and emits empty", () => {
    const spy = vi.fn()
    render(<Controlled initial="10:00" onChangeSpy={spy} />)
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(minute, "99")
    fireEvent.blur(minute)
    expect(minute.value).toBe("")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it("blurring an empty hour leaves the field empty (no exception)", () => {
    render(<Controlled />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    fireEvent.focus(hour)
    fireEvent.blur(hour)
    expect(hour.value).toBe("")
  })

  it("blurring a valid single-digit hour zero-pads to 2 digits", () => {
    render(<Controlled initial="10:30" />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "9")
    fireEvent.blur(hour)
    expect(hour.value).toBe("09")
  })

  it("blurring an empty minute emits empty", () => {
    const spy = vi.fn()
    render(<Controlled initial="10:30" onChangeSpy={spy} />)
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(minute, "")
    fireEvent.blur(minute)
    expect(minute.value).toBe("")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it("blurring a valid single-digit minute zero-pads to 2 digits", () => {
    render(<Controlled initial="10:30" />)
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    setInputValue(minute, "5")
    fireEvent.blur(minute)
    expect(minute.value).toBe("05")
  })

  it("respects disabled prop on both inputs and applies data-disabled", () => {
    render(<TimePicker value="10:30" disabled />)
    expect(screen.getByLabelText("Horas")).toBeDisabled()
    expect(screen.getByLabelText("Minutos")).toBeDisabled()
    expect(screen.getByRole("group")).toHaveAttribute("data-disabled", "true")
  })

  it("uses custom aria-label on the role=group wrapper", () => {
    render(<TimePicker value="" aria-label="Hora de almoço" />)
    expect(screen.getByRole("group", { name: "Hora de almoço" })).toBeInTheDocument()
  })

  it("derives the group aria-label from the string label when no aria-label is given", () => {
    render(<TimePicker value="" label="Horário de fim" />)
    expect(screen.getByRole("group", { name: "Horário de fim" })).toBeInTheDocument()
  })

  it("renders error message and exposes it via role=alert", () => {
    render(<TimePicker value="" error="formato inválido" label="Hora" />)
    expect(screen.getByRole("alert")).toHaveTextContent("formato inválido")
  })

  it("strips non-digit characters as the user types", () => {
    render(<Controlled />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "a1b")
    // The digit-only regex inside onChange keeps "1" only.
    expect(hour.value).toBe("1")
  })

  it("typing two valid digits in hour emits HH:MM if minute already set", () => {
    const spy = vi.fn()
    render(<Controlled initial="00:45" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "14")
    // The first valid emit should be the full value.
    const firstEmit = spy.mock.calls[0]?.[0]
    expect(firstEmit).toBe("14:45")
  })

  it("typing two out-of-range digits in hour does not emit a valid HH:MM", () => {
    const spy = vi.fn()
    render(<Controlled initial="00:45" onChangeSpy={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "99")
    const hadInvalid = spy.mock.calls.some(([v]) => v === "99:45")
    expect(hadInvalid).toBe(false)
  })

  it("size sets the box's height from the control sizes (md by default)", () => {
    const { rerender } = render(<TimePicker value="" />)
    const box = () => screen.getByRole("group")
    expect(box().className).toContain("h-control-md")
    expect(box().className).not.toMatch(/\bpy-3\b/)
    rerender(<TimePicker value="" size="sm" />)
    expect(box().className).toContain("h-control-sm")
    rerender(<TimePicker value="" size="lg" />)
    expect(box().className).toContain("h-control-lg")
  })

  it("the field names come from labels, and Backspace still goes back to the hour", () => {
    render(
      <TimePicker
        defaultValue="14:30"
        labels={{ hours: "Hora", minutes: "Minuto", group: "Hora" }}
      />,
    )
    const hour = screen.getByRole("textbox", { name: "Hora" })
    const minute = screen.getByRole("textbox", { name: "Minuto" }) as HTMLInputElement
    expect(screen.getByRole("group", { name: "Hora" })).toBeInTheDocument()
    setInputValue(minute, "")
    fireEvent.keyDown(minute, { key: "Backspace" })
    expect(hour).toHaveFocus()
  })

  it("required: both fields say so with aria-required", () => {
    render(<TimePicker value="" label="Início" required />)
    expect(screen.getByLabelText("Horas")).toHaveAttribute("aria-required", "true")
    expect(screen.getByLabelText("Minutos")).toHaveAttribute("aria-required", "true")
  })

  it("reports the time through onValueChange", () => {
    const onValueChange = vi.fn()
    render(<TimePicker value="10:00" onValueChange={onValueChange} />)
    setInputValue(screen.getByLabelText("Minutos") as HTMLInputElement, "45")
    expect(onValueChange).toHaveBeenLastCalledWith("10:45")
  })

  it("without value, starts from defaultValue and goes back to it when its form is reset", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <form>
        <TimePicker defaultValue="08:15" onValueChange={onValueChange} />
      </form>,
    )
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    expect(hour).toHaveValue("08")
    expect(minute).toHaveValue("15")
    setInputValue(hour, "11")
    expect(onValueChange).toHaveBeenLastCalledWith("11:15")
    ;(container.querySelector("form") as HTMLFormElement).reset()
    await waitFor(() => expect(hour).toHaveValue("08"))
    expect(minute).toHaveValue("15")
  })

  it("name: a native form receives HH:MM, or nothing while incomplete", () => {
    const { container } = render(
      <form>
        <TimePicker name="inicio" defaultValue="" />
      </form>,
    )
    const data = () => new FormData(container.querySelector("form") as HTMLFormElement)
    expect(screen.getByLabelText("Horas")).not.toHaveAttribute("name")
    expect(data().get("inicio")).toBe("")
    setInputValue(screen.getByLabelText("Horas") as HTMLInputElement, "9")
    expect(data().get("inicio")).toBe("")
    setInputValue(screen.getByLabelText("Horas") as HTMLInputElement, "09")
    setInputValue(screen.getByLabelText("Minutos") as HTMLInputElement, "05")
    expect(data().get("inicio")).toBe("09:05")
  })

  it("readOnly: focusable and readable; typing, arrows and paste change nothing", async () => {
    const spy = vi.fn()
    render(<TimePicker value="14:30" readOnly onValueChange={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    const minute = screen.getByLabelText("Minutos") as HTMLInputElement
    expect(hour).toHaveAttribute("readonly")
    expect(minute).toHaveAttribute("readonly")
    hour.focus()
    await userEvent.keyboard("{ArrowUp}{ArrowDown}9:")
    fireEvent.paste(hour, { clipboardData: { getData: () => "08:00" } })
    fireEvent.blur(hour)
    expect(hour).toHaveValue("14")
    expect(minute).toHaveValue("30")
    expect(spy).not.toHaveBeenCalled()
    expect(screen.getByRole("group").className).toContain("bg-muted")
  })

  it("onBlur: once, when the focus leaves both fields, after the time is reported", async () => {
    const calls: string[] = []
    render(
      <>
        <TimePicker
          defaultValue=""
          onValueChange={(v) => calls.push(`value:${v}`)}
          onBlur={() => calls.push("blur")}
        />
        <button type="button">Fora</button>
      </>,
    )
    const hour = screen.getByLabelText("Horas")
    await userEvent.type(hour, "9:3")
    expect(screen.getByLabelText("Minutos")).toHaveFocus()
    expect(calls).not.toContain("blur")
    await userEvent.click(screen.getByRole("button", { name: "Fora" }))
    expect(calls).toEqual(["value:09:03", "blur"])
  })

  // The press on the ":" or the padding dropped the focus on the page before
  // the click brought it back: the app's onBlur (react-hook-form with
  // mode "onBlur") ran in the middle of the edit.
  it('clicking the ":" in the middle of an edit does not call onBlur', async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn()
    render(<TimePicker label="Início" defaultValue="" onBlur={onBlur} />)
    const hour = screen.getByLabelText("Horas")
    await user.type(hour, "1")
    await user.click(screen.getByText(":"))
    expect(onBlur).not.toHaveBeenCalled()
    expect(screen.getByRole("group", { name: "Início" })).toContainElement(
      document.activeElement as HTMLElement,
    )
    expect(hour).toHaveValue("1")
  })

  it("the group is named by its label, also a non-text one, with the required mark", () => {
    render(
      <TimePicker
        value=""
        required
        label={
          <span>
            Início <em>do expediente</em>
          </span>
        }
      />,
    )
    const group = screen.getByRole("group")
    expect(group).toHaveAccessibleName(/^Início do expediente\s*obrigatório$/)
    expect(group).not.toHaveAttribute("aria-label")
  })

  it("forwards ref to the hour input", () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<TimePicker value="" ref={ref} />)
    expect(ref.current).not.toBeNull()
    expect(ref.current?.getAttribute("aria-label")).toBe("Horas")
  })

  it("does not throw when onChange is omitted (no-op emit path)", () => {
    // No onChange — the emit early-returns. The component still updates its
    // own draft state so the typed value appears in the input.
    render(<TimePicker value="" />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "12")
    // After typing two digits, the draft holds "12" and the input reflects it.
    expect(hour.value).toBe("12")
  })

  it("respects consumer-provided id on the hour input", () => {
    render(<TimePicker id="my-time" value="" />)
    expect(screen.getByLabelText("Horas")).toHaveAttribute("id", "my-time")
  })
})

// The time on screen and the time reported were two: an hour left
// incomplete or out of range reported nothing, so the app kept the old time.
describe("TimePicker: the reported time is the one on screen", () => {
  // A single digit is already an hour ("9" is 09, as the form receives it).
  it('an hour erased reports "" at once, and the full time again when fixed', () => {
    const spy = vi.fn()
    render(<TimePicker defaultValue="08:15" onValueChange={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "")
    expect(spy).toHaveBeenLastCalledWith("")
    setInputValue(hour, "09")
    expect(spy).toHaveBeenLastCalledWith("09:15")
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('an hour out of range (25) reports "" before the field is left', () => {
    const spy = vi.fn()
    render(<TimePicker defaultValue="08:15" onValueChange={spy} />)
    setInputValue(screen.getByLabelText("Horas") as HTMLInputElement, "25")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it('a minute erased or out of range reports "" at once', () => {
    const spy = vi.fn()
    render(<TimePicker defaultValue="08:15" onValueChange={spy} />)
    setInputValue(screen.getByLabelText("Minutos") as HTMLInputElement, "75")
    expect(spy).toHaveBeenLastCalledWith("")
  })

  it("does not report the same time twice", () => {
    const spy = vi.fn()
    render(<TimePicker defaultValue="08:15" onValueChange={spy} />)
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "")
    setInputValue(hour, "25")
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it("after a form reset, editing back to the edited time reports it again", async () => {
    const spy = vi.fn()
    const { container } = render(
      <form>
        <TimePicker defaultValue="08:15" onValueChange={spy} />
      </form>,
    )
    const hour = screen.getByLabelText("Horas") as HTMLInputElement
    setInputValue(hour, "09")
    expect(spy).toHaveBeenLastCalledWith("09:15")
    act(() => (container.querySelector("form") as HTMLFormElement).reset())
    await waitFor(() => expect(hour).toHaveValue("08"))
    expect(spy).toHaveBeenLastCalledWith("08:15")
    setInputValue(hour, "09")
    expect(spy).toHaveBeenLastCalledWith("09:15")
  })
})

// The warning of an hour or minute out of range stayed after a form reset,
// a time set from outside, a pasted time or the arrows: "Horário inválido"
// and aria-invalid under a time that was fine.
describe("TimePicker: the field's own warning goes with the time it was about", () => {
  const hourBox = () => screen.getByLabelText("Horas") as HTMLInputElement
  const minuteBox = () => screen.getByLabelText("Minutos") as HTMLInputElement
  /** Types an hour out of range and leaves the field: the warning shows. */
  async function warnAboutTheHour(user: ReturnType<typeof userEvent.setup>) {
    await user.clear(hourBox())
    await user.type(hourBox(), "25")
    await user.click(screen.getByRole("button", { name: "Fora" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido")
  }

  it("a form reset brings back the default without the warning", async () => {
    const user = userEvent.setup()
    render(
      <form>
        <TimePicker label="Início" defaultValue="08:15" />
        <button type="button">Fora</button>
        <button type="reset">Limpar</button>
      </form>,
    )
    await warnAboutTheHour(user)
    await user.click(screen.getByRole("button", { name: "Limpar" }))
    expect(hourBox()).toHaveValue("08")
    expect(minuteBox()).toHaveValue("15")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(hourBox()).not.toHaveAttribute("aria-invalid")
  })

  it("a time set from outside replaces the warning", async () => {
    const user = userEvent.setup()
    function Host() {
      const [value, setValue] = React.useState("08:15")
      return (
        <>
          <TimePicker label="Início" value={value} onValueChange={setValue} />
          <button type="button">Fora</button>
          <button type="button" onClick={() => setValue("08:00")}>
            Oito horas
          </button>
        </>
      )
    }
    render(<Host />)
    await warnAboutTheHour(user)
    await user.click(screen.getByRole("button", { name: "Oito horas" }))
    expect(hourBox()).toHaveValue("08")
    expect(minuteBox()).toHaveValue("00")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(minuteBox()).not.toHaveAttribute("aria-invalid")
  })

  it("a pasted time and the arrows that complete it clear the warning", async () => {
    const user = userEvent.setup()
    render(
      <>
        <TimePicker label="Início" defaultValue="08:30" />
        <button type="button">Fora</button>
      </>,
    )
    await warnAboutTheHour(user)
    hourBox().focus()
    fireEvent.paste(hourBox(), { clipboardData: { getData: () => "14:30" } })
    expect(hourBox()).toHaveValue("14")
    expect(screen.queryByRole("alert")).toBeNull()

    await warnAboutTheHour(user)
    // The hour went with the warning; the minutes (30) stayed.
    expect(minuteBox()).toHaveValue("30")
    hourBox().focus()
    await user.keyboard("{ArrowUp}")
    expect(hourBox()).toHaveValue("01")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("emptying both fields clears the warning: an empty time is not an invalid one", async () => {
    const user = userEvent.setup()
    render(
      <>
        <TimePicker label="Início" defaultValue="" />
        <button type="button">Fora</button>
      </>,
    )
    await user.type(minuteBox(), "30")
    await warnAboutTheHour(user)
    await user.clear(minuteBox())
    await user.click(screen.getByRole("button", { name: "Fora" }))
    expect(hourBox()).toHaveValue("")
    expect(minuteBox()).toHaveValue("")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(hourBox()).not.toHaveAttribute("aria-invalid")
  })

  it("a controlled field's reset drops the digits that never became its value", async () => {
    const user = userEvent.setup()
    function Host() {
      const [value, setValue] = React.useState("")
      return (
        <form onReset={() => setValue("")}>
          <TimePicker label="Início" value={value} onValueChange={setValue} />
          <button type="button">Fora</button>
          <button type="reset">Limpar</button>
        </form>
      )
    }
    render(<Host />)
    await user.type(minuteBox(), "30")
    await warnAboutTheHour(user)
    await user.click(screen.getByRole("button", { name: "Limpar" }))
    expect(hourBox()).toHaveValue("")
    expect(minuteBox()).toHaveValue("")
    expect(screen.queryByRole("alert")).toBeNull()
  })
})

// A time out of range showed "Horário inválido" and still let a native submit
// go, with "" for the time on screen; required said "Preencha este campo."
describe("TimePicker: a time out of range stops a native submit", () => {
  const hourBox = () => screen.getByLabelText("Horas") as HTMLInputElement
  const minuteBox = () => screen.getByLabelText("Minutos") as HTMLInputElement
  function NativeForm(props: { required?: boolean; onSubmit: (hora: string) => void }) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          props.onSubmit(String(new FormData(e.currentTarget).get("hora")))
        }}
      >
        <TimePicker label="Início" name="hora" required={props.required} />
        <button type="submit">Salvar</button>
      </form>
    )
  }

  it("Enter with an hour out of range does not send, and says why", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<NativeForm onSubmit={onSubmit} />)
    await user.type(minuteBox(), "30")
    await user.type(hourBox(), "25{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido. Use o formato HH:MM.")
    expect(hourBox()).toHaveValue("25")
    expect(hourBox()).toHaveFocus()
  })

  it("required: the message is the field's own, not 'Preencha este campo.'", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<NativeForm required onSubmit={onSubmit} />)
    await user.type(minuteBox(), "30")
    await user.type(hourBox(), "25{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido. Use o formato HH:MM.")
  })

  it("clicking Salvar after an hour out of range does not send, until the hour is fixed", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<NativeForm onSubmit={onSubmit} />)
    await user.type(minuteBox(), "30")
    await user.type(hourBox(), "25")
    await user.click(screen.getByRole("button", { name: "Salvar" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido")
    await user.type(hourBox(), "09")
    expect(screen.queryByRole("alert")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Salvar" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith("09:30")
  })

  it('outside its form, with form="id", it stops that form too', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(
      <>
        <form id="agenda" onSubmit={onSubmit}>
          <button type="submit">Salvar</button>
        </form>
        <TimePicker label="Início" name="hora" form="agenda" />
      </>,
    )
    await user.type(minuteBox(), "30")
    await user.type(hourBox(), "25")
    await user.click(screen.getByRole("button", { name: "Salvar" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("Horário inválido")
  })
})

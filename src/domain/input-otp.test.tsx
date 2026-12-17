import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { reportFormValidity, submitForm } from "../lib/form"
import { InputOTP, REGEXP_ONLY_DIGITS } from "./input-otp"

afterEach(() => {
  cleanup()
})

// A focused input-otp looks for a password manager's badge on a timer, with
// elementFromPoint, which jsdom lacks. The validation tests focus the field.
beforeAll(() => {
  document.elementFromPoint ??= () => null
})

// input-otp syncs the selection after every change with timers of 0, 10 and
// 50 ms that unmounting does not clear. When this file is the last one in a
// busy worker, they fired after jsdom was torn down and the run reported an
// unhandled error. Let them run first.
afterAll(() => new Promise((resolve) => setTimeout(resolve, 100)))

describe("InputOTP", () => {
  it("renders the requested number of slots", () => {
    const { container } = render(<InputOTP length={4} value="" onValueChange={() => {}} />)
    expect(container.querySelectorAll('[data-slot="input-otp-slot"]')).toHaveLength(4)
  })

  it("renders the label and error", () => {
    render(
      <InputOTP length={4} value="" onValueChange={() => {}} label="Código" error="inválido" />,
    )
    expect(screen.getByText("Código")).toBeInTheDocument()
    expect(screen.getByRole("alert")).toHaveTextContent("inválido")
  })

  it("re-exports REGEXP_ONLY_DIGITS", () => {
    expect(REGEXP_ONLY_DIGITS).toBe("^\\d+$")
  })

  it("fires onComplete when length reached", () => {
    const onComplete = vi.fn()
    function Wrapper() {
      const [v, setV] = React.useState("")
      return <InputOTP length={6} value={v} onValueChange={setV} onComplete={onComplete} />
    }
    render(<Wrapper />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "123456" } })
    expect(onComplete).toHaveBeenCalledWith("123456")
  })

  it("can override the default digits-only pattern", () => {
    function WithAlpha() {
      const [v, setV] = React.useState("")
      return <InputOTP length={6} value={v} onValueChange={setV} pattern="^[a-zA-Z0-9]+$" />
    }
    render(<WithAlpha />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "abc" } })
    expect(input.value).toBe("abc")
  })

  // -- Additional coverage tests below --------------------------------------

  it("does NOT fire onComplete for a partial value (length < required)", () => {
    const onComplete = vi.fn()
    function Wrapper() {
      const [v, setV] = React.useState("")
      return <InputOTP length={6} value={v} onValueChange={setV} onComplete={onComplete} />
    }
    render(<Wrapper />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "123" } })
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("disabled flag is forwarded to the underlying OTPInput input element", () => {
    render(<InputOTP length={4} value="" onValueChange={() => {}} disabled />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    expect(input).toBeDisabled()
  })

  it("error renders the alert message via FieldShell", () => {
    render(<InputOTP length={4} value="" onValueChange={() => {}} error="bad" />)
    expect(screen.getByRole("alert")).toHaveTextContent("bad")
  })

  it("supports labelPosition='left'", () => {
    const { container } = render(
      <InputOTP length={4} value="" onValueChange={() => {}} label="Código" labelPosition="left" />,
    )
    const shell = container.querySelector("[data-slot='field-shell']")
    expect(shell).toHaveAttribute("data-label-position", "left")
  })

  it("supports labelPosition='hidden' (label is sr-only)", () => {
    render(
      <InputOTP
        length={4}
        value=""
        onValueChange={() => {}}
        label="Código"
        labelPosition="hidden"
      />,
    )
    const label = screen.getByText("Código")
    expect(label.className).toMatch(/sr-only/)
  })

  it("renders the description below the field", () => {
    render(<InputOTP length={4} value="" onValueChange={() => {}} description="Digite o código" />)
    expect(screen.getByText("Digite o código")).toBeInTheDocument()
  })

  it("custom non-digits pattern keeps onComplete behaviour", () => {
    const onComplete = vi.fn()
    function Wrapper() {
      const [v, setV] = React.useState("")
      return (
        <InputOTP
          length={3}
          value={v}
          onValueChange={setV}
          pattern="^[a-zA-Z]+$"
          onComplete={onComplete}
        />
      )
    }
    render(<Wrapper />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "abc" } })
    expect(onComplete).toHaveBeenCalledWith("abc")
  })

  it("renders consistent slot count with the requested length", () => {
    const { container } = render(<InputOTP length={5} value="ab" onValueChange={() => {}} />)
    const slots = container.querySelectorAll('[data-slot="input-otp-slot"]')
    expect(slots).toHaveLength(5)
  })

  it("displays each typed character in its corresponding slot", () => {
    function Wrapper() {
      const [v, setV] = React.useState("")
      return <InputOTP length={4} value={v} onValueChange={setV} />
    }
    const { container } = render(<Wrapper />)
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "12" } })
    const slots = container.querySelectorAll('[data-slot="input-otp-slot"]')
    expect(slots[0]?.textContent).toContain("1")
    expect(slots[1]?.textContent).toContain("2")
    expect(slots[2]?.textContent ?? "").not.toContain("1")
    expect(slots[2]?.textContent ?? "").not.toContain("2")
  })
  // Regressão: o contêiner tinha has-disabled:opacity-50 por cima do
  // opacity-50 do FieldShell, e o campo desabilitado ficava a 0,25.
  it("desabilitado, só o FieldShell esmaece", () => {
    const { container } = render(
      <InputOTP length={4} value="" onValueChange={() => {}} label="PIN" disabled />,
    )
    const faded = [...container.querySelectorAll("*")].filter((el) =>
      /(^|\s)(has-disabled:)?opacity-50(\s|$)/.test(el.getAttribute("class") ?? ""),
    )
    expect(faded).toEqual([container.querySelector('[data-slot="field-shell"]')])
  })
  // Regressão: com error, as caixas tinham a mesma borda de sem erro; só a
  // mensagem embaixo mudava.
  it("com error, cada caixa fica marcada como inválida, com a borda do erro", () => {
    const { container, rerender } = render(
      <InputOTP length={4} value="" onValueChange={() => {}} error="Código expirado" />,
    )
    const slots = container.querySelectorAll('[data-slot="input-otp-slot"]')
    for (const slot of slots) {
      expect(slot).toHaveAttribute("data-invalid", "true")
      expect(slot).toHaveClass("border-destructive-text")
    }
    rerender(<InputOTP length={4} value="" onValueChange={() => {}} />)
    for (const slot of container.querySelectorAll('[data-slot="input-otp-slot"]')) {
      expect(slot).not.toHaveAttribute("data-invalid")
    }
  })
  // Regressão: o teclado era sempre numérico, e um código com letras
  // (pattern alfanumérico) não podia ser digitado no celular.
  describe("inputMode segue o pattern", () => {
    it("só dígitos: teclado numérico", () => {
      render(<InputOTP length={4} value="" onValueChange={() => {}} />)
      expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "numeric")
    })

    it.each([
      ["letras e dígitos", "^[a-zA-Z0-9]+$"],
      ["só letras", "^[a-zA-Z]+$"],
      ["hexadecimal em maiúsculas", "^[0-9A-F]+$"],
    ])("%s: teclado de texto", (_, pattern) => {
      render(<InputOTP length={4} value="" onValueChange={() => {}} pattern={pattern} />)
      expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "text")
    })

    it("inputMode explícito ganha do automático", () => {
      render(
        <InputOTP
          length={4}
          value=""
          onValueChange={() => {}}
          pattern="^[a-zA-Z0-9]+$"
          inputMode="numeric"
        />,
      )
      expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "numeric")
    })
  })
  // O campo não tinha name nem aria-required, e só funcionava controlado:
  // um form nativo não recebia o código e o leitor de tela não ouvia que ele
  // é obrigatório.
  describe("name, obrigatório e modo não controlado", () => {
    it("com name, o form nativo recebe o código", () => {
      render(
        <form data-testid="form">
          <InputOTP length={4} name="codigo" value="1234" onValueChange={() => {}} />
        </form>,
      )
      const data = new FormData(screen.getByTestId("form") as HTMLFormElement)
      expect(data.get("codigo")).toBe("1234")
    })

    it("required: anunciado como obrigatório, e o form nativo não passa vazio", () => {
      render(
        <form data-testid="form">
          <InputOTP length={4} label="Código" required value="" onValueChange={() => {}} />
        </form>,
      )
      const input = screen.getByRole("textbox", { name: /Código/ })
      expect(input).toHaveAttribute("aria-required", "true")
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false)
    })

    // Regressão: o input só tinha maxLength, e o pattern ^\d+$ aceita "123":
    // um envio nativo mandava três dígitos num campo de seis.
    it("um código incompleto barra o envio nativo, com a mensagem de tamanho", () => {
      render(
        <form data-testid="form">
          <InputOTP length={6} label="Código" required defaultValue="123" />
        </form>,
      )
      const form = screen.getByTestId("form") as HTMLFormElement
      const input = screen.getByRole("textbox", { name: /Código/ }) as HTMLInputElement
      expect(input.validity.valid).toBe(false)
      expect(input.validationMessage).toBe("Use pelo menos 6 caracteres (agora são 3).")
      act(() => {
        reportFormValidity(form)
      })
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Use pelo menos 6 caracteres (agora são 3).",
      )
      fireEvent.change(input, { target: { value: "123456" } })
      expect(input.validity.valid).toBe(true)
      expect(form.checkValidity()).toBe(true)
    })

    // Regressão: o aviso só mudava depois do re-render. Um app que envia o
    // form em onValueChange, no último dígito, era barrado pelo aviso de
    // "agora são 5" com o campo já cheio.
    it.each(["onValueChange", "onComplete"] as const)(
      "um envio automático no último dígito, em %s, não é barrado",
      (from) => {
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
        function AutoSubmit() {
          const [code, setCode] = React.useState("")
          const formRef = React.useRef<HTMLFormElement>(null)
          return (
            <form ref={formRef} onSubmit={onSubmit}>
              <InputOTP
                length={6}
                label="Código"
                required
                value={code}
                onValueChange={(next) => {
                  setCode(next)
                  if (from === "onValueChange" && next.length === 6)
                    formRef.current?.requestSubmit()
                }}
                onComplete={() => {
                  if (from === "onComplete") formRef.current?.requestSubmit()
                }}
              />
            </form>
          )
        }
        render(<AutoSubmit />)
        const input = screen.getByRole("textbox", { name: /Código/ }) as HTMLInputElement
        fireEvent.change(input, { target: { value: "12345" } })
        expect(input.validationMessage).toBe("Use pelo menos 6 caracteres (agora são 5).")
        fireEvent.change(input, { target: { value: "123456" } })
        expect(onSubmit).toHaveBeenCalledTimes(1)
        expect(input.validity.valid).toBe(true)
      },
    )

    // O aviso vale para o código que fica no campo: um sexto dígito que o app
    // não aceita não deixa passar os cinco que estão lá.
    it("um código que o app recusa mantém o aviso do código que está no campo", () => {
      render(
        <form data-testid="form">
          <InputOTP length={6} label="Código" value="12345" onValueChange={() => {}} />
        </form>,
      )
      const input = screen.getByRole("textbox", { name: /Código/ }) as HTMLInputElement
      fireEvent.change(input, { target: { value: "123456" } })
      expect(input.value).toBe("12345")
      expect(input.validationMessage).toBe("Use pelo menos 6 caracteres (agora são 5).")
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(false)
    })

    // Regressão: o aviso de tamanho era escrito a cada render. Com o código
    // completo, ele apagava a mensagem que o app pôs no input pela ref
    // (setCustomValidity, como no Migration1 e no react-hook-form). Um
    // re-render qualquer, ou o próprio aviso do envio, deixava o form válido.
    it("uma mensagem do app (setCustomValidity) num código completo sobrevive a um re-render e ao envio", () => {
      const ref = React.createRef<HTMLInputElement>()
      function App({ label }: { label: string }) {
        React.useEffect(() => {
          ref.current?.setCustomValidity("Código expirado")
        }, [])
        return (
          <form data-testid="form">
            <InputOTP ref={ref} length={6} label={label} defaultValue="123456" />
          </form>
        )
      }
      const { rerender } = render(<App label="Código" />)
      rerender(<App label="Código de acesso" />)
      expect(ref.current?.validationMessage).toBe("Código expirado")
      const form = screen.getByTestId("form") as HTMLFormElement
      act(() => {
        reportFormValidity(form)
      })
      expect(screen.getByRole("alert")).toHaveTextContent("Código expirado")
      expect(ref.current?.validationMessage).toBe("Código expirado")
      expect(form.checkValidity()).toBe(false)
    })

    // Regressão: o aviso de tamanho só era escrito quando mudava. Um app
    // que limpa a própria mensagem a cada edição (setCustomValidity(""),
    // como no MDN) apagava o aviso que a lib tinha acabado de pôr, e um
    // código de cinco dígitos passava no envio nativo de novo.
    it("um app que limpa a própria mensagem em onValueChange não apaga o aviso de tamanho", () => {
      const ref = React.createRef<HTMLInputElement>()
      function App() {
        const [code, setCode] = React.useState("123456")
        React.useEffect(() => {
          ref.current?.setCustomValidity("Código expirado")
        }, [])
        return (
          <form data-testid="form">
            <InputOTP
              ref={ref}
              length={6}
              label="Código"
              value={code}
              onValueChange={(next) => {
                setCode(next)
                ref.current?.setCustomValidity("")
              }}
            />
          </form>
        )
      }
      render(<App />)
      const form = screen.getByTestId("form") as HTMLFormElement
      const input = screen.getByRole("textbox", { name: /Código/ }) as HTMLInputElement
      expect(input.validationMessage).toBe("Código expirado")
      fireEvent.change(input, { target: { value: "12345" } })
      expect(input.validationMessage).toBe("Use pelo menos 6 caracteres (agora são 5).")
      expect(form.checkValidity()).toBe(false)
      act(() => {
        reportFormValidity(form)
      })
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Use pelo menos 6 caracteres (agora são 5).",
      )
      fireEvent.change(input, { target: { value: "123456" } })
      expect(form.checkValidity()).toBe(true)
    })

    // O react-hook-form com shouldUseNativeValidation termina a validação de
    // um campo válido com setCustomValidity(""). Depois de um envio com o
    // código inteiro, apagar um dígito não pode deixar o código curto passar.
    it("com o react-hook-form (shouldUseNativeValidation), apagar um dígito depois de enviar barra o envio", async () => {
      const onSubmit = vi.fn()
      function App() {
        const { control, handleSubmit } = useForm<{ code: string }>({
          defaultValues: { code: "" },
          shouldUseNativeValidation: true,
        })
        return (
          <form data-testid="form" onSubmit={handleSubmit((data) => onSubmit(data.code))}>
            <Controller
              control={control}
              name="code"
              rules={{ required: "Informe o código" }}
              render={({ field }) => (
                <InputOTP
                  ref={field.ref}
                  length={6}
                  label="Código"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </form>
        )
      }
      render(<App />)
      const form = screen.getByTestId("form") as HTMLFormElement
      const input = screen.getByRole("textbox", { name: /Código/ }) as HTMLInputElement
      const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)))
      fireEvent.change(input, { target: { value: "123456" } })
      act(() => submitForm(form))
      await settle()
      expect(onSubmit).toHaveBeenCalledTimes(1)
      fireEvent.change(input, { target: { value: "12345" } })
      await settle()
      expect(input.validationMessage).toBe("Use pelo menos 6 caracteres (agora são 5).")
      act(() => submitForm(form))
      await settle()
      expect(onSubmit.mock.calls).toEqual([["123456"]])
    })

    it("vazio e sem required, o campo não barra o envio", () => {
      render(
        <form data-testid="form">
          <InputOTP length={6} label="Código" />
        </form>,
      )
      expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true)
    })

    it("sem value, guarda o que foi digitado a partir de defaultValue", () => {
      const onValueChange = vi.fn()
      render(<InputOTP length={4} defaultValue="12" onValueChange={onValueChange} />)
      const input = screen.getByRole("textbox") as HTMLInputElement
      expect(input.value).toBe("12")
      fireEvent.change(input, { target: { value: "123" } })
      expect(input.value).toBe("123")
      expect(onValueChange).toHaveBeenLastCalledWith("123")
    })
  })
  describe("colar código", () => {
    function pasteInto(input: HTMLElement, text: string) {
      fireEvent.paste(input, { clipboardData: { getData: () => text } })
    }

    it.each(["123 456", "123-456", "Seu código é 123-456"])("extrai os dígitos de %s", (paste) => {
      const onValueChange = vi.fn()
      function Wrapper() {
        const [v, setV] = React.useState("")
        return (
          <InputOTP
            length={6}
            value={v}
            onValueChange={(next) => {
              setV(next)
              onValueChange(next)
            }}
          />
        )
      }
      render(<Wrapper />)
      const input = screen.getByRole("textbox") as HTMLInputElement
      pasteInto(input, paste)
      expect(onValueChange).toHaveBeenLastCalledWith("123456")
      expect(input.value).toBe("123456")
    })

    it("keeps letters that a custom pattern allows", () => {
      const onValueChange = vi.fn()
      function Wrapper() {
        const [v, setV] = React.useState("")
        return (
          <InputOTP
            length={6}
            value={v}
            onValueChange={(next) => {
              setV(next)
              onValueChange(next)
            }}
            pattern="^[a-zA-Z0-9]+$"
          />
        )
      }
      render(<Wrapper />)
      pasteInto(screen.getByRole("textbox"), "AB-12 34")
      expect(onValueChange).toHaveBeenLastCalledWith("AB1234")
    })

    function Controlled({ initial, onValueChange }: { initial: string; onValueChange: Reported }) {
      const [v, setV] = React.useState(initial)
      return (
        <InputOTP
          length={6}
          value={v}
          onValueChange={(next) => {
            setV(next)
            onValueChange(next)
          }}
        />
      )
    }
    type Reported = (value: string) => void

    // Regressão: cada dígito aceito do texto entrava, e o input-otp cortava
    // em seis. O número do texto ia junto e o código saía errado.
    it.each([
      "Código de 6 dígitos: 482913",
      "2FA: 482913",
      "Em 15/12, use 482913",
      // Com o espaço que não quebra de um código formatado.
      "Em 15/12: 482\u00a0913",
    ])("pega o código inteiro de %s, sem os números em volta", (paste) => {
      const onValueChange = vi.fn()
      render(<Controlled initial="" onValueChange={onValueChange} />)
      const input = screen.getByRole("textbox") as HTMLInputElement
      pasteInto(input, paste)
      expect(onValueChange).toHaveBeenLastCalledWith("482913")
      expect(input.value).toBe("482913")
    })

    // Regressão: o foco seleciona a última casa, e o código colado entrava
    // no lugar dela: "123456" com "987654" colado virava "123459".
    it("um código inteiro colado num campo cheio substitui o campo", () => {
      const onValueChange = vi.fn()
      render(<Controlled initial="123456" onValueChange={onValueChange} />)
      const input = screen.getByRole("textbox") as HTMLInputElement
      fireEvent.focus(input)
      pasteInto(input, "987654")
      expect(onValueChange).toHaveBeenLastCalledWith("987654")
      expect(input.value).toBe("987654")
    })

    it("um pedaço do código entra onde está o cursor", () => {
      const onValueChange = vi.fn()
      render(<Controlled initial="123" onValueChange={onValueChange} />)
      const input = screen.getByRole("textbox") as HTMLInputElement
      fireEvent.focus(input)
      pasteInto(input, "45")
      expect(onValueChange).toHaveBeenLastCalledWith("12345")
    })
  })

  it("onBlur é chamado quando o foco sai do código", () => {
    const onBlur = vi.fn()
    render(<InputOTP length={4} value="" onValueChange={() => {}} onBlur={onBlur} />)
    const input = screen.getByRole("textbox")
    fireEvent.focus(input)
    fireEvent.blur(input)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  describe("readOnly", () => {
    it("keeps the code: typing, pasting and deleting change nothing", () => {
      const onValueChange = vi.fn()
      const { container } = render(
        <InputOTP
          length={6}
          defaultValue="482913"
          readOnly
          onValueChange={onValueChange}
          label="Código"
        />,
      )
      const input = container.querySelector("input") as HTMLInputElement
      expect(input).toHaveAttribute("readonly")
      expect(input).toHaveAttribute("data-readonly")
      fireEvent.change(input, { target: { value: "111111" } })
      fireEvent.paste(input, { clipboardData: { getData: () => "999999" } })
      fireEvent.change(input, { target: { value: "" } })
      expect(onValueChange).not.toHaveBeenCalled()
      expect(input.value).toBe("482913")
    })

    it("fills the boxes with the muted read-only look and no blinking caret", () => {
      const { container } = render(
        <InputOTP length={4} defaultValue="12" readOnly label="Código" />,
      )
      const input = container.querySelector("input") as HTMLInputElement
      input.focus()
      const slots = [...container.querySelectorAll('[data-slot="input-otp-slot"]')]
      expect(slots.every((s) => s.classList.contains("bg-muted"))).toBe(true)
      expect(container.querySelector(".animate-caret-blink")).toBeNull()
    })

    it("is still sent with the form", () => {
      const { container } = render(
        <form>
          <InputOTP length={6} defaultValue="482913" readOnly name="codigo" label="Código" />
        </form>,
      )
      expect(new FormData(container.querySelector("form") as HTMLFormElement).get("codigo")).toBe(
        "482913",
      )
    })
  })
})

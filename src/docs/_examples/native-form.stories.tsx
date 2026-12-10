import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "@storybook/test"
import { useState } from "react"

import { Combobox } from "../../forms/combobox"
import { Select } from "../../forms/select"
import { Button } from "../../primitives/button"
import { Checkbox } from "../../primitives/checkbox"
import { Input } from "../../primitives/input"

const estados = [
  { value: "BA", label: "Bahia" },
  { value: "MG", label: "Minas Gerais" },
  { value: "SP", label: "São Paulo" },
]

const meta: Meta = {
  title: "Form Integration/Native Form",
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Formulário nativo, sem `noValidate` e sem biblioteca de formulário: `required`, `type="email"` e `pattern` nos campos da lib. Ao enviar, o navegador barra o envio e cada campo mostra a mensagem dele como erro da lib, sem o balão, e o foco vai para o primeiro campo barrado. A mensagem some quando o valor fica válido.',
      },
    },
  },
}

export default meta
type Story = StoryObj

function NativeForm() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <div className="flex w-[420px] flex-col gap-6">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent(`Enviado: ${data.get("nome")}, ${data.get("email")}, ${data.get("uf")}`)
        }}
      >
        <Input label="Nome" name="nome" required />
        <Input label="E-mail" name="email" type="email" required />
        <Input
          label="CEP"
          name="cep"
          inputMode="numeric"
          pattern="\d{8}"
          description="Só os 8 números."
        />
        <Select label="UF" name="uf" required options={estados} />
        <Combobox
          label="Cidade"
          name="cidade"
          required
          options={[{ value: "salvador", label: "Salvador" }]}
        />
        <Checkbox label="Li e aceito os termos" name="termos" required />
        <Button type="submit">Enviar</Button>
      </form>
      {sent ? <p className="text-sm">{sent}</p> : null}
    </div>
  )
}

export const Default: Story = {
  name: "Envio barrado pelo navegador",
  render: () => <NativeForm />,
}

export const EnvioVazio: Story = {
  name: "Envio vazio mostra a mensagem do navegador no campo",
  render: () => <NativeForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    await expect(canvas.getAllByRole("alert")).toHaveLength(5)
    await expect(canvas.getByRole("textbox", { name: "Nome" })).toHaveFocus()
  },
}

function SubmitByCode() {
  const [sent, setSent] = useState(false)
  return (
    <div className="flex w-[420px] flex-col gap-6">
      <form
        id="pedido"
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
      >
        <Combobox
          label="Cidade"
          name="cidade"
          required
          options={[{ value: "salvador", label: "Salvador" }]}
        />
      </form>
      {/* A menu item or a shortcut: the app calls requestSubmit() itself,
          without submitForm(). */}
      <Button onClick={() => document.querySelector<HTMLFormElement>("#pedido")?.requestSubmit()}>
        Salvar pelo atalho
      </Button>
      {sent ? <p className="text-sm">Enviado</p> : null}
    </div>
  )
}

export const EnvioPeloCodigo: Story = {
  name: "requestSubmit() do app: o campo assume o foco e a mensagem",
  render: () => <SubmitByCode />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Salvar pelo atalho" }))
    await expect(canvas.getByRole("alert")).toBeInTheDocument()
    await expect(canvas.getByRole("combobox", { name: /Cidade/ })).toHaveFocus()
  },
}

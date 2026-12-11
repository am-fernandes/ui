import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, within } from "storybook/test"

import { frame } from "../../../.storybook/frame"
import { Combobox } from "../../forms/combobox"
import { FormLayout } from "../../forms/form-layout"
import { Select } from "../../forms/select"
import { Button } from "../../primitives/button"
import { Checkbox } from "../../primitives/checkbox"
import { Input } from "../../primitives/input"
import { Stack } from "../../primitives/stack"
import { Typography } from "../../primitives/typography"

const estados = [
  { value: "BA", label: "Bahia" },
  { value: "MG", label: "Minas Gerais" },
  { value: "SP", label: "São Paulo" },
]

const meta: Meta = {
  title: "Form Integration/Native Form",
  tags: ["autodocs"],
  decorators: [frame({ width: 420 })],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Formulário nativo, sem `noValidate` e sem biblioteca de formulário: `required`, `type="email"` e `pattern` nos campos da lib. Ao enviar, o navegador barra o envio e cada campo barrado mostra o erro da lib, sem o balão, com a mensagem da lib em pt-BR ("Preencha este campo.", "Escolha uma opção."; troque em `<UIProvider labels={{ validation }}>`). O foco vai para o primeiro campo barrado, e a mensagem some quando o valor fica válido.',
      },
    },
  },
}

export default meta
type Story = StoryObj

function NativeForm() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <Stack gap="lg">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent(`Enviado: ${data.get("nome")}, ${data.get("email")}, ${data.get("uf")}`)
        }}
      >
        <FormLayout columns={1} actions={<Button type="submit">Enviar</Button>}>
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
        </FormLayout>
      </form>
      {sent ? <Typography>{sent}</Typography> : null}
    </Stack>
  )
}

export const Default: Story = {
  name: "Envio barrado pelo navegador",
  render: () => <NativeForm />,
}

export const EnvioVazio: Story = {
  name: "Envio vazio mostra a mensagem da lib no campo",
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
    <Stack gap="lg">
      <form
        id="pedido"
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
      {sent ? <Typography>Enviado</Typography> : null}
    </Stack>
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

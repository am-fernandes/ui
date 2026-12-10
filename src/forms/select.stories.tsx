import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "@storybook/test"
import { useState } from "react"

import { frame } from "../../.storybook/frame"
import { Dialog } from "../overlays/dialog"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { FormLayout } from "./form-layout"
import { Select, type SelectGroup, type SelectOption } from "./select"

const respostas: SelectOption[] = [
  { value: "sim", label: "Sim" },
  { value: "nao", label: "Não" },
  { value: "talvez", label: "Talvez" },
]

const estagios: SelectOption[] = [
  { value: "novo", label: "Novo" },
  { value: "contato", label: "Em contato" },
  { value: "visita", label: "Visita agendada" },
  { value: "proposta", label: "Proposta enviada" },
  { value: "fechado", label: "Fechado" },
  { value: "perdido", label: "Perdido", disabled: true },
]

const imoveis: SelectGroup[] = [
  {
    label: "Residencial",
    options: [
      { value: "apartamento", label: "Apartamento" },
      { value: "casa", label: "Casa" },
      { value: "cobertura", label: "Cobertura" },
    ],
  },
  {
    label: "Comercial",
    options: [
      { value: "sala", label: "Sala comercial" },
      { value: "loja", label: "Loja" },
      { value: "galpao", label: "Galpão" },
    ],
  },
]

const meta: Meta<typeof Select> = {
  title: "Forms/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Seleção simples para listas curtas, sem busca: "Sim / Não / Talvez", estágio do lead, linhas por página. Para listas longas ou com busca, use `Combobox`.',
          "",
          '**Opções:** `options` recebe `{ value, label, disabled? }` ou grupos `{ label, options }`. `value` não pode ser vazio: `""` quer dizer "nada escolhido" e mostra o `placeholder`.',
          "**Valor:** `value` + `onValueChange(value)` (controlado) ou `defaultValue` (não controlado).",
          "**Campo:** `label`, `labelPosition`, `description`, `error`, `required`, `disabled` e `size` (`sm` 32px, `md` 40px, `lg` 44px) como em `Input`; o gatilho tem a mesma altura e o mesmo visual dos outros campos.",
          "**Somente leitura:** `readOnly` mostra o valor com fundo `muted`, continua focável e vai no formulário, mas a lista não abre e o teclado não troca o valor.",
          "**Formulário:** com `name`, um `<select>` nativo escondido leva o valor ao `FormData`; o reset do formulário volta ao `defaultValue`.",
          "**Teclado:** Enter, Espaço e as setas abrem; digitar uma letra escolhe a opção que começa com ela (também com a lista fechada); Esc fecha. A opção escolhida tem um ✓, não só cor.",
          '**Textos:** `placeholder` ou `labels.placeholder` (padrão "Selecione…").',
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    labelPosition: { control: "select", options: ["up", "left", "hidden"] },
    description: { control: "text" },
    error: { control: "text" },
    placeholder: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Altura do gatilho, borda incluída: 32, 40 ou 44px.",
      table: { type: { summary: "'sm' | 'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    options: { control: false },
    onValueChange: { control: false, table: { category: "Eventos" } },
  },
  args: { options: estagios, label: "Estágio", onValueChange: fn() },
  decorators: [frame({ width: 320, maxWidth: "100%" })],
}
export default meta
type Story = StoryObj<typeof Select>

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const trigger = canvas.getByRole("combobox", { name: "Estágio" })
    await expect(trigger).toHaveTextContent("Selecione…")
    await userEvent.click(trigger)
    await userEvent.click(await body.findByRole("option", { name: "Visita agendada" }))
    await expect(trigger).toHaveTextContent("Visita agendada")
    // The list leaves after its closing animation; until then Radix keeps the
    // page aria-hidden. Wait for it, so the a11y check sees the settled page.
    await waitFor(() => expect(body.queryByRole("listbox")).toBeNull())
    await expect(args.onValueChange).toHaveBeenCalledWith("visita")
  },
}

export const WithDescription: Story = {
  args: { description: "Em que ponto da negociação o lead está." },
}

export const WithError: Story = {
  args: { error: "Escolha o estágio do lead." },
}

export const Required: Story = {
  args: { required: true },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "contato" },
}

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    defaultValue: "proposta",
    description: "Muda sozinho quando a proposta é aceita.",
  },
}

export const ShortList: Story = {
  name: "Short list (Sim / Não / Talvez)",
  args: { options: respostas, label: "Aceita financiamento?", placeholder: "Escolha" },
}

export const Groups: Story = {
  args: { options: imoveis, label: "Tipo de imóvel" },
}

export const Sizes: Story = {
  render: () => (
    <FormLayout>
      <Select size="sm" options={respostas} label="Select sm" />
      <Input size="sm" label="Input sm" placeholder="Texto" />
      <Select size="md" options={respostas} label="Select md" />
      <Input size="md" label="Input md" placeholder="Texto" />
      <Select size="lg" options={respostas} label="Select lg" />
      <Input size="lg" label="Input lg" placeholder="Texto" />
    </FormLayout>
  ),
  // The narrowest room where FormLayout puts two fields side by side.
  decorators: [frame({ width: 512 })],
  parameters: {
    docs: {
      description: { story: "Lado a lado com um `Input` do mesmo tamanho: a mesma altura." },
    },
  },
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("10")
    return (
      <Stack gap="sm">
        <Select
          label="Linhas por página"
          options={["10", "20", "50"].map((n) => ({ value: n, label: n }))}
          value={value}
          onValueChange={setValue}
        />
        <Typography variant="caption" as="p" tabular>
          Valor: {value}
        </Typography>
      </Stack>
    )
  },
}

export const InForm: Story = {
  name: "In a native form",
  render: () => {
    const [sent, setSent] = useState<string | null>(null)
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent(
            `estagio=${data.get("estagio") ?? "(vazio)"}; tipo=${data.get("tipo") ?? "(vazio)"}`,
          )
        }}
      >
        <Stack>
          <Select name="estagio" options={estagios} label="Estágio" defaultValue="contato" />
          <Select name="tipo" options={imoveis} label="Tipo de imóvel" />
          <ButtonGroup>
            <Button type="submit">Enviar</Button>
            <Button type="reset" variant="outline">
              Restaurar
            </Button>
          </ButtonGroup>
          {sent ? (
            <Typography data-testid="sent" variant="caption" as="p">
              Enviado: {sent}
            </Typography>
          ) : null}
        </Stack>
      </form>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          'Com `name`, o valor vai no `FormData`; sem escolha, o campo não envia nada. "Restaurar" (reset do formulário) volta ao `defaultValue`.',
      },
    },
  },
}

const muitas: SelectOption[] = Array.from({ length: 15 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1}º andar`,
}))

export const InsideDialog: Story = {
  render: () => (
    <Dialog trigger={<Button>Abrir dialog</Button>} title="Dados do imóvel" size="md">
      <Select options={muitas} label="Andar" />
    </Dialog>
  ),
  parameters: {
    docs: {
      description: {
        story: "Dentro de um Dialog: a lista abre por cima, rola e escolher não fecha o Dialog.",
      },
    },
  },
}

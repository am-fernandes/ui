import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Checkbox } from "./checkbox"
import { Stack } from "./stack"
import { TextLink } from "./text-link"
import { Typography } from "./typography"

const meta: Meta<typeof Checkbox> = {
  title: "Primitives/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Checkbox baseado em Radix com `label`, `description` e `error` embutidos.",
          "",
          "**API:**",
          "- `label` — texto ou JSX exibido ao lado do controle (parea via `htmlFor` automaticamente).",
          "- `description` — texto auxiliar abaixo do label, vinculado via `aria-describedby`.",
          '- `error` — mensagem de erro com `role="alert"` e `aria-invalid` no controle.',
          "- `checked` / `defaultChecked` — `boolean`.",
          "- `onCheckedChange` — `(checked: boolean) => void`.",
          '- `checked` — `true`, `false` ou `"indeterminate"` (estado misto de um "selecionar todos").',
          "- `disabled`, `required` — comportamentos padrão.",
          "- `readOnly` — mostra o estado, recebe foco e vai no formulário, mas não muda (tela de consulta).",
          "- `id` — opcional; o componente gera um ID estável quando omitido.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Checkbox } from "@amfernandesinc/ui"',
          "",
          '<Checkbox label="Aceito os termos" required />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: { control: "text", description: "Texto do label." },
    description: { control: "text", description: "Texto auxiliar abaixo do label." },
    error: { control: "text", description: "Mensagem de erro (renderiza `role=alert`)." },
    checked: {
      control: "boolean",
      description: "Estado controlado (`true` ou `false`).",
      table: { type: { summary: "boolean" } },
    },
    defaultChecked: {
      control: "boolean",
      description: "Estado inicial em modo não-controlado.",
      table: { type: { summary: "boolean" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita o checkbox.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    required: {
      control: "boolean",
      description: "Marca como obrigatório (asterisco no label).",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    readOnly: {
      control: "boolean",
      description: "Mostra o estado, recebe foco e vai no formulário, mas não muda.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    id: { control: "text", description: "ID HTML (auto-gerado se omitido)." },
    onCheckedChange: {
      control: false,
      description: "Handler de mudança.",
      table: {
        category: "Eventos",
        type: { summary: "(checked: boolean) => void" },
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof Checkbox>

export const Default: Story = {
  args: { label: "Aceito os termos", onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const checkbox = canvas.getByRole("checkbox", { name: "Aceito os termos" })
    await expect(checkbox).toHaveAttribute("aria-checked", "false")
    await userEvent.click(checkbox)
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
    await expect(checkbox).toHaveAttribute("aria-checked", "true")
  },
}

export const WithDescription: Story = {
  args: {
    label: "Receber newsletter",
    description: "Enviamos no máximo um e-mail por semana.",
  },
}

export const WithError: Story = {
  args: {
    label: "Aceito os termos",
    error: "Você precisa aceitar para continuar.",
  },
}

export const Required: Story = {
  args: { label: "Política de privacidade", required: true },
}

export const Disabled: Story = {
  args: { label: "Opção indisponível", disabled: true },
}

export const ReadOnly: Story = {
  render: () => (
    <Stack>
      <Checkbox label="Aceita consórcio (editável)" defaultChecked />
      <Checkbox label="Valor sigiloso (somente leitura)" defaultChecked readOnly />
      <Checkbox label="Caução (somente leitura)" readOnly />
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`readOnly` é o estado de tela de consulta, como nos campos de texto: a caixa perde o preenchimento da cor primária (fica no fundo esmaecido, com a marca na cor do texto), recebe foco e vai no formulário, mas o clique, o Espaço e o clique no rótulo não mudam o valor. `disabled` (50% de opacidade, fora do Tab e do envio) é para a opção que não se aplica.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvas.getByRole("checkbox", { name: "Valor sigiloso (somente leitura)" })
    await userEvent.click(box)
    await expect(box).toHaveAttribute("aria-checked", "true")
    await expect(box).toHaveAttribute("aria-readonly", "true")
  },
}

export const Checked: Story = {
  args: { label: "Selecionado", defaultChecked: true },
}

export const LongLabel: Story = {
  args: {
    label:
      "Declaro que li a proposta, conferi os dados do comprador e autorizo o envio para análise de crédito.",
  },
  decorators: [frame({ width: 224 })],
  parameters: {
    docs: {
      description: {
        story:
          "Um rótulo que quebra em várias linhas mantém a altura de linha do texto, e a caixa fica na altura da primeira linha, não no meio do bloco.",
      },
    },
  },
}

export const RichLabel: Story = {
  args: {
    label: (
      <>
        Li e aceito os{" "}
        <TextLink href="/termos" external>
          termos de uso
        </TextLink>{" "}
        e a{" "}
        <TextLink href="/privacidade" external>
          política de privacidade
        </TextLink>
        .
      </>
    ),
    required: true,
  },
  parameters: {
    docs: {
      description: {
        story: "`label` aceita `ReactNode`, permitindo links inline mesmo quando obrigatório.",
      },
    },
  },
}

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false)
    return (
      <Stack>
        <Checkbox
          label="Notificações por e-mail"
          description="Você pode alterar a qualquer momento."
          checked={checked}
          onCheckedChange={setChecked}
        />
        <Typography variant="caption" as="p">
          Estado: <strong>{checked ? "ativado" : "desativado"}</strong>
        </Typography>
      </Stack>
    )
  },
  parameters: {
    docs: { description: { story: "Modo controlado clássico via `useState`." } },
  },
}

export const Indeterminate: Story = {
  args: { label: "Todas as unidades", checked: "indeterminate", onCheckedChange: fn() },
  parameters: {
    docs: {
      description: {
        story:
          '`checked="indeterminate"` é o estado misto, quando só parte dos itens está marcada: a caixa mostra um traço e o leitor de tela anuncia "parcialmente marcada". Um clique nele marca a caixa (`onCheckedChange(true)`). Para escolher entre opções de um formulário com um "selecionar todas", use `CheckboxGroup` com `selectAll`: ele calcula o estado misto, recua as opções e envia os valores.',
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const todas = canvas.getByRole("checkbox", { name: "Todas as unidades" })
    await expect(todas).toHaveAttribute("aria-checked", "mixed")
    await userEvent.click(todas)
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
  },
}

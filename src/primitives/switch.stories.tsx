import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "@storybook/test"
import { useState } from "react"

import { frame } from "../../.storybook/frame"
import { Stack } from "./stack"
import { Switch } from "./switch"
import { Typography } from "./typography"

const meta: Meta<typeof Switch> = {
  title: "Primitives/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Toggle on/off para preferências binárias. Baseado em Radix Switch com `label`, `description` e `error` embutidos.",
          "",
          "**API:**",
          "- `label` — texto ou JSX exibido junto ao switch.",
          "- `description` — texto auxiliar abaixo do label.",
          '- `error` — mensagem de erro com `role="alert"`.',
          "- `checked` / `defaultChecked` — `boolean`.",
          "- `onCheckedChange` — `(checked: boolean) => void`.",
          "- `disabled`, `required` — comportamentos padrão.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Switch } from "@amfernandesinc/ui"',
          "",
          '<Switch label="Notificações por e-mail" defaultChecked />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: { control: "text", description: "Texto do label." },
    description: { control: "text", description: "Texto auxiliar abaixo do label." },
    error: { control: "text", description: "Mensagem de erro." },
    checked: {
      control: "boolean",
      description: "Estado controlado.",
      table: { type: { summary: "boolean" } },
    },
    defaultChecked: {
      control: "boolean",
      description: "Estado inicial em modo não-controlado.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita o switch.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    required: {
      control: "boolean",
      description: "Marca como obrigatório.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    id: { control: "text", description: "ID HTML (auto-gerado se omitido)." },
    name: { control: "text", description: "Atributo `name` para forms nativos." },
    onCheckedChange: {
      control: false,
      description: "Disparado quando o estado muda.",
      table: { category: "Eventos", type: { summary: "(checked: boolean) => void" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Switch>

export const Default: Story = {
  args: { label: "Modo escuro", onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const switchEl = canvas.getByRole("switch", { name: "Modo escuro" })
    await expect(switchEl).toHaveAttribute("aria-checked", "false")
    await userEvent.click(switchEl)
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
    await expect(switchEl).toHaveAttribute("aria-checked", "true")
  },
}

export const WithDescription: Story = {
  args: {
    label: "Notificações por e-mail",
    description: "Receba um resumo diário no seu inbox.",
  },
}

export const WithError: Story = {
  args: {
    label: "Aceitar contrato",
    error: "Você precisa aceitar para continuar.",
    required: true,
  },
}

export const Disabled: Story = {
  args: { label: "Indisponível", disabled: true },
}

export const DisabledChecked: Story = {
  args: { label: "Bloqueado (ativo)", disabled: true, defaultChecked: true },
}

export const Required: Story = {
  args: { label: "Aceitar termos", required: true },
}

export const LongLabel: Story = {
  args: {
    label: "Avisar o corretor responsável quando o cliente abrir a proposta pela primeira vez",
  },
  decorators: [
    (Story) => (
      <Stack data-testid="narrow">
        <Story />
      </Stack>
    ),
    frame({ width: 224 }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          "Um rótulo maior que o espaço quebra em linhas dentro do contêiner, com o switch na altura da primeira linha.",
      },
    },
  },
}

export const Controlled: Story = {
  render: () => {
    const [on, setOn] = useState(false)
    return (
      <Stack>
        <Switch
          label="Receber e-mails"
          description="Atualizações de produto e novidades."
          checked={on}
          onCheckedChange={setOn}
        />
        <Typography variant="caption" as="p">
          Estado atual: <strong>{on ? "ativado" : "desativado"}</strong>
        </Typography>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: { story: "Switch em modo controlado refletindo o estado em texto vivo." },
    },
  },
}

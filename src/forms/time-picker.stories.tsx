import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { TimePicker } from "./time-picker"

const meta = {
  title: "Forms/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Picker de horário **24h** com dois inputs (horas / minutos). Não usa `<input type="time">` para garantir formato 24h consistente em qualquer locale do navegador.',
          "",
          "**Comportamento:**",
          "- Digitar 2 dígitos válidos em horas (00–23) avança o foco para minutos.",
          "- `ArrowUp` / `ArrowDown` incrementa/decrementa o campo focado e dá a volta nos extremos (depois de 23 vem 00).",
          "- `:` em horas completa a hora e pula para minutos: `9:` vira `09`.",
          "- Um valor fora do intervalo (hora 25, minuto 75) é apagado ao sair do campo, com o aviso \"Horário inválido\", e o campo reporta `''`. Num `<form>` nativo, o envio para no campo enquanto o valor ou o aviso está na tela.",
          "",
          "**Props principais:**",
          "- `value` — string `HH:MM` (24h) ou `''` para vazio.",
          "- `onValueChange(value)` — emite `HH:MM` quando ambos os campos têm 2 dígitos válidos; emite `''` quando incompleto ou fora do intervalo.",
          "- `label`, `description`, `error`, `labelPosition`, `required` — wiring de `FieldShell`.",
          "- `disabled` — desabilita ambos os inputs.",
          "- `id` — encaminhado ao input de horas (FieldShell associa internamente com a `label`).",
          "- `aria-label` — nome do grupo dos dois campos (`role=\"group\"`); sem `label`, o padrão é `'Horário'`.",
          "- `labels` — textos trocáveis (horas/minutos); padrão em pt-BR (`defaultTimePickerLabels`).",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { TimePicker } from "@amfernandesinc/ui"',
          'import { useState } from "react"',
          "",
          'const [value, setValue] = useState("09:30")',
          "",
          '<TimePicker label="Horário de início" value={value} onValueChange={setValue} />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    value: {
      control: "text",
      description: "Horário em formato `HH:MM` (24h). Vazio para nenhum valor.",
      table: { type: { summary: "string" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita os dois inputs.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    readOnly: {
      control: "boolean",
      description: "Mostra a hora sem permitir edição; o valor segue no formulário.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    required: { control: "boolean", description: "Marca o campo e barra o envio vazio." },
    label: { control: "text", description: "Rótulo visível do campo." },
    description: { control: "text", description: "Ajuda abaixo do campo." },
    error: { control: "text", description: "Mensagem de erro; também marca `aria-invalid`." },
    labelPosition: {
      control: "select",
      options: ["up", "left", "hidden"],
      table: { defaultValue: { summary: "'up'" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Altura da caixa.",
      table: { type: { summary: "'sm' | 'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    defaultValue: {
      control: "text",
      description: "Hora inicial do modo não controlado (`HH:MM`).",
      table: { type: { summary: "string" } },
    },
    name: { control: "text", description: "Nome no `FormData` (input escondido)." },
    form: { control: "text", description: "Id de um `<form>` externo." },
    id: {
      control: "text",
      description: "Encaminhado ao input de horas (FieldShell associa com a `label` internamente).",
      table: { type: { summary: "string" } },
    },
    "aria-label": {
      control: "text",
      description: 'Nome do grupo dos dois campos (`role="group"`), para acessibilidade.',
      table: { type: { summary: "string" }, defaultValue: { summary: "'Horário'" } },
    },
    onValueChange: { control: false, table: { category: "Eventos" } },
  },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: {
    value: "09:30",
    disabled: false,
    id: "playground-time",
    "aria-label": "Horário",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? "")
    return (
      <Stack gap="sm">
        <TimePicker
          {...args}
          label={args.label ?? "Horário"}
          value={value}
          onValueChange={setValue}
        />
        <Typography variant="caption" tabular>
          Valor: {value || "(vazio)"}
        </Typography>
      </Stack>
    )
  },
}

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("09:30")
    return (
      <Stack gap="sm">
        <TimePicker
          id="start-time"
          label="Horário de início"
          value={value}
          onValueChange={setValue}
        />
        <Typography variant="caption" tabular>
          Valor: {value || "(vazio)"}
        </Typography>
      </Stack>
    )
  },
}

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`size` dá a altura da caixa: `sm` 32 px, `md` 40 px (padrão) e `lg` 44 px, a mesma de um botão ou campo do mesmo tamanho.",
      },
    },
  },
  render: () => (
    <Stack>
      {(["sm", "md", "lg"] as const).map((size) => (
        <TimePicker key={size} size={size} label={`Tamanho ${size}`} value="09:30" />
      ))}
    </Stack>
  ),
}

export const Disabled: Story = {
  render: () => <TimePicker label="Encerramento" value="18:00" disabled />,
}

export const ReadOnly: Story = {
  name: "Read Only",
  parameters: {
    docs: {
      description: {
        story:
          "`readOnly` mostra o horário num fundo esmaecido, sem reação ao hover: os campos recebem foco e vão junto no envio do formulário, mas digitar, as setas e colar não mudam nada.",
      },
    },
  },
  render: () => <TimePicker label="Encerramento" value="18:00" readOnly />,
}

export const Empty: Story = {
  render: () => {
    const [value, setValue] = useState("")
    return (
      <Stack gap="sm">
        <TimePicker id="empty-time" label="Horário" value={value} onValueChange={setValue} />
        <Typography variant="caption" tabular>
          Valor: {value || "(vazio)"}
        </Typography>
      </Stack>
    )
  },
}
